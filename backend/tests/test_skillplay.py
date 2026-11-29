import pytest

from config import settings
from services import ai_service
from services.ai_service import AIError
from tests.conftest import PROFILE
from tests.fake_ai import fake_response


@pytest.fixture
def ai(monkeypatch):
    monkeypatch.setattr(settings, "api_key", "test-key")
    monkeypatch.setattr(ai_service, "_call_gemini", fake_response)


@pytest.fixture
def playlist(client, student, ai):
    return client.post("/api/skillplay/generate", json={"studentId": student}).json()


def finish_lessons(client, student, module):
    for lesson in module["lessons"]:
        if lesson["status"] != "completed":
            response = client.post("/api/skillplay/lesson/complete", json={"studentId": student, "lessonId": lesson["id"]})
            assert response.status_code == 200
    return response.json()


def take_quiz(client, student, module_id, right):
    body = {"studentId": student, "moduleId": module_id}
    data = client.post("/api/skillplay/quiz/generate", json=body).json()
    quiz = next(m for m in data["modules"] if m["id"] == module_id)["quiz"]
    assert "answer" not in quiz["questions"][0]
    answers = {q["id"]: (0 if i < right else 1) for i, q in enumerate(quiz["questions"])}
    submit = {**body, "quizId": quiz["id"], "answers": answers}
    response = client.post("/api/skillplay/quiz/evaluate", json=submit)
    assert client.post("/api/skillplay/quiz/evaluate", json=submit).status_code == 404  # no double submit
    return response.json()


def test_generate_retrieve_and_resources(client, student, playlist):
    assert [m["status"] for m in playlist["modules"]] == ["active", "locked", "locked"]
    urls = [r["url"] for r in playlist["modules"][0]["lessons"][0]["resources"]]
    assert urls[0] == "https://www.youtube.com/results?search_query=TEST+lesson+1.1+basics+%26+more"
    assert client.get(f"/api/skillplay/{student}").json() == playlist
    missions = client.get(f"/api/skillplay/{student}/missions").json()["missions"]
    assert len(missions) == 6 and missions[0]["day"] == 1 and missions[0]["task"] == "TEST exercise"
    again = client.post("/api/skillplay/generate", json={"studentId": student}).json()
    assert again["id"] == playlist["id"]


def test_locks_are_enforced(client, student, playlist):
    locked = playlist["modules"][1]["lessons"][0]["id"]
    assert client.post("/api/skillplay/lesson/complete", json={"studentId": student, "lessonId": locked}).status_code == 409
    early = {"studentId": student, "moduleId": playlist["modules"][0]["id"]}
    assert client.post("/api/skillplay/quiz/generate", json=early).status_code == 409


def test_fail_adds_revision_then_pass_unlocks(client, student, playlist):
    first = playlist["modules"][0]
    finish_lessons(client, student, first)
    failed = take_quiz(client, student, first["id"], right=1)
    module = failed["playlist"]["modules"][0]
    assert failed["result"]["percent"] == 25 and not failed["result"]["passed"]
    assert module["lessons"][-1]["kind"] == "revision" and not module["quizReady"]
    assert failed["playlist"]["modules"][1]["status"] == "locked"
    assert failed["playlist"]["adaptations"][0]["type"] == "revision"

    finish_lessons(client, student, module)
    passed = take_quiz(client, student, first["id"], right=3)  # 75%: passes, with practice added next
    modules = passed["playlist"]["modules"]
    assert modules[0]["status"] == "passed" and modules[1]["status"] == "active"
    assert modules[1]["lessons"][0]["kind"] == "practice"


def test_revision_survives_ai_failure(client, student, playlist, monkeypatch):
    first = playlist["modules"][0]
    finish_lessons(client, student, first)
    body = {"studentId": student, "moduleId": first["id"]}
    quiz = client.post("/api/skillplay/quiz/generate", json=body).json()["modules"][0]["quiz"]

    def down(*_):
        raise AIError("Gemini is down.", 502)

    monkeypatch.setattr("services.skillplay_service.generate", down)
    result = client.post("/api/skillplay/quiz/evaluate", json={
        **body, "quizId": quiz["id"], "answers": {q["id"]: 1 for q in quiz["questions"]}}).json()
    assert result["adaptationError"] == "Gemini is down."
    assert result["playlist"]["modules"][0]["needs"]["kind"] == "revision"

    monkeypatch.setattr("services.skillplay_service.generate", ai_service.generate)
    retried = client.post("/api/skillplay/adapt", json={"studentId": student}).json()
    assert retried["playlist"]["modules"][0]["needs"] is None
    assert retried["playlist"]["modules"][0]["lessons"][-1]["kind"] == "revision"


def test_adapt_hours_and_known_skill(client, student, playlist):
    before = playlist["progress"]["weeksRemaining"]
    body = {"studentId": student, "hours": 2, "assessment": [{"skill": "React", "percent": 90}]}
    adapted = client.post("/api/skillplay/adapt", json=body).json()["playlist"]
    assert adapted["hoursPerWeek"] == 2 and adapted["progress"]["weeksRemaining"] > before
    assert [x["status"] for x in adapted["modules"][1]["lessons"]] == ["pending", "skipped"]
    assert {a["type"] for a in adapted["adaptations"]} >= {"schedule", "skip"}
    assert client.get(f"/api/profile/{student}").json()["profile"]["hours"] == 2
    again = client.post("/api/skillplay/adapt", json=body).json()["playlist"]
    assert len(again["adaptations"]) == len(adapted["adaptations"])


def test_profile_update_keeps_playlist(client, student, playlist):
    client.post("/api/profile", json={**PROFILE, "studentId": student})
    assert client.get(f"/api/skillplay/{student}").json()["id"] == playlist["id"]


def test_video_picks(client, student, playlist, monkeypatch):
    calls = []

    def fake_get(path, params):
        calls.append(path)
        if path == "search":
            return {"items": [{"id": {"videoId": v}} for v in ("short", "long", "good", "same")]}
        durations = {"short": "PT45S", "long": "PT9H", "good": "PT30M", "same": "PT20M"}
        return {"items": [{"id": v, "contentDetails": {"duration": d}, "statistics": {"viewCount": "1000", "likeCount": "40"},
                           "snippet": {"title": v, "channelTitle": "A" if v != "long" else "B"}} for v, d in durations.items()]}

    monkeypatch.setattr(settings, "youtube_api_key", "")
    body = {"studentId": student, "lessonId": playlist["modules"][0]["lessons"][0]["id"]}
    assert client.post("/api/skillplay/videos", json=body).status_code == 503

    monkeypatch.setattr(settings, "youtube_api_key", "test")
    monkeypatch.setattr("services.youtube_service._get", fake_get)
    videos = client.post("/api/skillplay/videos", json=body).json()["videos"]
    assert [v["id"] for v in videos] == ["good", "long"]  # no shorts, one per channel
    assert videos[0]["url"] == "https://www.youtube.com/watch?v=good" and videos[0]["fitsLesson"]
    client.post("/api/skillplay/videos", json=body)
    assert calls == ["search", "videos"]  # second request served from cache
