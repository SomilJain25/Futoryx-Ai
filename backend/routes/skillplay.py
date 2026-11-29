from fastapi import APIRouter, HTTPException

from models.schemas import (AdaptRequest, CareerId, CheckpointRequest, CheckpointSubmit, LessonRequest,
                            PlaylistGenerateRequest, StudentId, VideoRequest)
from routes.skills import assessment_scores
from services import skillplay_service as skillplay
from services import store, youtube_service
from services.ai_service import AIError
from services.context import ai_profile, career_context

router = APIRouter(prefix="/api/skillplay", tags=["SkillPlay"])


def resolve(student_id: str, career_id: str | None) -> str:
    return career_context(student_id, career_id)[1]


@router.post("/generate")
def generate_playlist(body: PlaylistGenerateRequest):
    student, career_id, title, skills = career_context(body.studentId, body.careerId)
    existing = student.get("playlists", {}).get(career_id)
    if existing and not body.replace:
        return skillplay.view(existing)

    profile = ai_profile(student)
    profile["hours"] = body.hours or profile["hours"]
    profile["timeline"] = body.weeks or profile["timeline"]
    playlist = skillplay.create_playlist(
        {"profile": profile, "missingSkills": body.missingSkills,
         "assessment": assessment_scores(student, career_id, body.assessment)},
        career_id, title, skills,
    )
    with store.transaction() as data:
        record = data["students"].get(body.studentId)
        if not record:
            raise HTTPException(404, "Student profile not found.")
        record["profile"]["hours"] = profile["hours"]
        record.setdefault("playlists", {})[career_id] = playlist
    return skillplay.view(playlist)


@router.get("/{student_id}")
def get_playlist(student_id: StudentId, careerId: CareerId | None = None):
    return skillplay.view(skillplay.get_playlist(student_id, resolve(student_id, careerId)))


@router.get("/{student_id}/missions")
def get_missions(student_id: StudentId, careerId: CareerId | None = None):
    return {"missions": get_playlist(student_id, careerId)["missions"]}


@router.post("/lesson/complete")
def complete_lesson(body: LessonRequest):
    """Set a lesson to started, completed or pending (pending also restores a skipped lesson)."""
    career_id = resolve(body.studentId, body.careerId)
    playlist = skillplay.update(body.studentId, career_id,
                                lambda p, _: skillplay.set_lesson(p, body.lessonId, body.status))
    return skillplay.view(playlist)


@router.post("/quiz/generate")
def generate_quiz(body: CheckpointRequest):
    career_id = resolve(body.studentId, body.careerId)
    playlist = skillplay.get_playlist(body.studentId, career_id)
    module = skillplay.require_quiz_ready(playlist, body.moduleId)
    if not module["quiz"]:  # reuse an unanswered quiz instead of calling Gemini again
        quiz = skillplay.write_quiz(module)

        def save(current, _):
            _, target = skillplay.find_module(current, body.moduleId)
            target["quiz"] = target["quiz"] or quiz

        playlist = skillplay.update(body.studentId, career_id, save)
    return skillplay.view(playlist)


def finish_adapting(student_id: str, career_id: str) -> str | None:
    try:
        skillplay.add_support(student_id, career_id)
    except AIError as exc:
        return exc.message
    return None


@router.post("/quiz/evaluate")
def evaluate_quiz(body: CheckpointSubmit):
    career_id = resolve(body.studentId, body.careerId)
    result = {}
    skillplay.update(body.studentId, career_id,
                     lambda p, _: result.update(skillplay.grade(p, body.moduleId, body.quizId, body.answers)))
    # The score is already saved, so an AI failure here never loses the attempt.
    error = finish_adapting(body.studentId, career_id)
    return {"result": result, "adaptationError": error,
            "playlist": skillplay.view(skillplay.get_playlist(body.studentId, career_id))}


@router.post("/adapt")
def adapt(body: AdaptRequest):
    """Apply new study hours or skills, and retry any pending revision lessons."""
    student, career_id, _, _ = career_context(body.studentId, body.careerId)
    scores = assessment_scores(student, career_id, body.assessment)
    skillplay.update(body.studentId, career_id,
                     lambda p, record: skillplay.apply_changes(p, record, body.hours, scores))
    error = finish_adapting(body.studentId, career_id)
    return {"adaptationError": error, "playlist": skillplay.view(skillplay.get_playlist(body.studentId, career_id))}


@router.post("/videos")
def lesson_videos(body: VideoRequest):
    """Top real YouTube videos for one lesson of the student's playlist."""
    playlist = skillplay.get_playlist(body.studentId, resolve(body.studentId, body.careerId))
    lesson = next((x for m in playlist["modules"] for x in m["lessons"] if x["id"] == body.lessonId), None)
    if not lesson:
        raise HTTPException(404, "Lesson not found. Reload the playlist.")
    return {"videos": youtube_service.find_videos(lesson["searchQuery"], body.language, lesson["minutes"])}
