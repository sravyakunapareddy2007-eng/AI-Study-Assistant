from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime, timedelta
from typing import List, Dict, Any
from app.database import get_db
from app import models, schemas
from app.auth import get_current_user

router = APIRouter(prefix="/api/analytics", tags=["Progress & Analytics"])

@router.get("/dashboard", response_model=schemas.DashboardStatsResponse)
def get_dashboard_stats(
    current_user: models.User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    total_pdfs = db.query(models.PDFNote).filter(models.PDFNote.user_id == current_user.id).count()
    total_notes = db.query(models.StudyNote).filter(models.StudyNote.user_id == current_user.id).count()
    
    total_flashcards = db.query(models.Flashcard).filter(models.Flashcard.user_id == current_user.id).count()
    learned_flashcards = db.query(models.Flashcard).filter(
        models.Flashcard.user_id == current_user.id,
        models.Flashcard.learned == True
    ).count()
    
    # Calculate average quiz score
    quizzes = db.query(models.QuizHistory).filter(models.QuizHistory.user_id == current_user.id).all()
    avg_score = 0.0
    if quizzes:
        total_score_pct = sum((q.score / q.total_questions) * 100 for q in quizzes if q.total_questions > 0)
        avg_score = round(total_score_pct / len(quizzes), 1)
        
    # Study Plan completion
    total_tasks = db.query(models.StudyPlan).filter(models.StudyPlan.user_id == current_user.id).count()
    tasks_completed = db.query(models.StudyPlan).filter(
        models.StudyPlan.user_id == current_user.id,
        models.StudyPlan.is_completed == True
    ).count()
    
    return {
        "total_pdfs": total_pdfs,
        "total_notes": total_notes,
        "total_flashcards": total_flashcards,
        "learned_flashcards": learned_flashcards,
        "avg_quiz_score": avg_score,
        "streak_count": current_user.streak_count,
        "tasks_completed": tasks_completed,
        "total_tasks": total_tasks
    }


@router.get("/progress")
def get_progress_data(
    current_user: models.User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    # 1. Fetch recent quizzes for line chart
    quizzes = db.query(models.QuizHistory).filter(
        models.QuizHistory.user_id == current_user.id
    ).order_by(models.QuizHistory.taken_at.asc()).all()
    
    quiz_performance = []
    for idx, q in enumerate(quizzes):
        # Find PDF name if any
        pdf_name = "General Quiz"
        if q.pdf:
            pdf_name = q.pdf.file_name
            # Truncate file name if too long
            if len(pdf_name) > 20:
                pdf_name = pdf_name[:17] + "..."
                
        pct = round((q.score / q.total_questions) * 100, 1) if q.total_questions > 0 else 0
        quiz_performance.append({
            "id": q.id,
            "attempt": idx + 1,
            "topic": pdf_name,
            "score_pct": pct,
            "date": q.taken_at.strftime("%b %d")
        })
        
    # 2. Daily task completion chart for the last 7 days
    today = datetime.utcnow().date()
    activity_data = []
    for i in range(6, -1, -1):
        target_day = today - timedelta(days=i)
        target_day_str = target_day.strftime("%Y-%m-%d")
        
        # Count tasks set for this day
        total_d = db.query(models.StudyPlan).filter(
            models.StudyPlan.user_id == current_user.id,
            models.StudyPlan.target_date == target_day_str
        ).count()
        
        completed_d = db.query(models.StudyPlan).filter(
            models.StudyPlan.user_id == current_user.id,
            models.StudyPlan.target_date == target_day_str,
            models.StudyPlan.is_completed == True
        ).count()
        
        activity_data.append({
            "day": target_day.strftime("%a"),
            "date": target_day_str,
            "tasks_assigned": total_d,
            "tasks_completed": completed_d
        })
        
    # 3. Topic progress breakdown (PDF name and flashcard learned percentage)
    pdfs = db.query(models.PDFNote).filter(models.PDFNote.user_id == current_user.id).all()
    topics_breakdown = []
    
    for pdf in pdfs:
        cards_count = db.query(models.Flashcard).filter(
            models.Flashcard.user_id == current_user.id,
            models.Flashcard.pdf_id == pdf.id
        ).count()
        
        learned_count = db.query(models.Flashcard).filter(
            models.Flashcard.user_id == current_user.id,
            models.Flashcard.pdf_id == pdf.id,
            models.Flashcard.learned == True
        ).count()
        
        pct = round((learned_count / cards_count) * 100, 1) if cards_count > 0 else 0.0
        topics_breakdown.append({
            "pdf_id": pdf.id,
            "file_name": pdf.file_name,
            "total_cards": cards_count,
            "learned_cards": learned_count,
            "completion_pct": pct
        })
        
    return {
        "quiz_performance": quiz_performance,
        "weekly_activity": activity_data,
        "topics_breakdown": topics_breakdown,
        "streak_count": current_user.streak_count
    }
