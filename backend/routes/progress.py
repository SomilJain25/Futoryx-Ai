from fastapi import APIRouter

from models.schemas import CareerId, StudentId
from services.context import career_context
from services.progress_service import summarise

router = APIRouter(prefix="/api/progress", tags=["Progress"])


@router.get("/{student_id}")
def get_progress(student_id: StudentId, careerId: CareerId | None = None):
    student, career_id, _, _ = career_context(student_id, careerId)
    roadmap = student.get("roadmaps", {}).get(career_id)
    return summarise(roadmap or {"careerId": career_id, "tasks": []})
