from fastapi import APIRouter

from models.schemas import GapAnalysis, PlanRequest
from services.ai_service import generate
from services.context import ai_profile, career_context

router = APIRouter(prefix="/api/skills", tags=["Skills"])


def assessment_scores(student: dict, career_id: str, supplied: list) -> list[dict]:
    if supplied:
        return [s.model_dump() for s in supplied]
    stored = student.get("results", {}).get(career_id)
    return [{"skill": s["skill"], "percent": s["percent"]} for s in stored["skills"]] if stored else []


@router.post("/gap-analysis", response_model=GapAnalysis)
def gap_analysis(body: PlanRequest):
    student, career_id, title, skills = career_context(body.studentId, body.careerId)
    return generate(
        f"Analyse the gap between this student and the {title} role. 'existing' lists skills they already have. "
        "'missing' lists required skills with no evidence. 'improve' lists skills they have that need work. "
        "Give each gap a priority and a one or two sentence explanation. Weigh assessment scores above self-reports.",
        {"requiredSkills": skills, "profile": ai_profile(student),
         "assessment": assessment_scores(student, career_id, body.assessment)},
        GapAnalysis,
    )
