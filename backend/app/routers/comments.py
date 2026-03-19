import math
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.schemas.schemas import CommentCreate, CommentResponse, PaginatedComments
from app.services.comment_service import CommentService
from app.services.article_service import ArticleService
from app.routers.auth import get_current_active_user, get_current_admin_user

router = APIRouter(prefix="/comments", tags=["评论"])


@router.get("/article/{article_id}", response_model=PaginatedComments)
def get_article_comments(
    article_id: int,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db)
):
    article = ArticleService.get_by_id(db, article_id)
    if not article:
        raise HTTPException(status_code=404, detail="文章不存在")
    skip = (page - 1) * page_size
    items, total = CommentService.get_by_article(db, article_id, skip, page_size)
    total_pages = math.ceil(total / page_size) if total > 0 else 1
    return {
        "items": items,
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": total_pages
    }


@router.get("/admin", response_model=PaginatedComments)
def get_admin_comments(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user = Depends(get_current_admin_user)
):
    skip = (page - 1) * page_size
    items, total = CommentService.get_all(db, skip, page_size)
    total_pages = math.ceil(total / page_size) if total > 0 else 1
    return {
        "items": items,
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": total_pages
    }


@router.post("/article/{article_id}", response_model=CommentResponse, status_code=status.HTTP_201_CREATED)
def create_comment(
    article_id: int,
    comment: CommentCreate,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_active_user)
):
    article = ArticleService.get_by_id(db, article_id)
    if not article:
        raise HTTPException(status_code=404, detail="文章不存在")
    if comment.parent_id:
        parent = CommentService.get_by_id(db, comment.parent_id)
        if not parent or parent.article_id != article_id:
            raise HTTPException(status_code=400, detail="父评论不存在或不属于该文章")
    return CommentService.create(db, comment, current_user.id, article_id)


@router.delete("/{comment_id}")
def delete_comment(
    comment_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_active_user)
):
    comment = CommentService.get_by_id(db, comment_id)
    if not comment:
        raise HTTPException(status_code=404, detail="评论不存在")
    if comment.user_id != current_user.id and not current_user.is_admin:
        raise HTTPException(status_code=403, detail="无权限删除此评论")
    if not CommentService.delete(db, comment_id):
        raise HTTPException(status_code=404, detail="评论不存在")
    return {"message": "删除成功"}


@router.post("/{comment_id}/approve")
def approve_comment(
    comment_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_admin_user)
):
    comment = CommentService.approve(db, comment_id)
    if not comment:
        raise HTTPException(status_code=404, detail="评论不存在")
    return {"message": "审核通过"}
