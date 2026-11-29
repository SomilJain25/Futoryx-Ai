import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Response

from models.schemas import ProfileRequest, StudentId
from services import store
from services.context import require_student

router = APIRouter(prefix="/api/profile", tags=["Profile"])


@router.post("")
def save_profile(body: ProfileRequest, response: Response):
    """Create a profile, or update it when a known studentId is sent."""
    student_id = body.studentId or str(uuid.uuid4())
    profile = body.model_dump(exclude={"studentId"})
    with store.transaction() as data:
        created = student_id not in data["students"]
        student = data["students"].setdefault(student_id, {})
        student["profile"] = profile
        student["updatedAt"] = datetime.now(timezone.utc).isoformat()
    response.status_code = 201 if created else 200
    return {"studentId": student_id, "profile": profile}


@router.get("/{student_id}")
def get_profile(student_id: StudentId):
    return {"studentId": student_id, "profile": require_student(student_id)["profile"]}


@router.delete("/{student_id}", status_code=204)
def delete_profile(student_id: StudentId):
    require_student(student_id)
    with store.transaction() as data:
        data["students"].pop(student_id, None)
