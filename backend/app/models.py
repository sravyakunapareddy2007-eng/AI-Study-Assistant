from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, Text, JSON, Float
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, index=True, nullable=False)
    email = Column(String(100), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    dark_mode = Column(Boolean, default=True)
    streak_count = Column(Integer, default=0)
    last_active_date = Column(String(20), nullable=True) # YYYY-MM-DD
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    pdfs = relationship("PDFNote", back_populates="user", cascade="all, delete-orphan")
    notes = relationship("StudyNote", back_populates="user", cascade="all, delete-orphan")
    flashcards = relationship("Flashcard", back_populates="user", cascade="all, delete-orphan")
    quizzes = relationship("QuizHistory", back_populates="user", cascade="all, delete-orphan")
    plans = relationship("StudyPlan", back_populates="user", cascade="all, delete-orphan")


class PDFNote(Base):
    __tablename__ = "pdf_notes"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    file_name = Column(String(255), nullable=False)
    file_path = Column(String(512), nullable=False)
    summary = Column(Text, nullable=True)
    key_points = Column(JSON, nullable=True) # List of strings
    definitions = Column(JSON, nullable=True) # List of dicts: {"term": "...", "definition": "..."}
    faqs = Column(JSON, nullable=True) # List of dicts: {"question": "...", "answer": "..."}
    uploaded_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    user = relationship("User", back_populates="pdfs")
    flashcards = relationship("Flashcard", back_populates="pdf", cascade="all, delete-orphan")
    quizzes = relationship("QuizHistory", back_populates="pdf", cascade="all, delete-orphan")


class StudyNote(Base):
    __tablename__ = "study_notes"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    title = Column(String(100), nullable=False)
    content = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    user = relationship("User", back_populates="notes")


class Flashcard(Base):
    __tablename__ = "flashcards"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    pdf_id = Column(Integer, ForeignKey("pdf_notes.id", ondelete="SET NULL"), nullable=True)
    front = Column(Text, nullable=False)
    back = Column(Text, nullable=False)
    learned = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    user = relationship("User", back_populates="flashcards")
    pdf = relationship("PDFNote", back_populates="flashcards")


class QuizHistory(Base):
    __tablename__ = "quiz_histories"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    pdf_id = Column(Integer, ForeignKey("pdf_notes.id", ondelete="SET NULL"), nullable=True)
    score = Column(Integer, nullable=False) # e.g. 80 out of 100 or number of correct answers
    total_questions = Column(Integer, nullable=False)
    questions_data = Column(JSON, nullable=False) # Store the questions, options, user answers, correct answers and explanation
    taken_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    user = relationship("User", back_populates="quizzes")
    pdf = relationship("PDFNote", back_populates="quizzes")


class StudyPlan(Base):
    __tablename__ = "study_plans"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=True)
    target_date = Column(String(20), nullable=False) # YYYY-MM-DD
    plan_type = Column(String(20), default="daily") # daily, weekly
    is_completed = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    user = relationship("User", back_populates="plans")
