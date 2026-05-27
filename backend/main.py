from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from typing import Optional
from pathlib import Path
import uvicorn

import database
from models import ScanCreate, ChecklistUpdate
from storage import save_file
from ai_service import analyze_document, is_mock_mode

app = FastAPI(title="Handle It API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def startup():
    Path("uploads").mkdir(exist_ok=True)
    Path("data").mkdir(exist_ok=True)
    database.init_db()


@app.get("/api/health")
async def health():
    return {
        "status": "ok",
        "ai_mode": "mock" if is_mock_mode() else "live",
        "version": "1.0.0",
        "message": "Handle It backend is running.",
    }


@app.post("/api/analyze")
async def analyze(
    file: UploadFile = File(...),
    category: str = Form(default="other"),
    user_question: str = Form(default=""),
):
    try:
        file_path = await save_file(file)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    result = await analyze_document(
        file_path=file_path,
        category=category,
        user_question=user_question,
        content_type=file.content_type or "",
    )
    return result


@app.get("/api/scans")
async def list_scans(
    category: Optional[str] = None,
    search: Optional[str] = None,
):
    return database.get_scans(category=category, search=search)


@app.post("/api/scans")
async def create_scan(scan: ScanCreate):
    data = scan.dict()
    return database.save_scan(data)


@app.get("/api/scans/{scan_id}")
async def get_scan(scan_id: str):
    scan = database.get_scan(scan_id)
    if not scan:
        raise HTTPException(status_code=404, detail="Scan not found")
    return scan


@app.delete("/api/scans/{scan_id}")
async def delete_scan(scan_id: str):
    database.delete_scan(scan_id)
    return {"status": "deleted", "id": scan_id}


@app.patch("/api/scans/{scan_id}/checklist")
async def update_checklist(scan_id: str, update: ChecklistUpdate):
    result = database.update_checklist_item(scan_id, update.item_id, update.completed)
    if not result:
        raise HTTPException(status_code=404, detail="Scan not found")
    return result


if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
