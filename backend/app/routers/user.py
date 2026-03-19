from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.models import User
from app.schemas import UserUpdate, UserResponse
from app.core.deps import get_current_active_user
from app.core.security import get_password_hash

router = APIRouter(prefix="/users", tags=["users"])

@router.get("/me", response_model=UserResponse)
def read_user_me(current_user: User = Depends(get_current_active_user)):
    return current_user

@router.put("/me", response_model=UserResponse)
def update_user_me(
    user_in: UserUpdate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db),
):
    if user_in.username:
        existing_user = db.query(User).filter(User.username == user_in.username).first()
        if existing_user and existing_user.id != current_user.id:
            raise HTTPException(status_code=400, detail="Username already taken")
        current_user.username = user_in.username
    
    if user_in.email:
        existing_user = db.query(User).filter(User.email == user_in.email).first()
        if existing_user and existing_user.id != current_user.id:
            raise HTTPException(status_code=400, detail="Email already registered")
        current_user.email = user_in.email
    
    if user_in.password:
        current_user.hashed_password = get_password_hash(user_in.password)
    
    if user_in.avatar:
        current_user.avatar = user_in.avatar
    
    if user_in.bio:
        current_user.bio = user_in.bio
    
    db.commit()
    db.refresh(current_user)
    return current_user
