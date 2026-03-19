from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from app.db.database import get_db
from app.models import User, Note, NoteTag, Tag
from app.schemas import NoteCreate, NoteUpdate, NoteResponse, NoteListResponse
from app.core.deps import get_current_active_user

router = APIRouter(prefix="/notes", tags=["notes"])

def get_note_tags(note_id: int, db: Session):
    tags = db.query(Tag).join(NoteTag).filter(NoteTag.note_id == note_id).all()
    return tags

def check_is_favorited(note_id: int, user_id: int, db: Session):
    from app.models import Favorite
    favorite = db.query(Favorite).filter(
        Favorite.user_id == user_id,
        Favorite.note_id == note_id
    ).first()
    return favorite is not None

@router.post("/", response_model=NoteResponse)
def create_note(
    note_in: NoteCreate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db),
):
    db_note = Note(
        title=note_in.title,
        content=note_in.content,
        is_public=note_in.is_public,
        category_id=note_in.category_id,
        author_id=current_user.id,
    )
    db.add(db_note)
    db.commit()
    db.refresh(db_note)

    if note_in.tag_ids:
        for tag_id in note_in.tag_ids:
            tag = db.query(Tag).filter(Tag.id == tag_id, Tag.user_id == current_user.id).first()
            if tag:
                note_tag = NoteTag(note_id=db_note.id, tag_id=tag_id)
                db.add(note_tag)
        db.commit()

    db_note.tags = get_note_tags(db_note.id, db)
    db_note.is_favorited = False
    return db_note

@router.get("/", response_model=List[NoteListResponse])
def read_notes(
    skip: int = 0,
    limit: int = 100,
    keyword: Optional[str] = None,
    category_id: Optional[int] = None,
    tag_id: Optional[int] = None,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db),
):
    query = db.query(Note).filter(Note.author_id == current_user.id)
    
    if keyword:
        query = query.filter(
            (Note.title.contains(keyword)) | (Note.content.contains(keyword))
        )
    
    if category_id:
        query = query.filter(Note.category_id == category_id)
    
    if tag_id:
        query = query.join(NoteTag).filter(NoteTag.tag_id == tag_id)
    
    notes = query.order_by(Note.updated_at.desc()).offset(skip).limit(limit).all()
    
    for note in notes:
        note.tags = get_note_tags(note.id, db)
        note.content_summary = note.content[:100] + "..." if len(note.content) > 100 else note.content
        note.is_favorited = check_is_favorited(note.id, current_user.id, db)
    
    return notes

@router.get("/{note_id}", response_model=NoteResponse)
def read_note(
    note_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db),
):
    note = db.query(Note).filter(Note.id == note_id).first()
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    if note.author_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    note.tags = get_note_tags(note.id, db)
    note.is_favorited = check_is_favorited(note.id, current_user.id, db)
    return note

@router.put("/{note_id}", response_model=NoteResponse)
def update_note(
    note_id: int,
    note_in: NoteUpdate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db),
):
    note = db.query(Note).filter(Note.id == note_id).first()
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    if note.author_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    update_data = note_in.dict(exclude_unset=True)
    
    if "tag_ids" in update_data:
        tag_ids = update_data.pop("tag_ids")
        db.query(NoteTag).filter(NoteTag.note_id == note_id).delete()
        if tag_ids:
            for tag_id in tag_ids:
                tag = db.query(Tag).filter(Tag.id == tag_id, Tag.user_id == current_user.id).first()
                if tag:
                    note_tag = NoteTag(note_id=note_id, tag_id=tag_id)
                    db.add(note_tag)
    
    for field, value in update_data.items():
        setattr(note, field, value)
    
    db.commit()
    db.refresh(note)
    note.tags = get_note_tags(note.id, db)
    note.is_favorited = check_is_favorited(note.id, current_user.id, db)
    return note

@router.delete("/{note_id}")
def delete_note(
    note_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db),
):
    note = db.query(Note).filter(Note.id == note_id).first()
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    if note.author_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    db.query(NoteTag).filter(NoteTag.note_id == note_id).delete()
    db.delete(note)
    db.commit()
    return {"detail": "Note deleted successfully"}
