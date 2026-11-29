# Futoryx Backend

FastAPI + Gemini backend for **Futoryx — The Future of Career Growth**.

## Run (Windows CMD)
Needs Python 3.10 or newer. From the `backend` folder:

    python -m venv .venv
    .venv\Scripts\activate.bat
    pip install -r requirements.txt
    copy .env.example .env
    notepad .env
    uvicorn main:app --reload --port 8000

API docs: http://localhost:8000/docs — health: http://localhost:8000/health

## Gemini API key
1. Open https://aistudio.google.com/apikey and sign in with a Google account.
2. Click **Create API key** and copy it.
3. In `backend\.env` set `GEMINI_API_KEY=` to that key, then restart the server.

`GEMINI_MODEL` defaults to `gemini-3.5-flash-lite`, Google's stable, fast Flash-Lite model.
Gemini requests have a 30-second timeout by default (`GEMINI_TIMEOUT_SECONDS`) and temporarily
failed 503/504 requests are retried up to three times with exponential backoff.
Free-tier limits and data-use terms are set by Google; check them in AI Studio.

## Connect the frontend
In a second CMD window, from the `frontend` folder:

    npm install
    npm run dev

The frontend calls http://localhost:8000 by default. To change it, copy `.env.example` to `.env`
and set `VITE_API_BASE_URL`. Add other frontend addresses to `FRONTEND_ORIGINS` in `backend\.env`.

## Endpoints
| Method | Path | Body / query |
|---|---|---|
| GET | `/` , `/health` | |
| POST | `/api/profile` | profile fields, optional `studentId` |
| GET / DELETE | `/api/profile/{studentId}` | |
| POST | `/api/career/recommend` | `studentId` |
| POST | `/api/assessment/generate` | `studentId`, `careerId?`, `count?` |
| POST | `/api/assessment/evaluate` | `studentId`, `assessmentId`, `answers` {questionId: 0-3} |
| POST | `/api/skills/gap-analysis` | `studentId`, `careerId?`, `assessment?` |
| POST | `/api/roadmap/generate` | `studentId`, `careerId?`, `assessment?` |
| GET | `/api/roadmap/{studentId}` | `?careerId=` |
| POST | `/api/roadmap/task/complete` | `studentId`, `taskId`, `completed?` |
| POST | `/api/projects/recommend` | `studentId`, `careerId?` |
| POST | `/api/interview/generate` | `studentId`, `careerId?` |
| POST | `/api/interview/mock` | `studentId`, `careerId?`, `focus?`, `previous?` |
| GET | `/api/progress/{studentId}` | `?careerId=` |

### SkillPlay
| Method | Path | Body / query |
|---|---|---|
| POST | `/api/skillplay/generate` | `studentId`, `careerId?`, `hours?`, `weeks?`, `assessment?`, `missingSkills?`, `replace?` |
| GET | `/api/skillplay/{studentId}` | `?careerId=` |
| GET | `/api/skillplay/{studentId}/missions` | `?careerId=` |
| POST | `/api/skillplay/lesson/complete` | `studentId`, `lessonId`, `status?` |
| POST | `/api/skillplay/quiz/generate` | `studentId`, `moduleId` |
| POST | `/api/skillplay/quiz/evaluate` | `studentId`, `moduleId`, `quizId`, `answers` |
| POST | `/api/skillplay/adapt` | `studentId`, `hours?`, `assessment?` |

Rules (in `services/skillplay_service.py`): pass mark 60%; below that, revision lessons are added.
A pass below 80% adds practice to the next module. Resource links are searches, not specific pages.

`careerId` defaults to the profile's target career. AI assessments generate exactly 8 questions.

## Tests
    python -m pytest -q

Tests replace Gemini with a test double, so they need no key. They do not check real AI output.

## MVP limits
- No login: anyone who knows a `studentId` can read it. Do not expose this server publicly as is.
- Data is a JSON file (`data/store.json`); run one server process.
- AI roadmaps cover at most 24 weeks.
- Name and college are stored locally but not sent to Gemini.

## Video picks (optional)
1. In https://console.cloud.google.com create a project and enable **YouTube Data API v3**.
2. Under **APIs & Services → Credentials**, create an API key.
3. Add `YOUTUBE_API_KEY=your_key` to `backend\.env` and restart.

Endpoint: `POST /api/skillplay/videos` (`studentId`, `lessonId`, `careerId?`, `language?` = `en` or `hi`).
By default Google allows 100 searches a day; results are cached for 30 days.
