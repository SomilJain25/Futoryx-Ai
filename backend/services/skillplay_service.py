"""SkillPlay rules: resources, unlocking, scheduling, scoring and adaptation. Gemini only writes content."""
import math
import uuid
from datetime import datetime, timezone
from urllib.parse import quote_plus

from fastapi import HTTPException

from models.schemas import CheckpointQuiz, PlaylistPlan, SupportPlan
from services import store
from services.ai_service import generate

PASS_MARK = 60        # below this the module needs revision
STRONG_MARK = 80      # below this (but passing) extra practice is added
KNOWN_MARK = 80       # assessment score that counts as already knowing a skill
STUDY_DAYS = 5        # study days per week
MAX_LESSONS = 12      # per module, including revision


def now() -> str:
    return datetime.now(timezone.utc).isoformat()


def new_id() -> str:
    return uuid.uuid4().hex[:10]


def resources(query: str) -> list[dict]:
    """Search links built here from the topic, so no specific URL is ever invented."""
    def google(suffix):
        return f"https://www.google.com/search?q={quote_plus(f'{query} {suffix}')}"

    return [
        {"type": "YouTube", "label": "Video lessons", "url": f"https://www.youtube.com/results?search_query={quote_plus(query)}"},
        {"type": "Documentation", "label": "Official documentation", "url": google("official documentation")},
        {"type": "Free", "label": "Free courses", "url": google("free course")},
        {"type": "Tutorial", "label": "Hands-on tutorials", "url": google("hands-on tutorial")},
    ]


def make_lesson(lesson, kind: str = "core") -> dict:
    data = lesson.model_dump()
    return {**data, "id": new_id(), "kind": kind, "status": "pending", "completedAt": None,
            "resources": resources(data["searchQuery"])}


def known_skills(profile: dict, scores: list[dict]) -> set[str]:
    tested = {s["skill"]: s["percent"] for s in scores}
    reported = {s for s in profile["skills"] if tested.get(s, 100) >= KNOWN_MARK}
    return reported | {skill for skill, percent in tested.items() if percent >= KNOWN_MARK}


def log(playlist: dict, kind: str, message: str) -> None:
    playlist["adaptations"].insert(0, {"id": new_id(), "at": now(), "type": kind, "message": message})
    del playlist["adaptations"][30:]


# ---------- generation ----------
def create_playlist(context: dict, career_id: str, title: str, skills: list[str]) -> dict:
    known = known_skills(context["profile"], context["assessment"])

    def check(plan: PlaylistPlan):
        if any(m.skill not in skills for m in plan.modules):
            raise ValueError("unknown skill")
        if any(len(m.lessons) > 2 for m in plan.modules if m.skill in known):
            raise ValueError("too many lessons for a known skill")

    plan = generate(
        f"Create a learning playlist towards {title} with 2 to 6 ordered modules, each building on the previous one. "
        "Give 2 to 4 lessons per module, each 20 to 120 minutes. Module 'skill' must be one of the required skills, "
        "spelled exactly. Prioritise missing and weak skills. For skills in knownSkills, omit them or give at most "
        "2 short advanced or refresher lessons. Fit the total effort to the available hours and preferred weeks. "
        "searchQuery is a short topic phrase, never a URL. In summary, explain the choices using the student's data.",
        {**context, "requiredSkills": skills, "knownSkills": sorted(known)},
        PlaylistPlan,
        check,
    )
    playlist = {
        "id": new_id(), "careerId": career_id, "careerGoal": title, "title": plan.title, "summary": plan.summary,
        "hoursPerWeek": context["profile"]["hours"], "preferredWeeks": context["profile"]["timeline"],
        "knownSkills": sorted(known), "createdAt": now(), "adaptations": [],
        "modules": [
            {"id": new_id(), "title": m.title, "skill": m.skill, "difficulty": m.difficulty, "outcome": m.outcome,
             "lessons": [make_lesson(x) for x in m.lessons], "passed": False, "attempts": [], "quiz": None, "needs": None}
            for m in plan.modules
        ],
    }
    log(playlist, "created", plan.summary)
    return playlist


# ---------- reading ----------
def active_lessons(module: dict) -> list[dict]:
    return [x for x in module["lessons"] if x["status"] != "skipped"]


def lessons_done(module: dict) -> bool:
    return all(x["status"] == "completed" for x in active_lessons(module))


def view(playlist: dict) -> dict:
    """Public shape: adds lock state, missions and schedule, and hides quiz answer keys."""
    modules, missions, cursor, unlocked = [], [], 0, True
    daily = playlist["hoursPerWeek"] * 60 / STUDY_DAYS

    for module in playlist["modules"]:
        status = "passed" if module["passed"] else "active" if unlocked else "locked"
        unlocked = unlocked and module["passed"]
        quiz = module["quiz"] and {
            "id": module["quiz"]["id"],
            "questions": [{k: q[k] for k in ("id", "concept", "question", "options")} for q in module["quiz"]["questions"]],
        }
        modules.append({**module, "quiz": quiz, "status": status,
                        "quizReady": status == "active" and lessons_done(module),
                        "minutes": sum(x["minutes"] for x in active_lessons(module))})

        for lesson in active_lessons(module):
            mission = {
                "id": lesson["id"], "moduleId": module["id"], "moduleTitle": module["title"], "title": lesson["title"],
                "objective": lesson["objective"], "minutes": lesson["minutes"], "resource": lesson["resources"][0],
                "task": lesson["exercise"], "status": lesson["status"], "kind": lesson["kind"],
                "locked": status == "locked", "day": None, "week": None, "days": None,
            }
            if lesson["status"] != "completed":
                first = int(cursor // daily) + 1
                cursor += lesson["minutes"]
                last = max(first, math.ceil(cursor / daily))
                mission.update(day=first, days=last - first + 1, week=(first - 1) // STUDY_DAYS + 1)
            missions.append(mission)

    lessons = [x for m in playlist["modules"] for x in active_lessons(m)]
    done = [x for x in lessons if x["status"] == "completed"]
    total_minutes = sum(x["minutes"] for x in lessons)
    done_minutes = sum(x["minutes"] for x in done)
    weeks_left = math.ceil((total_minutes - done_minutes) / (playlist["hoursPerWeek"] * 60))

    schedule: dict[int, dict] = {}
    for m in missions:
        if m["week"]:
            week = schedule.setdefault(m["week"], {"week": m["week"], "minutes": 0, "lessons": []})
            week["lessons"].append(m["title"])
            week["minutes"] += m["minutes"]

    return {
        **{k: v for k, v in playlist.items() if k != "modules"},
        "modules": modules, "missions": missions, "schedule": list(schedule.values()),
        "progress": {
            "lessonsDone": len(done), "lessonsTotal": len(lessons),
            "modulesPassed": sum(m["passed"] for m in playlist["modules"]), "modulesTotal": len(modules),
            "percent": round(done_minutes * 100 / total_minutes) if total_minutes else 0,
            "minutesDone": done_minutes, "minutesTotal": total_minutes, "weeksRemaining": weeks_left,
        },
    }


# ---------- writing ----------
def get_playlist(student_id: str, career_id: str) -> dict:
    student = store.get_student(student_id)
    if not student:
        raise HTTPException(404, "Student profile not found. Save your profile first.")
    playlist = student.get("playlists", {}).get(career_id)
    if not playlist:
        raise HTTPException(404, "No playlist generated yet.")
    return playlist


def update(student_id: str, career_id: str, change) -> dict:
    """Apply `change(playlist, student)` atomically and return the saved playlist."""
    with store.transaction() as data:
        student = data["students"].get(student_id)
        playlist = student and student.get("playlists", {}).get(career_id)
        if not playlist:
            raise HTTPException(404, "No playlist generated yet.")
        change(playlist, student)
    return playlist


def find_module(playlist: dict, module_id: str) -> tuple[int, dict]:
    for index, module in enumerate(playlist["modules"]):
        if module["id"] == module_id:
            return index, module
    raise HTTPException(404, "Module not found. Reload the playlist.")


def is_unlocked(playlist: dict, index: int) -> bool:
    return all(m["passed"] for m in playlist["modules"][:index])


def set_lesson(playlist: dict, lesson_id: str, status: str) -> None:
    for index, module in enumerate(playlist["modules"]):
        for lesson in module["lessons"]:
            if lesson["id"] == lesson_id:
                if not (module["passed"] or is_unlocked(playlist, index)):
                    raise HTTPException(409, "This module is locked. Pass the previous checkpoint first.")
                lesson["status"] = status
                lesson["completedAt"] = now() if status == "completed" else None
                return
    raise HTTPException(404, "Lesson not found. Reload the playlist.")


# ---------- quiz ----------
def require_quiz_ready(playlist: dict, module_id: str) -> dict:
    index, module = find_module(playlist, module_id)
    if not is_unlocked(playlist, index):
        raise HTTPException(409, "This module is locked.")
    if not lessons_done(module):
        raise HTTPException(409, "Complete every lesson in this module before the checkpoint.")
    return module


def write_quiz(module: dict) -> dict:
    quiz = generate(
        "Write 4 multiple-choice checkpoint questions (3 to 5 allowed) testing only what these lessons teach. "
        "Each has 4 distinct options and one correct answer. 'concept' names the idea tested. Vary the answer position.",
        {"module": module["title"], "skill": module["skill"],
         "lessons": [{k: x[k] for k in ("title", "objective", "difficulty")} for x in active_lessons(module)],
         "previousMistakes": module["attempts"][-1]["missed"] if module["attempts"] else []},
        CheckpointQuiz,
        _check_options,
    )
    return {"id": uuid.uuid4().hex, "questions": [{"id": f"q{i}", **q.model_dump()} for i, q in enumerate(quiz.questions, 1)]}


def _check_options(quiz: CheckpointQuiz) -> None:
    if any(len({o.lower() for o in q.options}) != 4 for q in quiz.questions):
        raise ValueError("duplicate options")


def grade(playlist: dict, module_id: str, quiz_id: str, answers: dict[str, int]) -> dict:
    index, module = find_module(playlist, module_id)
    quiz = module["quiz"]
    if not quiz or quiz["id"] != quiz_id:
        raise HTTPException(404, "This quiz was already submitted or replaced. Start a new one.")
    require_quiz_ready(playlist, module_id)
    questions = quiz["questions"]
    if set(answers) != {q["id"] for q in questions} or any(not 0 <= a <= 3 for a in answers.values()):
        raise HTTPException(422, "Answer every question with an option from 0 to 3.")

    correct = sum(answers[q["id"]] == q["answer"] for q in questions)
    percent = round(correct * 100 / len(questions))
    missed = list(dict.fromkeys(q["concept"] for q in questions if answers[q["id"]] != q["answer"]))
    passed = percent >= PASS_MARK
    first_pass = passed and not module["passed"]
    module["attempts"].append({"at": now(), "percent": percent, "missed": missed})
    module["quiz"] = None
    module["passed"] = module["passed"] or passed
    following = playlist["modules"][index + 1] if index + 1 < len(playlist["modules"]) else None

    if not passed:
        module["needs"] = {"kind": "revision", "concepts": missed}
        log(playlist, "revision", f"You scored {percent}% on '{module['title']}' (pass mark {PASS_MARK}%). "
                                  f"Revision is needed on: {', '.join(missed)}.")
    else:
        module["needs"] = None
        if first_pass:
            unlocked = f" '{following['title']}' is now unlocked." if following else " You finished the playlist."
            log(playlist, "unlock", f"You passed '{module['title']}' with {percent}%.{unlocked}")
        if percent < STRONG_MARK and missed and following and not following["passed"]:
            following["needs"] = {"kind": "practice", "concepts": missed}

    return {
        "percent": percent, "correct": correct, "total": len(questions), "passed": passed, "missed": missed,
        "recommendation": "Work through the revision lessons, then retake the checkpoint." if not passed
        else "Move on. Extra practice covers what you missed." if missed else "Excellent. Move on to the next module.",
        "review": [{**q, "selected": answers[q["id"]]} for q in questions],
    }


# ---------- adaptation ----------
def add_support(student_id: str, career_id: str) -> None:
    """Ask Gemini for any pending revision or practice lessons. Raises AIError; the need stays pending."""
    playlist = get_playlist(student_id, career_id)
    for module in playlist["modules"]:
        need = module["needs"]
        if not need:
            continue
        plan = generate(
            f"Write 1 to 3 short {need['kind']} lessons (15 to 60 minutes) for a student who struggled with the listed "
            "concepts. Explain them differently and include hands-on exercises. In 'reason', tell the student in one or "
            "two sentences why these were added. searchQuery is a topic phrase, never a URL.",
            {"module": module["title"], "skill": module["skill"], "concepts": need["concepts"],
             "existingLessons": [x["title"] for x in module["lessons"]]},
            SupportPlan,
        )

        def apply(current, _, module_id=module["id"], expected=need, plan=plan):
            _, target = find_module(current, module_id)
            if current["id"] != playlist["id"] or target["needs"] != expected:
                return  # another request handled it first
            target["needs"] = None
            room = MAX_LESSONS - len(target["lessons"])
            added = [make_lesson(x, expected["kind"]) for x in plan.lessons][:max(0, room)]
            if not added:
                log(current, "limit", f"'{target['title']}' has reached its lesson limit. Revisit the earlier lessons.")
                return
            # Revision follows the lessons already studied; practice warms up the next module.
            if expected["kind"] == "revision":
                target["lessons"].extend(added)
            else:
                target["lessons"][0:0] = added
            log(current, expected["kind"], f"Added to '{target['title']}': {', '.join(x['title'] for x in added)}. {plan.reason}")

        update(student_id, career_id, apply)


def apply_changes(playlist: dict, student: dict, hours: int | None, scores: list[dict]) -> None:
    """Rule-based changes that need no AI: study hours and newly demonstrated skills."""
    if hours:
        student["profile"]["hours"] = hours
    hours = student["profile"]["hours"]
    if hours != playlist["hoursPerWeek"]:
        before = view(playlist)["progress"]["weeksRemaining"]
        old, playlist["hoursPerWeek"] = playlist["hoursPerWeek"], hours
        after = view(playlist)["progress"]["weeksRemaining"]
        log(playlist, "schedule", f"Study time changed from {old} to {hours} hours per week, so the remaining plan "
                                  f"went from {before} to {after} week(s).")

    new = known_skills(student["profile"], scores) - set(playlist["knownSkills"])
    for module in playlist["modules"]:
        if module["skill"] not in new or module["passed"]:
            continue
        # Keep the first core lesson as a refresher; the checkpoint still confirms the skill.
        core = [x for x in module["lessons"] if x["kind"] == "core"]
        skipped = [x for x in core[1:] if x["status"] == "pending"]
        for lesson in skipped:
            lesson["status"] = "skipped"
        if skipped:
            log(playlist, "skip", f"You now show knowledge of {module['skill']}, so {len(skipped)} lesson(s) in "
                                  f"'{module['title']}' were skipped. You can add them back.")
    playlist["knownSkills"] = sorted(set(playlist["knownSkills"]) | new)
