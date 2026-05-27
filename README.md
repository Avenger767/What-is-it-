# Handle It

> **Take a picture. Know what to do next.**

Upload any document, bill, notice, or form. Handle It reads it and tells you exactly what it is, what matters, and what to do next — as a clean, actionable decision card and checklist.

---

## Architecture

| Layer | Tech | Why |
|---|---|---|
| Frontend | React + Vite | Fast dev server, clean component model |
| Backend | FastAPI (Python) | Async file handling, Pydantic schema validation, first-class OpenAI SDK |
| Database | JSON file | Zero setup, human-readable, perfect for MVP |
| File storage | Local `uploads/` folder | No cloud config needed |
| AI | OpenAI GPT-4o Vision | Reads images and text-based PDFs |
| Demo mode | Built-in mock service | Works without an API key |

---

## Folder Structure

```
handle-it/
├── backend/
│   ├── main.py          — FastAPI app + routes
│   ├── models.py        — Pydantic models
│   ├── database.py      — JSON file database
│   ├── storage.py       — File upload handling
│   ├── ai_service.py    — OpenAI integration + fallback
│   ├── mock_service.py  — Demo responses by category
│   ├── requirements.txt
│   ├── .env.example
│   ├── uploads/         — Uploaded files (auto-created)
│   └── data/            — scans.json (auto-created)
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   ├── styles.css
│   │   ├── components/
│   │   │   ├── Header.jsx
│   │   │   ├── UploadPanel.jsx
│   │   │   ├── CategorySelector.jsx
│   │   │   ├── LoadingAnalysis.jsx
│   │   │   ├── DecisionCard.jsx
│   │   │   ├── UrgencyBadge.jsx
│   │   │   ├── Checklist.jsx
│   │   │   ├── HistoryPanel.jsx
│   │   │   ├── ScanDetail.jsx
│   │   │   └── SettingsPanel.jsx
│   │   ├── services/api.js
│   │   └── utils/formatters.js
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .env.example
└── README.md
```

---

## Setup

### Prerequisites

- Python 3.9+
- Node.js 18+

### 1. Backend

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate        # macOS/Linux
# venv\Scripts\activate         # Windows

# Install dependencies
pip install -r requirements.txt

# Create .env file
cp .env.example .env
# Leave OPENAI_API_KEY empty for demo mode
# or add: OPENAI_API_KEY=sk-...

# Start backend
uvicorn main:app --reload
# → http://localhost:8000
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
# → http://localhost:5173
```

### 3. Open the app

Visit **http://localhost:5173**

---

## Environment Variables

Create `backend/.env`:

```env
# Leave empty for demo mode, or add your OpenAI key
OPENAI_API_KEY=
```

---

## Demo Mode (no API key)

Works fully without an API key. Returns realistic mock responses by category. All features work: upload, analyze, save, history, checklist, delete. A demo banner is shown in the UI.

---

## Real AI Mode

1. Get a key at https://platform.openai.com/api-keys
2. Add to `backend/.env`: `OPENAI_API_KEY=sk-your-key`
3. Restart the backend
4. Settings page shows "Live AI" status

**The API key is never sent to the frontend.**

---

## API Endpoints

| Method | Path | Description |
|---|---|---|
| GET | `/api/health` | Status + AI mode |
| POST | `/api/analyze` | Analyze a document |
| GET | `/api/scans` | List saved scans |
| POST | `/api/scans` | Save a scan |
| GET | `/api/scans/{id}` | Get one scan |
| DELETE | `/api/scans/{id}` | Delete a scan |
| PATCH | `/api/scans/{id}/checklist` | Update checklist item |

---

## Testing the Flow

1. Start backend + frontend
2. Upload any image or PDF
3. Select a category, optionally enter a question
4. Click "Analyze Document"
5. Review the decision card and checklist
6. Save to history
7. Navigate to History to view/manage saved scans

---

## Known Limitations

- Scanned PDFs (image-only) are not supported — convert to image first
- No file cleanup for old uploads
- No authentication — single user
- GPT-4o Vision API costs tokens per call

---

## Recommended Next Features

1. OCR preprocessing (Tesseract) for scanned PDFs
2. Calendar integration for key dates
3. Email/SMS draft sending
4. User accounts and family sharing
5. Sensitive data redaction before saving
6. PDF export of decision card
7. Browser extension
8. Mobile app with camera
9. Gmail / Google Drive integration
