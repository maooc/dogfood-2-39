from typing import Optional, List, Tuple
from sqlalchemy.orm import Session
from app.models.models import Comment
from app.schemas.schemas import CommentCreate


class CommentService:
    @staticmethod
    def get_by_article(db: Session, article_id: int, skip: int = 0, limit: int = 20) -> Tuple[List[Comment], int]:
        query = db.query(Comment).filter(
            Comment.article_id == article_id,
            Comment.is_approved == True,
            Comment.parent_id == None
        )
        total = query.count()
        items = query.order_by(Comment.created_at.desc()).offset(skip).limit(limit).all()
        return items, total

    @staticmethod
    def get_all(db: Session, skip: int = 0, limit: int = 20) -> Tuple[List[Comment], int]:
        query = db.query(Comment)
        total = query.count()
        items = query.order_by(Comment.created_at.desc()).offset(skip).limit(limit).all()
        return items, total

    @staticmethod
    def get_by_id(db: Session, comment_id: int) -> Optional[Comment]:
        return db.query(Comment).filter(Comment.id == comment_id).first()

    @staticmethod
    def create(db: Session, comment: CommentCreate, user_id: int, article_id: int) -> Comment:
        db_comment = Comment(
            content=comment.content,
            user_id=user_id,
            article_id=article_id,
            parent_id=comment.parent_id
        )
        db.add(db_comment)
        db.commit()
        db.refresh(db_comment)
        return db_comment

    @staticmethod
    def delete(db: Session, comment_id: int) -> bool:
        db_comment = CommentService.get_by_id(db, comment_id)
        if not db_comment:
            return False
        db.delete(db_comment)
        db.commit()
        return True

    @staticmethod
    def approve(db: Session, comment_id: int) -> Optional[Comment]:
        db_comment = CommentService.get_by_id(db, comment_id)
        if not db_comment:
            return None
        db_comment.is_approved = True
        db.commit()
        db.refresh(db_comment)
        return db_comment
