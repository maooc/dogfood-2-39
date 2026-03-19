from datetime import datetime
from typing import Optional, List, Tuple
from sqlalchemy.orm import Session
from sqlalchemy import or_
from app.models.models import Article, Tag
from app.schemas.schemas import ArticleCreate, ArticleUpdate
from app.services.tag_service import TagService


class ArticleService:
    @staticmethod
    def get_all(db: Session, skip: int = 0, limit: int = 10) -> Tuple[List[Article], int]:
        query = db.query(Article)
        total = query.count()
        items = query.order_by(Article.created_at.desc()).offset(skip).limit(limit).all()
        return items, total

    @staticmethod
    def get_published(db: Session, skip: int = 0, limit: int = 10,
                      search: Optional[str] = None,
                      category_id: Optional[int] = None,
                      tag_id: Optional[int] = None) -> Tuple[List[Article], int]:
        query = db.query(Article).filter(Article.is_published == True)
        
        if search:
            query = query.filter(
                or_(
                    Article.title.contains(search),
                    Article.content.contains(search)
                )
            )
        
        if category_id:
            query = query.filter(Article.category_id == category_id)
        
        if tag_id:
            query = query.filter(Article.tags.any(Tag.id == tag_id))
        
        total = query.count()
        items = query.order_by(Article.published_at.desc()).offset(skip).limit(limit).all()
        return items, total

    @staticmethod
    def get_by_id(db: Session, article_id: int) -> Optional[Article]:
        return db.query(Article).filter(Article.id == article_id).first()

    @staticmethod
    def get_by_author(db: Session, author_id: int, skip: int = 0, limit: int = 10) -> Tuple[List[Article], int]:
        query = db.query(Article).filter(Article.author_id == author_id)
        total = query.count()
        items = query.order_by(Article.created_at.desc()).offset(skip).limit(limit).all()
        return items, total

    @staticmethod
    def create(db: Session, article: ArticleCreate, author_id: int) -> Article:
        article_data = article.model_dump(exclude={'tag_ids'})
        db_article = Article(**article_data, author_id=author_id)
        
        if article.tag_ids:
            tags = TagService.get_by_ids(db, article.tag_ids)
            db_article.tags = tags
        
        db.add(db_article)
        db.commit()
        db.refresh(db_article)
        return db_article

    @staticmethod
    def update(db: Session, article_id: int, article: ArticleUpdate) -> Optional[Article]:
        db_article = ArticleService.get_by_id(db, article_id)
        if not db_article:
            return None
        
        update_data = article.model_dump(exclude_unset=True, exclude={'tag_ids'})
        for key, value in update_data.items():
            setattr(db_article, key, value)
        
        if article.tag_ids is not None:
            tags = TagService.get_by_ids(db, article.tag_ids)
            db_article.tags = tags
        
        db.commit()
        db.refresh(db_article)
        return db_article

    @staticmethod
    def delete(db: Session, article_id: int) -> bool:
        db_article = ArticleService.get_by_id(db, article_id)
        if not db_article:
            return False
        db.delete(db_article)
        db.commit()
        return True

    @staticmethod
    def publish(db: Session, article_id: int) -> Optional[Article]:
        db_article = ArticleService.get_by_id(db, article_id)
        if not db_article:
            return None
        db_article.is_published = True
        db_article.published_at = datetime.utcnow()
        db.commit()
        db.refresh(db_article)
        return db_article

    @staticmethod
    def unpublish(db: Session, article_id: int) -> Optional[Article]:
        db_article = ArticleService.get_by_id(db, article_id)
        if not db_article:
            return None
        db_article.is_published = False
        db.commit()
        db.refresh(db_article)
        return db_article

    @staticmethod
    def increment_view_count(db: Session, article_id: int) -> Optional[Article]:
        db_article = ArticleService.get_by_id(db, article_id)
        if not db_article:
            return None
        db_article.view_count += 1
        db.commit()
        db.refresh(db_article)
        return db_article
