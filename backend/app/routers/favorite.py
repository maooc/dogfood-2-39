from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.db.database import get_db
from app.models import User, Favorite, Note
from app.schemas import FavoriteCreate, FavoriteResponse
from app.core.deps import get_current_active_user

router = APIRouter(prefix="/favorites", tags=["favorites"])

@router.post("/", response_model=FavoriteResponse)
def create_favorite(
    favorite_in: FavoriteCreate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db),
):
    note = db.query(Note).filter(Note.id == favorite_in.note_id).first()
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    
    existing_favorite = db.query(Favorite).filter(
        Favorite.user_id == current_user.id,
        Favorite.note_id == favorite_in.note_id
    ).first()
    if existing_favorite:
        raise HTTPException(status_code=400, detail="Already favorited")
    
    db_favorite = Favorite(
        user_id=current_user.id,
        note_id=favorite_in.note_id,
    )
    db.add(db_favorite)
    db.commit()
    db.refresh(db_favorite)
    return db_favorite

@router.get("/", response_model=List[FavoriteResponse])
def read_favorites(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db),
):
    favorites = db.query(Favorite).filter(Favorite.user_id == current_user.id).all()
    return favorites

@router.delete("/{note_id}")
def delete_favorite(
    note_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db),
):
    favorite = db.query(Favorite).filter(
        Favorite.user_id == current_user.id,
        Favorite.note_id == note_id
    ).first()
    if not favorite:
        raise HTTPException(status_code=404, detail="Favorite not found")
    
    db.delete(favorite)
    db.commit()
    return {"detail": "Favorite deleted successfully"}
