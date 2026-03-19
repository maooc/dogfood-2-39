from typing import Optional
import math
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.schemas.schemas import (
    ArticleCreate, ArticleUpdate, ArticleResponse, ArticleListResponse, PaginatedArticles
)
from app.services.article_service import ArticleService
from app.routers.auth import get_current_active_user, get_current_admin_user

router = APIRouter(prefix="/articles", tags=["文章"])


@router.get("/", response_model=PaginatedArticles)
def get_articles(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    search: Optional[str] = None,
    category_id: Optional[int] = None,
    tag_id: Optional[int] = None,
    db: Session = Depends(get_db)
):
    skip = (page - 1) * page_size
    items, total = ArticleService.get_published(db, skip, page_size, search, category_id, tag_id)
    total_pages = math.ceil(total / page_size) if total > 0 else 1
    return {
        "items": items,
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": total_pages
    }


@router.get("/admin", response_model=PaginatedArticles)
def get_admin_articles(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user = Depends(get_current_admin_user)
):
    skip = (page - 1) * page_size
    items, total = ArticleService.get_all(db, skip, page_size)
    total_pages = math.ceil(total / page_size) if total > 0 else 1
    return {
        "items": items,
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": total_pages
    }


@router.get("/{article_id}", response_model=ArticleResponse)
def get_article(article_id: int, db: Session = Depends(get_db)):
    article = ArticleService.get_by_id(db, article_id)
    if not article:
        raise HTTPException(status_code=404, detail="文章不存在")
    ArticleService.increment_view_count(db, article_id)
    return article


@router.post("/", response_model=ArticleResponse, status_code=status.HTTP_201_CREATED)
def create_article(
    article: ArticleCreate,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_active_user)
):
    return ArticleService.create(db, article, current_user.id)


@router.put("/{article_id}", response_model=ArticleResponse)
def update_article(
    article_id: int,
    article: ArticleUpdate,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_active_user)
):
    db_article = ArticleService.get_by_id(db, article_id)
    if not db_article:
        raise HTTPException(status_code=404, detail="文章不存在")
    if db_article.author_id != current_user.id and not current_user.is_admin:
        raise HTTPException(status_code=403, detail="无权限修改此文章")
    updated = ArticleService.update(db, article_id, article)
    return updated


@router.delete("/{article_id}")
def delete_article(
    article_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_active_user)
):
    db_article = ArticleService.get_by_id(db, article_id)
    if not db_article:
        raise HTTPException(status_code=404, detail="文章不存在")
    if db_article.author_id != current_user.id and not current_user.is_admin:
        raise HTTPException(status_code=403, detail="无权限删除此文章")
    if not ArticleService.delete(db, article_id):
        raise HTTPException(status_code=404, detail="文章不存在")
    return {"message": "删除成功"}


@router.post("/{article_id}/publish")
def publish_article(
    article_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_active_user)
):
    db_article = ArticleService.get_by_id(db, article_id)
    if not db_article:
        raise HTTPException(status_code=404, detail="文章不存在")
    if db_article.author_id != current_user.id and not current_user.is_admin:
        raise HTTPException(status_code=403, detail="无权限发布此文章")
    ArticleService.publish(db, article_id)
    return {"message": "发布成功"}


@router.post("/{article_id}/unpublish")
def unpublish_article(
    article_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_active_user)
):
    db_article = ArticleService.get_by_id(db, article_id)
    if not db_article:
        raise HTTPException(status_code=404, detail="文章不存在")
    if db_article.author_id != current_user.id and not current_user.is_admin:
        raise HTTPException(status_code=403, detail="无权限操作此文章")
    ArticleService.unpublish(db, article_id)
    return {"message": "取消发布成功"}
