from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from config import settings
from routes import assessment, career, interview, profile, progress, projects, roadmap, skillplay, skills
from services.ai_service import AIError

app = FastAPI(title="Futoryx API", description="Your future, intelligently built.", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


for module in (profile, career, assessment, skills, roadmap, projects, interview, progress, skillplay):
    app.include_router(module.router)


@app.exception_handler(AIError)
def ai_error(_: Request, exc: AIError):
    return JSONResponse({"detail": exc.message}, status_code=exc.status)


@app.get("/", tags=["Status"])
def root():
    return {"name": "Futoryx API", "tagline": "The Future of Career Growth", "status": "running", "docs": "/docs"}


@app.get("/health", tags=["Status"])
def health():
    return {"status": "ok", "aiConfigured": settings.ai_configured, "model": settings.model}
