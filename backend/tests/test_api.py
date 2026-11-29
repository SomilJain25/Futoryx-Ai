import httpx
import pytest

from config import settings
from services import ai_service
from tests.conftest import PROFILE
from tests.fake_ai import fake_response


@pytest.fixture
def ai(monkeypatch):
    monkeypatch.setattr(settings, "api_key", "test-key")
    monkeypatch.setattr(ai_service, "_call_gemini", fake_response)


def test_status_and_health(client):
    assert client.get("/").json()["status"] == "running"
    assert client.get("/health").json() == {"status": "ok", "aiConfigured": False, "model": settings.model}


def test_profile_create_update_read_delete(client):
    created = client.post("/api/profile", json=PROFILE)
    assert created.status_code == 201
    student_id = created.json()["studentId"]
    updated = client.post("/api/profile", json={**PROFILE, "studentId": student_id, "hours": 12})
    assert updated.status_code == 200
    assert client.get(f"/api/profile/{student_id}").json()["profile"]["hours"] == 12
    assert client.delete(f"/api/profile/{student_id}").status_code == 204
    assert client.get(f"/api/profile/{student_id}").status_code == 404


@pytest.mark.parametrize("change", [{"hours": 0}, {"name": " "}, {"interests": []}, {"targetCareer": "astronaut"}])
def test_invalid_profile(client, change):
    assert client.post("/api/profile", json={**PROFILE, **change}).status_code == 422


def test_missing_profile(client):
    assert client.post("/api/career/recommend", json={"studentId": "missing-student"}).status_code == 404


def test_no_api_key_gives_clear_error(client, student):
    response = client.post("/api/career/recommend", json={"studentId": student})
    assert response.status_code == 503
    assert "GEMINI_API_KEY" in response.json()["detail"]


@pytest.mark.parametrize("reply", ["not json", "{}", '{"recommendations": []}'])
def test_malformed_ai_output(client, student, monkeypatch, reply):
    monkeypatch.setattr(settings, "api_key", "test-key")
    monkeypatch.setattr(ai_service, "_call_gemini", lambda *_: reply)
    assert client.post("/api/career/recommend", json={"studentId": student}).status_code == 502


def test_ai_timeout(client, student, monkeypatch):
    calls = []
    delays = []

    def slow(*_):
        calls.append(1)
        raise httpx.ReadTimeout("slow")

    monkeypatch.setattr(settings, "api_key", "test-key")
    monkeypatch.setattr(ai_service, "_call_gemini", slow)
    monkeypatch.setattr(ai_service.time, "sleep", delays.append)
    response = client.post("/api/career/recommend", json={"studentId": student})
    assert response.status_code == 504
    assert "after 3 attempts" in response.json()["detail"]
    assert len(calls) == 3
    assert delays == [1, 2]


@pytest.mark.parametrize("status", [503, 504])
def test_temporary_gemini_errors_retry_three_times(client, student, monkeypatch, status):
    calls = []
    delays = []

    def unavailable(*_):
        calls.append(1)
        raise ai_service.errors.APIError(status, {"error": {"message": "temporary"}})

    monkeypatch.setattr(settings, "api_key", "test-key")
    monkeypatch.setattr(ai_service, "_call_gemini", unavailable)
    monkeypatch.setattr(ai_service.time, "sleep", delays.append)
    response = client.post("/api/career/recommend", json={"studentId": student})
    assert response.status_code == status
    assert "Gemini" in response.json()["detail"]
    assert len(calls) == 3
    assert delays == [1, 2]


def test_assessment_rejects_non_eight_question_count(client, student):
    response = client.post("/api/assessment/generate", json={"studentId": student, "count": 6})
    assert response.status_code == 422


def test_full_student_journey(client, student, ai):
    base = {"studentId": student}
    assert len(client.post("/api/career/recommend", json=base).json()["recommendations"]) == 3

    quiz = client.post("/api/assessment/generate", json=base).json()
    assert len(quiz["questions"]) == 8
    assert "answer" not in quiz["questions"][0]
    submit = {**base, "assessmentId": quiz["assessmentId"]}
    assert client.post("/api/assessment/evaluate", json={**submit, "answers": {"q1": 0}}).status_code == 422
    answers = {q["id"]: (0 if i < 6 else 1) for i, q in enumerate(quiz["questions"])}
    result = client.post("/api/assessment/evaluate", json={**submit, "answers": answers}).json()
    assert (result["correct"], result["percent"]) == (6, 75)

    assert client.post("/api/skills/gap-analysis", json=base).json()["missing"][0]["priority"] == "High"

    assert client.get(f"/api/roadmap/{student}").status_code == 404
    roadmap = client.post("/api/roadmap/generate", json=base).json()
    assert roadmap["weeks"] == 4 and len(roadmap["tasks"]) == 8
    assert sum(t["hours"] for t in roadmap["tasks"] if t["week"] == 1) <= PROFILE["hours"]
    assert client.get(f"/api/roadmap/{student}").json() == roadmap

    assert len(client.post("/api/projects/recommend", json=base).json()["projects"]) == 3

    task = {**base, "taskId": roadmap["tasks"][0]["id"]}
    assert client.post("/api/roadmap/task/complete", json=task).status_code == 200
    progress = client.get(f"/api/progress/{student}").json()
    assert (progress["completedCount"], progress["pendingCount"], progress["completedHours"]) == (1, 7, 5.0)
    assert progress["completionPercentage"] == 12
    assert client.post("/api/roadmap/task/complete", json={**task, "completed": False}).json()["completedCount"] == 0
    assert client.post("/api/roadmap/task/complete", json={**base, "taskId": "nope"}).status_code == 404

    assert client.post("/api/interview/generate", json=base).json()["topics"]
    assert client.post("/api/interview/mock", json=base).json()["question"]


def test_cors(client):
    response = client.options("/api/profile", headers={"Origin": "http://localhost:5173", "Access-Control-Request-Method": "POST"})
    assert response.headers["access-control-allow-origin"] == "http://localhost:5173"


def test_rejected_schema_is_retried_without_limits(client, student, monkeypatch):
    schemas = []

    def picky(prompt, schema):
        schemas.append(str(schema))
        if "minItems" in str(schema):
            raise ai_service.errors.APIError(400, {"error": {"message": "schema too complex"}})
        return fake_response(prompt, schema)

    monkeypatch.setattr(settings, "api_key", "test-key")
    monkeypatch.setattr(ai_service, "_call_gemini", picky)
    response = client.post("/api/skillplay/generate", json={"studentId": student})
    assert response.status_code == 200
    assert len(schemas) == 2 and "minItems" not in schemas[1]
