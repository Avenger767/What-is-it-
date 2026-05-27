import json
import uuid
from pathlib import Path
from datetime import datetime
from typing import Optional

DATA_FILE = Path("data/scans.json")


def _load() -> list:
    if not DATA_FILE.exists():
        return []
    try:
        return json.loads(DATA_FILE.read_text())
    except (json.JSONDecodeError, IOError):
        return []


def _save(data: list) -> None:
    DATA_FILE.parent.mkdir(exist_ok=True)
    DATA_FILE.write_text(json.dumps(data, indent=2, default=str))


def init_db() -> None:
    DATA_FILE.parent.mkdir(exist_ok=True)
    if not DATA_FILE.exists():
        _save([])


def get_scans(category: Optional[str] = None, search: Optional[str] = None) -> list:
    scans = _load()
    if category and category.lower() not in ("all", ""):
        scans = [s for s in scans if s.get("category", "").lower() == category.lower()]
    if search:
        q = search.lower()
        scans = [
            s for s in scans
            if q in s.get("title", "").lower()
            or q in s.get("summary", "").lower()
            or q in s.get("category", "").lower()
        ]
    return sorted(scans, key=lambda x: x.get("created_at", ""), reverse=True)


def save_scan(scan_data: dict) -> dict:
    scans = _load()
    scan = {
        "id": str(uuid.uuid4()),
        "created_at": datetime.utcnow().isoformat(),
        **scan_data,
    }
    scans.append(scan)
    _save(scans)
    return scan


def get_scan(scan_id: str) -> Optional[dict]:
    for scan in _load():
        if scan["id"] == scan_id:
            return scan
    return None


def delete_scan(scan_id: str) -> None:
    scans = [s for s in _load() if s["id"] != scan_id]
    _save(scans)


def update_checklist_item(scan_id: str, item_id: str, completed: bool) -> Optional[dict]:
    scans = _load()
    for scan in scans:
        if scan["id"] == scan_id:
            analysis = scan.get("analysis", {})
            for item in analysis.get("checklist", []):
                if item["id"] == item_id:
                    item["completed"] = completed
                    break
            _save(scans)
            return scan
    return None
