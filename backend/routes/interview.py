from fastapi import APIRouter

from models.schemas import CareerScopedRequest, InterviewSet, MockQuestion, MockRequest
from services.ai_service import generate
from services.context import ai_profile, career_context

router = APIRouter(prefix="/api/interview", tags=["Interview"])


@router.post("/generate", response_model=InterviewSet)
def interview_set(body: CareerScopedRequest):
    student, _, title, skills = career_context(body.studentId, body.careerId)
    return generate(
        f"Prepare this student for entry-level {title} interviews: 4 technical, 3 HR and 3 role-specific "
        "scenario questions, each with a concise sample answer, plus important topics to revise. "
        "Sample answers must not invent achievements for the student.",
        {"careerSkills": skills, "profile": ai_profile(student)},
        InterviewSet,
    )


@router.post("/mock", response_model=MockQuestion)
def mock_question(body: MockRequest):
    student, _, title, skills = career_context(body.studentId, body.careerId)
    return generate(
        f"Ask one new {body.focus} mock interview question for an entry-level {title}. Do not repeat any previous "
        "question. Give a sample answer and the points an interviewer looks for.",
        {"careerSkills": skills, "profile": ai_profile(student), "previousQuestions": body.previous},
        MockQuestion,
    )
