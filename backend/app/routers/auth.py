from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from app.database import get_db
from app import models, schemas, auth
from app.auth import get_current_user

router = APIRouter(prefix="/api/auth", tags=["Authentication"])

def update_user_streak(user: models.User, db: Session):
    """Updates the user's study streak based on daily activity."""
    today_str = datetime.utcnow().strftime("%Y-%m-%d")
    
    if not user.last_active_date:
        user.streak_count = 1
        user.last_active_date = today_str
    else:
        try:
            last_date = datetime.strptime(user.last_active_date, "%Y-%m-%d")
            today_date = datetime.strptime(today_str, "%Y-%m-%d")
            delta = (today_date - last_date).days
            
            if delta == 1:
                # Active on consecutive day, increment streak
                user.streak_count += 1
                user.last_active_date = today_str
            elif delta > 1:
                # Missed a day, reset streak to 1
                user.streak_count = 1
                user.last_active_date = today_str
            # If delta == 0, already active today, do nothing
        except ValueError:
            # Fallback on parse error
            user.streak_count = 1
            user.last_active_date = today_str
            
    db.commit()
    db.refresh(user)


@router.post("/register", response_model=schemas.TokenResponse)
def register(payload: schemas.UserRegister, db: Session = Depends(get_db)):
    # Check if username exists
    existing_user = db.query(models.User).filter(models.User.username == payload.username).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username is already taken"
        )
        
    # Check if email exists
    existing_email = db.query(models.User).filter(models.User.email == payload.email).first()
    if existing_email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email is already registered"
        )
        
    # Hash password and create user
    hashed_pwd = auth.get_password_hash(payload.password)
    new_user = models.User(
        username=payload.username,
        email=payload.email,
        hashed_password=hashed_pwd,
        dark_mode=True,
        streak_count=1,
        last_active_date=datetime.utcnow().strftime("%Y-%m-%d")
    )
    
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    # Generate token
    token = auth.create_access_token(data={"sub": str(new_user.id)})
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": new_user
    }


@router.post("/login", response_model=schemas.TokenResponse)
def login(payload: schemas.UserLogin, db: Session = Depends(get_db)):
    # Find user by username OR email
    user = db.query(models.User).filter(
        (models.User.username == payload.username) | 
        (models.User.email == payload.username)
    ).first()
    
    if not user or not auth.verify_password(payload.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username/email or password"
        )
        
    # Update streak
    update_user_streak(user, db)
    
    # Generate token
    token = auth.create_access_token(data={"sub": str(user.id)})
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": user
    }


@router.post("/forgot-password")
def forgot_password(payload: schemas.ForgotPasswordRequest, db: Session = Depends(get_db)):
    # Verify user exists
    user = db.query(models.User).filter(models.User.email == payload.email).first()
    if not user:
        # Avoid user enumeration attacks, but for study app let's return error or standard msg
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No account associated with this email address"
        )
    
    # In production, send email reset link. For this application, we return mock success.
    return {
        "message": f"A password reset link has been successfully dispatched to {payload.email}. (Demo mock: password reset is approved!)"
    }


@router.get("/profile", response_model=schemas.UserResponse)
def get_profile(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    # Update streak when fetching profile (subsequent day activity)
    update_user_streak(current_user, db)
    return current_user


@router.put("/profile", response_model=schemas.UserResponse)
def update_profile(
    payload: schemas.ProfileUpdate, 
    current_user: models.User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    if payload.email is not None and payload.email != current_user.email:
        # Check if email is already taken
        exists = db.query(models.User).filter(models.User.email == payload.email).first()
        if exists:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email is already in use by another user"
            )
        current_user.email = payload.email
        
    if payload.password is not None and payload.password != "":
        current_user.hashed_password = auth.get_password_hash(payload.password)
        
    if payload.dark_mode is not None:
        current_user.dark_mode = payload.dark_mode
        
    db.commit()
    db.refresh(current_user)
    return current_user
