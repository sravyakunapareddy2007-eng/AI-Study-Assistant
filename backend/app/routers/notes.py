from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from app.database import get_db
from app import models, schemas
from app.auth import get_current_user

router = APIRouter(prefix="/api/notes", tags=["Notes Management"])

@router.post("/", response_model=schemas.NoteResponse)
def create_note(
    payload: schemas.NoteCreate, 
    current_user: models.User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    note = models.StudyNote(
        user_id=current_user.id,
        title=payload.title,
        content=payload.content
    )
    db.add(note)
    db.commit()
    db.refresh(note)
    return note


@router.get("/", response_model=List[schemas.NoteResponse])
def get_notes(
    search: Optional[str] = Query(None, description="Search term in title or content"),
    current_user: models.User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    query = db.query(models.StudyNote).filter(models.StudyNote.user_id == current_user.id)
    if search:
        query = query.filter(
            models.StudyNote.title.contains(search) | 
            models.StudyNote.content.contains(search)
        )
    return query.order_by(models.StudyNote.updated_at.desc()).all()


@router.get("/{note_id}", response_model=schemas.NoteResponse)
def get_note_detail(
    note_id: int, 
    current_user: models.User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    note = db.query(models.StudyNote).filter(
        models.StudyNote.id == note_id,
        models.StudyNote.user_id == current_user.id
    ).first()
    
    if not note:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Study note not found"
        )
    return note


@router.put("/{note_id}", response_model=schemas.NoteResponse)
def update_note(
    note_id: int,
    payload: schemas.NoteUpdate, 
    current_user: models.User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    note = db.query(models.StudyNote).filter(
        models.StudyNote.id == note_id,
        models.StudyNote.user_id == current_user.id
    ).first()
    
    if not note:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Study note not found"
        )
        
    if payload.title is not None:
        note.title = payload.title
    if payload.content is not None:
        note.content = payload.content
        
    db.commit()
    db.refresh(note)
    return note


@router.delete("/{note_id}")
def delete_note(
    note_id: int, 
    current_user: models.User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    note = db.query(models.StudyNote).filter(
        models.StudyNote.id == note_id,
        models.StudyNote.user_id == current_user.id
    ).first()
    
    if not note:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Study note not found"
        )
        
    db.delete(note)
    db.commit()
    return {"message": "Study note successfully deleted"}
