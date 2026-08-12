import os
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from pypdf import PdfReader
from app.database import get_db
from app import models, schemas, ai
from app.auth import get_current_user

router = APIRouter(prefix="/api/quizzes", tags=["AI Quiz Generator"])

@router.post("/generate", response_model=List[schemas.QuizQuestion])
def generate_quiz(
    payload: schemas.QuizGenerateRequest, 
    current_user: models.User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    # Fetch PDF note record
    pdf = db.query(models.PDFNote).filter(
        models.PDFNote.id == payload.pdf_id,
        models.PDFNote.user_id == current_user.id
    ).first()
    
    if not pdf:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="PDF document not found"
        )
        
    # Read text from file path
    extracted_text = ""
    if os.path.exists(pdf.file_path):
        try:
            reader = PdfReader(pdf.file_path)
            for page in reader.pages:
                page_text = page.extract_text()
                if page_text:
                    extracted_text += page_text + "\n"
        except Exception as e:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Failed to read source PDF file: {e}"
            )
            
    if not extracted_text.strip():
        extracted_text = f"Study Notes for {pdf.file_name}"
        
    # Call Gemini to generate quiz questions
    try:
        count = payload.count if payload.count else 5
        questions = ai.generate_quiz_questions(extracted_text, count)
        return questions
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"AI Quiz Generation failed: {e}"
        )


@router.post("/save", response_model=schemas.QuizResponse)
def save_quiz_result(
    payload: schemas.QuizSaveRequest, 
    current_user: models.User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    # If PDF ID is provided, verify it belongs to user
    if payload.pdf_id:
        pdf = db.query(models.PDFNote).filter(
            models.PDFNote.id == payload.pdf_id,
            models.PDFNote.user_id == current_user.id
        ).first()
        if not pdf:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Referenced PDF document not found"
            )
            
    # Save quiz history
    quiz_attempt = models.QuizHistory(
        user_id=current_user.id,
        pdf_id=payload.pdf_id,
        score=payload.score,
        total_questions=payload.total_questions,
        questions_data=payload.questions_data
    )
    
    db.add(quiz_attempt)
    db.commit()
    db.refresh(quiz_attempt)
    
    return quiz_attempt


@router.get("/history", response_model=List[schemas.QuizResponse])
def get_quiz_history(
    current_user: models.User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    return db.query(models.QuizHistory).filter(
        models.QuizHistory.user_id == current_user.id
    ).order_by(models.QuizHistory.taken_at.desc()).all()
