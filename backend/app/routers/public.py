from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from app.db.database import get_db
from app.models import User, Note, NoteTag, Tag, Favorite
from app.schemas import NoteListResponse, NoteResponse
from app.core.deps import get_current_user_optional

router = APIRouter(prefix="/public", tags=["public"])

def get_note_tags(note_id: int, db: Session):
    tags = db.query(Tag).join(NoteTag).filter(NoteTag.note_id == note_id).all()
    return tags

def check_is_favorited(note_id: int, user_id: int, db: Session):
    favorite = db.query(Favorite).filter(
        Favorite.user_id == user_id,
        Favorite.note_id == note_id
    ).first()
    return favorite is not None

@router.get("/notes", response_model=List[NoteListResponse])
def read_public_notes(
    skip: int = 0,
    limit: int = 100,
    keyword: Optional[str] = None,
    tag_id: Optional[int] = None,
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: Session = Depends(get_db),
):
    query = db.query(Note).filter(Note.is_public == True)
    
    if keyword:
        query = query.filter(
            (Note.title.contains(keyword)) | (Note.content.contains(keyword))
        )
    
    if tag_id:
        query = query.join(NoteTag).filter(NoteTag.tag_id == tag_id)
    
    notes = query.order_by(Note.created_at.desc()).offset(skip).limit(limit).all()
    
    for note in notes:
        note.tags = get_note_tags(note.id, db)
        note.content_summary = note.content[:100] + "..." if len(note.content) > 100 else note.content
        if current_user:
            note.is_favorited = check_is_favorited(note.id, current_user.id, db)
        else:
            note.is_favorited = False
    
    return notes

@router.get("/notes/{note_id}", response_model=NoteResponse)
def read_public_note(
    note_id: int,
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: Session = Depends(get_db),
):
    note = db.query(Note).filter(Note.id == note_id, Note.is_public == True).first()
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    
    note.views += 1
    db.commit()
    db.refresh(note)
    
    note.tags = get_note_tags(note.id, db)
    if current_user:
        note.is_favorited = check_is_favorited(note.id, current_user.id, db)
    else:
        note.is_favorited = False
    return note
