from pydantic import BaseModel, Field
from typing import Optional, List
from enum import Enum


class UrgencyLevel(str, Enum):
    low = "low"
    medium = "medium"
    high = "high"
    unknown = "unknown"


class Priority(str, Enum):
    low = "low"
    medium = "medium"
    high = "high"


class KeyDate(BaseModel):
    label: str = ""
    date: str = ""
    raw_text: str = ""


class KeyAmount(BaseModel):
    label: str = ""
    amount: str = ""
    raw_text: str = ""


class ChecklistItem(BaseModel):
    id: str
    text: str
    completed: bool = False
    priority: Priority = Priority.medium


class DraftMessage(BaseModel):
    purpose: str = ""
    message: str = ""


class AnalysisResult(BaseModel):
    title: str
    category: str
    document_type: str = ""
    summary: str
    urgency: UrgencyLevel = UrgencyLevel.unknown
    confidence: float = Field(default=0.5, ge=0.0, le=1.0)
    needs_human_review: bool = False
    human_review_reason: str = ""
    key_dates: List[KeyDate] = []
    key_amounts: List[KeyAmount] = []
    important_details: List[str] = []
    possible_risks: List[str] = []
    recommended_next_step: str = ""
    checklist: List[ChecklistItem] = []
    draft_message: Optional[DraftMessage] = None
    verification_reminders: List[str] = []
    sensitive_information_detected: List[str] = []
    safety_disclaimer: str = ""


class ScanCreate(BaseModel):
    analysis: dict
    category: str = ""
    user_question: str = ""
    file_name: str = ""
    title: str = ""
    summary: str = ""
    urgency: str = "unknown"


class ChecklistUpdate(BaseModel):
    item_id: str
    completed: bool
