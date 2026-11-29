"""Small thread-safe JSON store. Run a single server process."""
import json
import os
import threading
from contextlib import contextmanager

from config import settings

_lock = threading.RLock()


def _read() -> dict:
    try:
        return json.loads(settings.data_file.read_text(encoding="utf-8"))
    except FileNotFoundError:
        return {"students": {}}


@contextmanager
def transaction():
    """Yield the data and save it if the block finishes without an error."""
    with _lock:
        data = _read()
        yield data
        settings.data_file.parent.mkdir(parents=True, exist_ok=True)
        temp = settings.data_file.with_suffix(".tmp")
        temp.write_text(json.dumps(data, indent=2), encoding="utf-8")
        os.replace(temp, settings.data_file)


def get_student(student_id: str) -> dict | None:
    with _lock:
        return _read()["students"].get(student_id)
