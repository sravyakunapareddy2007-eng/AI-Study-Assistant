from pydantic import BaseModel, EmailStr, Field
from typing import List, Dict, Any, Optional
from datetime import datetime

# --- Authentication Schemas ---

class UserRegister(BaseModel):
    username: str = Field(..., min_length=3, max_length=50)
    email: EmailStr
    password: str = Field(..., min_length=6)

class UserLogin(BaseModel):
    username: str # Can accept username or email
    password: str

class ForgotPasswordRequest(BaseModel):
    email: EmailStr

class ProfileUpdate(BaseModel):
    email: Optional[EmailStr] = None
    password: Optional[str] = None
    dark_mode: Optional[bool] = None

class UserResponse(BaseModel):
    id: int
    username: str
    email: EmailStr
    dark_mode: bool
    streak_count: int
    last_active_date: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

class TokenResponse(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse


# --- PDF Assistant Schemas ---

class PDFNoteResponse(BaseModel):
    id: int
    user_id: int
    file_name: str
    summary: Optional[str] = None
    key_points: Optional[List[str]] = None
    definitions: Optional[List[Dict[str, str]]] = None
    faqs: Optional[List[Dict[str, str]]] = None
    uploaded_at: datetime

    class Config:
        from_attributes = True


# --- Study Notes Schemas ---

class NoteCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=100)
    content: str

class NoteUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=100)
    content: Optional[str] = None

class NoteResponse(BaseModel):
    id: int
    user_id: int
    title: str
    content: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# --- Flashcards Schemas ---

class FlashcardCreate(BaseModel):
    front: str
    back: str
    pdf_id: Optional[int] = None

class FlashcardUpdate(BaseModel):
    learned: bool

class FlashcardResponse(BaseModel):
    id: int
    user_id: int
    pdf_id: Optional[int]
    front: str
    back: str
    learned: bool
    created_at: datetime

    class Config:
        from_attributes = True

class FlashcardGenerateRequest(BaseModel):
    pdf_id: int
    count: Optional[int] = 5


# --- Quiz Schemas ---

class QuizQuestion(BaseModel):
    question: str
    options: List[str]
    correct_answer: str
    explanation: str

class QuizGenerateRequest(BaseModel):
    pdf_id: int
    count: Optional[int] = 5

class QuizSaveRequest(BaseModel):
    pdf_id: Optional[int] = None
    score: int
    total_questions: int
    questions_data: List[Dict[str, Any]] # Question text + user answer + correct answer + details

class QuizResponse(BaseModel):
    id: int
    user_id: int
    pdf_id: Optional[int]
    score: int
    total_questions: int
    questions_data: List[Dict[str, Any]]
    taken_at: datetime

    class Config:
        from_attributes = True


# --- Study Planner Schemas ---

class PlanCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = ""
    target_date: str = Field(..., pattern=r"^\d{4}-\d{2}-\d{2}$") # YYYY-MM-DD
    plan_type: str = "daily" # daily, weekly

class PlanUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    target_date: Optional[str] = None
    plan_type: Optional[str] = None
    is_completed: Optional[bool] = None

class PlanResponse(BaseModel):
    id: int
    user_id: int
    title: str
    description: Optional[str]
    target_date: str
    plan_type: str
    is_completed: bool
    created_at: datetime

    class Config:
        from_attributes = True


# --- Analytics Schemas ---

class DashboardStatsResponse(BaseModel):
    total_pdfs: int
    total_notes: int
    total_flashcards: int
    learned_flashcards: int
    avg_quiz_score: float
    streak_count: int
    tasks_completed: int
    total_tasks: int
