from fastapi import HTTPException

from services import store


def summarise(roadmap: dict) -> dict:
    tasks = roadmap["tasks"]
    done = [t for t in tasks if t["completed"]]
    return {
        "careerId": roadmap["careerId"],
        "totalTasks": len(tasks),
        "completedCount": len(done),
        "pendingCount": len(tasks) - len(done),
        "completionPercentage": round(len(done) * 100 / len(tasks)) if tasks else 0,
        "completedHours": round(sum(t["hours"] for t in done), 1),
        "totalHours": round(sum(t["hours"] for t in tasks), 1),
        "completedTasks": done,
        "pendingTasks": [t for t in tasks if not t["completed"]],
    }


def set_task(student_id: str, task_id: str, completed: bool, now: str) -> dict:
    with store.transaction() as data:
        student = data["students"].get(student_id)
        if not student:
            raise HTTPException(404, "Student profile not found.")
        for roadmap in student.get("roadmaps", {}).values():
            for task in roadmap["tasks"]:
                if task["id"] == task_id:
                    task["completed"] = completed
                    task["completedAt"] = now if completed else None
                    return summarise(roadmap)
        raise HTTPException(404, "Task not found. Generate the roadmap again.")
