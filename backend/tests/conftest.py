import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from fastapi.testclient import TestClient  # noqa: E402

import main  # noqa: E402
from config import settings  # noqa: E402


@pytest.fixture
def client(tmp_path, monkeypatch):
    """Isolated data file and no real key, so tests never touch your data or quota."""
    monkeypatch.setattr(settings, "data_file", tmp_path / "store.json")
    monkeypatch.setattr(settings, "api_key", "")
    return TestClient(main.app)


PROFILE = {
    "name": "Asha Rao", "qualification": "BCA", "year": "2nd year", "branch": "Computer Applications",
    "skills": ["HTML & CSS", "Git"], "interests": ["Web Development"], "targetCareer": "full-stack",
    "experience": "Beginner", "hours": 10, "timeline": 4,
}


@pytest.fixture
def student(client):
    return client.post("/api/profile", json=PROFILE).json()["studentId"]
