import os
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from pypdf import PdfReader
from app.database import get_db
from app import models, schemas, ai
from app.auth import get_current_user

router = APIRouter(prefix="/api/flashcards", tags=["AI Flashcard Generator"])

@router.post("/generate", response_model=List[schemas.FlashcardResponse])
def generate_flashcards(
    payload: schemas.FlashcardGenerateRequest, 
    current_user: models.User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    pdf = db.query(models.PDFNote).filter(
        models.PDFNote.id == payload.pdf_id,
        models.PDFNote.user_id == current_user.id
    ).first()
    
    if not pdf:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="PDF document not found"
        )
        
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
        
    try:
        count = payload.count if payload.count else 5
        generated_cards = ai.generate_flashcards(extracted_text, count)
        
        saved_cards = []
        for card_data in generated_cards:
            card = models.Flashcard(
                user_id=current_user.id,
                pdf_id=pdf.id,
                front=card_data.get("front", ""),
                back=card_data.get("back", ""),
                learned=False
            )
            db.add(card)
            saved_cards.append(card)
            
        db.commit()
        # Refresh all items
        for c in saved_cards:
            db.refresh(c)
            
        return saved_cards
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"AI Flashcard Generation failed: {e}"
        )


@router.post("/", response_model=schemas.FlashcardResponse)
def create_manual_card(
    payload: schemas.FlashcardCreate, 
    current_user: models.User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    # Verify PDF ID if supplied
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
            
    card = models.Flashcard(
        user_id=current_user.id,
        pdf_id=payload.pdf_id,
        front=payload.front,
        back=payload.back,
        learned=False
    )
    
    db.add(card)
    db.commit()
    db.refresh(card)
    return card


@router.get("/", response_model=List[schemas.FlashcardResponse])
def get_flashcards(
    pdf_id: Optional[int] = Query(None, description="Filter by PDF source"),
    learned: Optional[bool] = Query(None, description="Filter by learned status"),
    current_user: models.User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    query = db.query(models.Flashcard).filter(models.Flashcard.user_id == current_user.id)
    if pdf_id is not None:
        query = query.filter(models.Flashcard.pdf_id == pdf_id)
    if learned is not None:
        query = query.filter(models.Flashcard.learned == learned)
        
    return query.order_by(models.Flashcard.created_at.desc()).all()


@router.put("/{card_id}/learned", response_model=schemas.FlashcardResponse)
def toggle_card_learned(
    card_id: int,
    payload: schemas.FlashcardUpdate,
    current_user: models.User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    card = db.query(models.Flashcard).filter(
        models.Flashcard.id == card_id,
        models.Flashcard.user_id == current_user.id
    ).first()
    
    if not card:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Flashcard not found"
        )
        
    card.learned = payload.learned
    db.commit()
    db.refresh(card)
    return card


@router.delete("/{card_id}")
def delete_flashcard(
    card_id: int,
    current_user: models.User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    card = db.query(models.Flashcard).filter(
        models.Flashcard.id == card_id,
        models.Flashcard.user_id == current_user.id
    ).first()
    
    if not card:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Flashcard not found"
        )
        
    db.delete(card)
    db.commit()
    return {"message": "Flashcard successfully deleted"}
