import uuid

from fastapi import APIRouter

from models.schemas import CareerScopedRequest, ProjectList
from services.ai_service import generate
from services.context import ai_profile, career_context

router = APIRouter(prefix="/api/projects", tags=["Projects"])


@router.post("/recommend")
def recommend(body: CareerScopedRequest):
    student, career_id, title, skills = career_context(body.studentId, body.careerId)
    result = generate(
        f"Recommend 3 to 6 practical portfolio projects for a future {title}, suited to this student. "
        "Include at least one Beginner, one Intermediate and one Advanced project.",
        {"careerSkills": skills, "profile": ai_profile(student)},
        ProjectList,
    )
    batch = uuid.uuid4().hex[:8]
    return {"careerId": career_id, "projects": [
        {"id": f"ai-{batch}-{i}", **p.model_dump(), "careers": [career_id]} for i, p in enumerate(result.projects)
    ]}
