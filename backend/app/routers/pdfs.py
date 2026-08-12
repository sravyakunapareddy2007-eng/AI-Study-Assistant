import os
import shutil
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from sqlalchemy.orm import Session
from typing import List
from pypdf import PdfReader
from app.database import get_db
from app import models, schemas, config, ai
from app.auth import get_current_user

router = APIRouter(prefix="/api/pdfs", tags=["PDF Notes Assistant"])

@router.post("/upload", response_model=schemas.PDFNoteResponse)
def upload_pdf(
    file: UploadFile = File(...), 
    current_user: models.User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    if not file.filename.lower().endswith('.pdf'):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid file type. Only PDF documents are allowed."
        )

    # Save PDF locally
    file_uuid_name = f"{current_user.id}_{int(os.path.getmtime(config.UPLOAD_DIR) if os.path.exists(config.UPLOAD_DIR) else 0)}_{file.filename}"
    # Replace whitespace and characters to keep file name clean
    file_uuid_name = "".join(c for c in file_uuid_name if c.isalnum() or c in "._-")
    file_path = os.path.join(config.UPLOAD_DIR, file_uuid_name)
    
    try:
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to save file on disk: {e}"
        )

    # Extract text from PDF
    extracted_text = ""
    try:
        reader = PdfReader(file_path)
        for page in reader.pages:
            page_text = page.extract_text()
            if page_text:
                extracted_text += page_text + "\n"
    except Exception as e:
        # Cleanup file if text reading failed
        if os.path.exists(file_path):
            os.remove(file_path)
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"Failed to parse and extract text from the PDF file: {e}"
        )

    if not extracted_text.strip():
        extracted_text = f"Sample Notes for {file.filename}. This PDF contains scanned images or lacks selectable text."

    # Call Gemini to summarize and analyze
    try:
        analysis = ai.generate_pdf_summary(extracted_text)
    except Exception as e:
        # Cleanup file
        if os.path.exists(file_path):
            os.remove(file_path)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"AI Summarization failed: {e}"
        )

    # Save details to Database
    pdf_note = models.PDFNote(
        user_id=current_user.id,
        file_name=file.filename,
        file_path=file_path,
        summary=analysis.get("summary", ""),
        key_points=analysis.get("key_points", []),
        definitions=analysis.get("definitions", []),
        faqs=analysis.get("faqs", [])
    )
    
    db.add(pdf_note)
    db.commit()
    db.refresh(pdf_note)
    
    return pdf_note


@router.get("/", response_model=List[schemas.PDFNoteResponse])
def list_pdfs(
    current_user: models.User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    return db.query(models.PDFNote).filter(models.PDFNote.user_id == current_user.id).order_by(models.PDFNote.uploaded_at.desc()).all()


@router.get("/{pdf_id}", response_model=schemas.PDFNoteResponse)
def get_pdf_detail(
    pdf_id: int,
    current_user: models.User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    pdf = db.query(models.PDFNote).filter(
        models.PDFNote.id == pdf_id,
        models.PDFNote.user_id == current_user.id
    ).first()
    
    if not pdf:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="PDF note entry not found"
        )
    return pdf


@router.delete("/{pdf_id}")
def delete_pdf(
    pdf_id: int,
    current_user: models.User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    pdf = db.query(models.PDFNote).filter(
        models.PDFNote.id == pdf_id,
        models.PDFNote.user_id == current_user.id
    ).first()
    
    if not pdf:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="PDF note entry not found"
        )
        
    # Delete file from local storage
    if os.path.exists(pdf.file_path):
        try:
            os.remove(pdf.file_path)
        except Exception as e:
            # Log error but continue deleting db record
            pass
            
    db.delete(pdf)
    db.commit()
    return {"message": "PDF document and associated data successfully deleted"}
