import uuid

from fastapi import APIRouter, HTTPException

from models.schemas import AssessmentGenerateRequest, EvaluateRequest, Quiz
from services.ai_service import generate
from services.context import ai_profile, career_context, require_student, save_for_student

router = APIRouter(prefix="/api/assessment", tags=["Assessment"])


@router.post("/generate")
def generate_assessment(body: AssessmentGenerateRequest):
    student, career_id, title, skills = career_context(body.studentId, body.careerId)

    def check(quiz: Quiz):
        if len(quiz.questions) != body.count:
            raise ValueError("wrong number of questions")
        for q in quiz.questions:
            if q.skill not in skills:
                raise ValueError(f"unknown skill {q.skill}")
            if len({o.lower() for o in q.options}) != 4:
                raise ValueError("duplicate options")

    quiz = generate(
        f"Write 8 multiple-choice questions (exactly 8) assessing readiness for {title}. "
        "Each has 4 distinct options and exactly one correct answer. Spread them across the listed skills, "
        "use the skill names exactly, vary the position of the correct answer, and match the student's "
        "experience level.",
        {"skills": skills, "profile": ai_profile(student)},
        Quiz,
        check,
    )
    assessment_id = uuid.uuid4().hex
    questions = [{"id": f"q{i}", **q.model_dump()} for i, q in enumerate(quiz.questions, 1)]
    # The answer key stays on the server until the quiz is submitted.
    save_for_student(body.studentId, "quizzes", career_id, {"id": assessment_id, "questions": questions})
    public = [{k: q[k] for k in ("id", "skill", "topic", "question", "options")} for q in questions]
    return {"assessmentId": assessment_id, "careerId": career_id, "questions": public}


def score(questions: list[dict], answers: dict[str, int]) -> dict:
    by_skill: dict[str, dict] = {}
    for q in questions:
        entry = by_skill.setdefault(q["skill"], {"skill": q["skill"], "correct": 0, "total": 0, "missed": []})
        entry["total"] += 1
        if answers[q["id"]] == q["answer"]:
            entry["correct"] += 1
        else:
            entry["missed"].append(q["topic"])
    skills = [{**e, "percent": round(e["correct"] * 100 / e["total"])} for e in by_skill.values()]
    correct = sum(e["correct"] for e in skills)
    strengths = [e["skill"] for e in skills if e["percent"] >= 70]
    improvements = [e["skill"] for e in skills if e["percent"] < 70]
    percent = round(correct * 100 / len(questions))
    summary = f"You answered {correct} of {len(questions)} correctly ({percent}%)."
    if strengths:
        summary += f" Strong areas: {', '.join(strengths)}."
    if improvements:
        summary += f" Focus next on: {', '.join(improvements)}."
    return {
        "correct": correct, "total": len(questions), "percent": percent, "skills": skills,
        "strengths": strengths, "improvements": improvements, "summary": summary,
        "nextTopics": list(dict.fromkeys(t for e in skills for t in e["missed"])),
        "review": [{**q, "selected": answers[q["id"]]} for q in questions],
    }


@router.post("/evaluate")
def evaluate(body: EvaluateRequest):
    student = require_student(body.studentId)
    found = next(((cid, quiz) for cid, quiz in student.get("quizzes", {}).items() if quiz["id"] == body.assessmentId), None)
    if not found:
        raise HTTPException(404, "Assessment not found or replaced. Generate a new one.")
    career_id, quiz = found
    ids = {q["id"] for q in quiz["questions"]}
    if set(body.answers) != ids or any(not 0 <= a <= 3 for a in body.answers.values()):
        raise HTTPException(422, "Answer every question with an option from 0 to 3.")
    result = score(quiz["questions"], body.answers)
    save_for_student(body.studentId, "results", career_id, result)
    return {"careerId": career_id, **result}
