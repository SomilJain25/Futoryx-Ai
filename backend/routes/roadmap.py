import math
import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, HTTPException

from models.schemas import CareerId, PlanRequest, RoadmapPlan, StudentId, TaskCompleteRequest
from routes.skills import assessment_scores
from services import progress_service
from services.ai_service import generate
from services.context import ai_profile, career_context, save_for_student

router = APIRouter(prefix="/api/roadmap", tags=["Roadmap"])
MAX_WEEKS = 24  # keeps one AI request a manageable size


def fit_hours(tasks: list[dict], available: int) -> None:
    """Scale down any week that asks for more than the student's available hours."""
    for week in {t["week"] for t in tasks}:
        own = [t for t in tasks if t["week"] == week]
        total = sum(t["hours"] for t in own)
        if total > available:
            for t in own:
                t["hours"] = max(0.1, math.floor(t["hours"] * available / total * 10) / 10)


@router.post("/generate")
def generate_roadmap(body: PlanRequest):
    student, career_id, title, skills = career_context(body.studentId, body.careerId)
    profile = student["profile"]
    weeks = min(profile["timeline"], MAX_WEEKS)

    def check(plan: RoadmapPlan):
        if {t.week for t in plan.tasks} != set(range(1, weeks + 1)):
            raise ValueError("every week needs tasks")
        if any(t.skill not in skills for t in plan.tasks):
            raise ValueError("unknown skill")

    plan = generate(
        f"Create a {weeks}-week learning roadmap towards {title}. Give 1 to 3 tasks for every week from 1 to {weeks}. "
        f"A week's task hours must total at most {profile['hours']}. Use the skill names exactly. Start from the "
        "student's current level, prioritise gaps and build up to a project. Resources are names of well-known "
        "documentation, courses or books, without URLs.",
        {"skills": skills, "profile": ai_profile(student),
         "assessment": assessment_scores(student, career_id, body.assessment)},
        RoadmapPlan,
        check,
    )
    batch = uuid.uuid4().hex[:8]
    tasks = [
        {"id": f"{career_id}:ai:{batch}:{i}", **t.model_dump(), "completed": False, "completedAt": None}
        for i, t in enumerate(sorted(plan.tasks, key=lambda t: t.week))
    ]
    fit_hours(tasks, profile["hours"])
    roadmap = {
        "careerId": career_id, "summary": plan.summary, "weeks": weeks,
        "requestedWeeks": profile["timeline"], "hoursPerWeek": profile["hours"],
        "createdAt": datetime.now(timezone.utc).isoformat(), "tasks": tasks,
    }
    save_for_student(body.studentId, "roadmaps", career_id, roadmap)
    return roadmap


@router.get("/{student_id}")
def get_roadmap(student_id: StudentId, careerId: CareerId | None = None):
    student, career_id, _, _ = career_context(student_id, careerId)
    roadmap = student.get("roadmaps", {}).get(career_id)
    if not roadmap:
        raise HTTPException(404, "No roadmap generated yet.")
    return roadmap


@router.post("/task/complete")
def complete_task(body: TaskCompleteRequest):
    """Mark a task completed, or pending again with completed=false."""
    now = datetime.now(timezone.utc).isoformat()
    return progress_service.set_task(body.studentId, body.taskId, body.completed, now)
