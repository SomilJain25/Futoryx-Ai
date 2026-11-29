import os
from pathlib import Path

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env")

PLACEHOLDER_KEY = "your_api_key_here"


class Settings:
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    youtube_api_key = os.getenv("YOUTUBE_API_KEY", "").strip()
    model = os.getenv("GEMINI_MODEL", "").strip() or "gemini-3.5-flash-lite"
    timeout_seconds = int(os.getenv("GEMINI_TIMEOUT_SECONDS") or 30)
    origins = [o.strip() for o in os.getenv(
        "FRONTEND_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",") if o.strip()]
    data_file = Path(os.getenv("DATA_FILE") or BASE_DIR / "data" / "store.json")

    @property
    def ai_configured(self) -> bool:
        return bool(self.api_key) and self.api_key != PLACEHOLDER_KEY


settings = Settings()
