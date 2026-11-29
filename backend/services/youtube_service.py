"""Real video picks from the official YouTube Data API. Every link comes from a video ID YouTube returned."""
import math
import re
from datetime import datetime, timedelta, timezone

import httpx
from fastapi import HTTPException

from config import settings
from services import store

API = "https://www.googleapis.com/youtube/v3"
CACHE_DAYS = 30  # search calls have a small daily limit, so results are reused
LANGUAGES = {"en": "", "hi": " in Hindi"}


def _get(path: str, params: dict) -> dict:
    # The key goes in a header so it never appears in logged URLs.
    try:
        response = httpx.get(f"{API}/{path}", params=params, headers={"X-Goog-Api-Key": settings.youtube_api_key}, timeout=15)
    except httpx.HTTPError as exc:
        raise HTTPException(502, "Could not reach YouTube. Check the internet connection.") from exc
    if response.status_code == 429 or (response.status_code == 403 and "quota" in response.text.lower()):
        raise HTTPException(429, "YouTube's daily limit is reached. Use the search link for now.")
    if response.status_code != 200:
        raise HTTPException(502, f"YouTube rejected the request (error {response.status_code}). "
                                 "Check YOUTUBE_API_KEY and that YouTube Data API v3 is enabled.")
    return response.json()


def _seconds(duration: str) -> int:
    match = re.fullmatch(r"P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?", duration or "")
    if not match:
        return 0
    days, hours, minutes, seconds = (int(x or 0) for x in match.groups())
    return days * 86400 + hours * 3600 + minutes * 60 + seconds


def _search(query: str, language: str) -> list[dict]:
    found = _get("search", {"part": "snippet", "q": query + LANGUAGES[language], "type": "video", "maxResults": 20,
                            "relevanceLanguage": language, "safeSearch": "strict"})
    ids = [item["id"]["videoId"] for item in found.get("items", [])]
    if not ids:
        return []
    details = _get("videos", {"part": "snippet,contentDetails,statistics", "id": ",".join(ids)})
    by_id = {v["id"]: v for v in details.get("items", [])}
    videos = []
    for position, video_id in enumerate(ids):
        video = by_id.get(video_id)
        if not video or video["snippet"].get("liveBroadcastContent", "none") != "none":
            continue
        length = _seconds(video["contentDetails"].get("duration"))
        if length < 240:  # skip shorts and teasers
            continue
        stats = video.get("statistics", {})
        thumbnails = video["snippet"].get("thumbnails", {})
        videos.append({
            "id": video_id, "position": position, "title": video["snippet"]["title"],
            "channel": video["snippet"]["channelTitle"], "seconds": length,
            "views": int(stats.get("viewCount", 0)),
            "likes": int(stats["likeCount"]) if "likeCount" in stats else None,
            "thumbnail": thumbnails.get("medium", {}).get("url"),
            "url": f"https://www.youtube.com/watch?v={video_id}",
        })
    return videos


def _rank(videos: list[dict], lesson_minutes: int) -> list[dict]:
    """Order by search relevance, popularity, like rate and fit with the lesson length. One video per channel."""
    limit = lesson_minutes * 60 * 1.5

    def score(v):
        like_rate = v["likes"] / v["views"] if v["likes"] is not None and v["views"] else 0
        return (0.4 * (1 - v["position"] / 20) + 0.25 * min(math.log10(v["views"] + 1) / 6, 1)
                + 0.15 * min(like_rate / 0.04, 1) + 0.2 * min(limit / v["seconds"], 1))

    picks, channels = [], set()
    for video in sorted(videos, key=score, reverse=True):
        if video["channel"] not in channels:
            channels.add(video["channel"])
            picks.append({**video, "fitsLesson": video["seconds"] <= lesson_minutes * 60})
        if len(picks) == 3:
            break
    return picks


def find_videos(query: str, language: str, lesson_minutes: int) -> list[dict]:
    if not settings.youtube_api_key:
        raise HTTPException(503, "Video picks need a YouTube key. Add YOUTUBE_API_KEY to backend/.env and restart.")
    key = f"{language}:{query.lower()}"
    now = datetime.now(timezone.utc)
    with store.transaction() as data:
        cached = data.get("videoCache", {}).get(key)
    if cached and now - datetime.fromisoformat(cached["at"]) < timedelta(days=CACHE_DAYS):
        videos = cached["videos"]
    else:
        videos = _search(query, language)
        with store.transaction() as data:
            data.setdefault("videoCache", {})[key] = {"at": now.isoformat(), "videos": videos}
    return _rank(videos, lesson_minutes)
