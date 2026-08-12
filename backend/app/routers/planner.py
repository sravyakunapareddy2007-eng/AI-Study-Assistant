from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from datetime import datetime
from typing import List, Optional
from app.database import get_db
from app import models, schemas
from app.auth import get_current_user

router = APIRouter(prefix="/api/planner", tags=["Study Planner"])

@router.post("/tasks", response_model=schemas.PlanResponse)
def create_plan(
    payload: schemas.PlanCreate, 
    current_user: models.User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    plan = models.StudyPlan(
        user_id=current_user.id,
        title=payload.title,
        description=payload.description,
        target_date=payload.target_date,
        plan_type=payload.plan_type,
        is_completed=False
    )
    db.add(plan)
    db.commit()
    db.refresh(plan)
    return plan


@router.get("/tasks", response_model=List[schemas.PlanResponse])
def get_plans(
    plan_type: Optional[str] = Query(None, description="Filter by daily/weekly"),
    target_date: Optional[str] = Query(None, description="Filter by date YYYY-MM-DD"),
    current_user: models.User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    query = db.query(models.StudyPlan).filter(models.StudyPlan.user_id == current_user.id)
    if plan_type:
        query = query.filter(models.StudyPlan.plan_type == plan_type)
    if target_date:
        query = query.filter(models.StudyPlan.target_date == target_date)
        
    return query.order_by(models.StudyPlan.target_date.asc(), models.StudyPlan.created_at.asc()).all()


@router.put("/tasks/{plan_id}", response_model=schemas.PlanResponse)
def update_plan(
    plan_id: int,
    payload: schemas.PlanUpdate, 
    current_user: models.User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    plan = db.query(models.StudyPlan).filter(
        models.StudyPlan.id == plan_id,
        models.StudyPlan.user_id == current_user.id
    ).first()
    
    if not plan:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Study plan task not found"
        )
        
    if payload.title is not None:
        plan.title = payload.title
    if payload.description is not None:
        plan.description = payload.description
    if payload.target_date is not None:
        plan.target_date = payload.target_date
    if payload.plan_type is not None:
        plan.plan_type = payload.plan_type
    if payload.is_completed is not None:
        plan.is_completed = payload.is_completed
        
    db.commit()
    db.refresh(plan)
    return plan


@router.delete("/tasks/{plan_id}")
def delete_plan(
    plan_id: int, 
    current_user: models.User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    plan = db.query(models.StudyPlan).filter(
        models.StudyPlan.id == plan_id,
        models.StudyPlan.user_id == current_user.id
    ).first()
    
    if not plan:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Study plan task not found"
        )
        
    db.delete(plan)
    db.commit()
    return {"message": "Task successfully deleted"}


@router.get("/countdown")
def get_exam_countdown(
    current_user: models.User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    """Calculates days remaining to the nearest upcoming task with 'exam' or 'test' in the title."""
    today_str = datetime.utcnow().strftime("%Y-%m-%d")
    today = datetime.strptime(today_str, "%Y-%m-%d")
    
    # Query all active (not completed) study plans that are in the future or today
    upcoming_plans = db.query(models.StudyPlan).filter(
        models.StudyPlan.user_id == current_user.id,
        models.StudyPlan.is_completed == False,
        models.StudyPlan.target_date >= today_str
    ).all()
    
    exam_tasks = []
    for plan in upcoming_plans:
        title_lower = plan.title.lower()
        if "exam" in title_lower or "test" in title_lower or "quiz" in title_lower or "midterm" in title_lower or "final" in title_lower:
            try:
                target_dt = datetime.strptime(plan.target_date, "%Y-%m-%d")
                days_left = (target_dt - today).days
                exam_tasks.append({
                    "id": plan.id,
                    "title": plan.title,
                    "target_date": plan.target_date,
                    "days_remaining": max(0, days_left)
                })
            except ValueError:
                continue
                
    # Sort by closest exam
    exam_tasks.sort(key=lambda x: x["days_remaining"])
    
    if exam_tasks:
        return {
            "has_exam": True,
            "closest_exam": exam_tasks[0],
            "all_exams": exam_tasks
        }
    else:
        return {
            "has_exam": False,
            "closest_exam": None,
            "all_exams": []
        }
