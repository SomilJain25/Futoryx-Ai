from fastapi import HTTPException

from services import store
from services.catalog import CAREERS


def require_student(student_id: str) -> dict:
    student = store.get_student(student_id)
    if not student:
        raise HTTPException(404, "Student profile not found. Save your profile first.")
    return student


def career_context(student_id: str, career_id: str | None):
    """Return (student record, career id, title, skills)."""
    student = require_student(student_id)
    career_id = career_id or student["profile"]["targetCareer"]
    title, skills = CAREERS[career_id]
    return student, career_id, title, skills


def ai_profile(student: dict) -> dict:
    """Profile sent to Gemini. The name and college are not needed, so they are left out."""
    return {k: v for k, v in student["profile"].items() if k not in ("name", "college")}


def save_for_student(student_id: str, key: str, career_id: str, value) -> None:
    with store.transaction() as data:
        student = data["students"].get(student_id)
        if not student:
            raise HTTPException(404, "Student profile not found.")
        student.setdefault(key, {})[career_id] = value
