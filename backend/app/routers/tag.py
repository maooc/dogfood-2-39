from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.db.database import get_db
from app.models import User, Tag, NoteTag
from app.schemas import TagCreate, TagUpdate, TagResponse
from app.core.deps import get_current_active_user

router = APIRouter(prefix="/tags", tags=["tags"])

@router.post("/", response_model=TagResponse)
def create_tag(
    tag_in: TagCreate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db),
):
    existing_tag = db.query(Tag).filter(
        Tag.name == tag_in.name,
        Tag.user_id == current_user.id
    ).first()
    if existing_tag:
        raise HTTPException(status_code=400, detail="Tag already exists")
    
    db_tag = Tag(
        name=tag_in.name,
        color=tag_in.color,
        user_id=current_user.id,
    )
    db.add(db_tag)
    db.commit()
    db.refresh(db_tag)
    
    note_count = db.query(NoteTag).filter(NoteTag.tag_id == db_tag.id).count()
    db_tag.note_count = note_count
    return db_tag

@router.get("/", response_model=List[TagResponse])
def read_tags(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db),
):
    tags = db.query(Tag).filter(Tag.user_id == current_user.id).all()
    for tag in tags:
        tag.note_count = db.query(NoteTag).filter(NoteTag.tag_id == tag.id).count()
    return tags

@router.put("/{tag_id}", response_model=TagResponse)
def update_tag(
    tag_id: int,
    tag_in: TagUpdate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db),
):
    tag = db.query(Tag).filter(Tag.id == tag_id).first()
    if not tag:
        raise HTTPException(status_code=404, detail="Tag not found")
    if tag.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    if tag_in.name:
        existing_tag = db.query(Tag).filter(
            Tag.name == tag_in.name,
            Tag.user_id == current_user.id,
            Tag.id != tag_id
        ).first()
        if existing_tag:
            raise HTTPException(status_code=400, detail="Tag name already exists")
    
    for field, value in tag_in.dict(exclude_unset=True).items():
        setattr(tag, field, value)
    
    db.commit()
    db.refresh(tag)
    tag.note_count = db.query(NoteTag).filter(NoteTag.tag_id == tag.id).count()
    return tag

@router.delete("/{tag_id}")
def delete_tag(
    tag_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db),
):
    tag = db.query(Tag).filter(Tag.id == tag_id).first()
    if not tag:
        raise HTTPException(status_code=404, detail="Tag not found")
    if tag.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    db.query(NoteTag).filter(NoteTag.tag_id == tag_id).delete()
    db.delete(tag)
    db.commit()
    return {"detail": "Tag deleted successfully"}
