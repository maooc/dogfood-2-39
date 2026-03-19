from typing import Optional, List
from sqlalchemy.orm import Session
from app.models.models import Tag
from app.schemas.schemas import TagCreate, TagUpdate


class TagService:
    @staticmethod
    def get_all(db: Session, skip: int = 0, limit: int = 100) -> List[Tag]:
        return db.query(Tag).offset(skip).limit(limit).all()

    @staticmethod
    def get_by_id(db: Session, tag_id: int) -> Optional[Tag]:
        return db.query(Tag).filter(Tag.id == tag_id).first()

    @staticmethod
    def get_by_ids(db: Session, tag_ids: List[int]) -> List[Tag]:
        return db.query(Tag).filter(Tag.id.in_(tag_ids)).all()

    @staticmethod
    def get_by_name(db: Session, name: str) -> Optional[Tag]:
        return db.query(Tag).filter(Tag.name == name).first()

    @staticmethod
    def create(db: Session, tag: TagCreate) -> Tag:
        db_tag = Tag(**tag.model_dump())
        db.add(db_tag)
        db.commit()
        db.refresh(db_tag)
        return db_tag

    @staticmethod
    def update(db: Session, tag_id: int, tag: TagUpdate) -> Optional[Tag]:
        db_tag = TagService.get_by_id(db, tag_id)
        if not db_tag:
            return None
        for key, value in tag.model_dump().items():
            setattr(db_tag, key, value)
        db.commit()
        db.refresh(db_tag)
        return db_tag

    @staticmethod
    def delete(db: Session, tag_id: int) -> bool:
        db_tag = TagService.get_by_id(db, tag_id)
        if not db_tag:
            return False
        db.delete(db_tag)
        db.commit()
        return True
