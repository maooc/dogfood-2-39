from fastapi import APIRouter, Depends, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List, Optional
from app.db.database import get_db
from app.core.deps import get_current_active_user
from app.models.user import User
from app.schemas.comment import CommentCreate, CommentUpdate, CommentResponse
from app.services.comment_service import CommentService

router = APIRouter(prefix="/comments", tags=["评论"])


@router.get("/post/{post_id}", response_model=List[CommentResponse])
async def list_post_comments(
    post_id: int,
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=200),
    db: AsyncSession = Depends(get_db)
):
    """获取文章评论列表"""
    comments = await CommentService.get_comments_by_post(db, post_id, skip, limit)
    return comments


@router.get("", response_model=List[CommentResponse])
async def list_all_comments(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=200),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """获取所有评论（需要登录）"""
    comments = await CommentService.get_all_comments(db, skip, limit)
    return comments


@router.post("", response_model=CommentResponse, status_code=status.HTTP_201_CREATED)
async def create_comment(
    comment_data: CommentCreate,
    db: AsyncSession = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_active_user)
):
    """发表评论（可选登录）"""
    author_id = current_user.id if current_user else None
    comment = await CommentService.create_comment(db, comment_data, author_id)
    return comment


@router.put("/{comment_id}", response_model=CommentResponse)
async def update_comment(
    comment_id: int,
    comment_data: CommentUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """更新评论（需要登录，仅作者可修改）"""
    comment = await CommentService.update_comment(db, comment_id, comment_data, current_user.id)
    return comment


@router.delete("/{comment_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_comment(
    comment_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """删除评论（需要登录，作者或管理员可删除）"""
    await CommentService.delete_comment(
        db, comment_id,
        current_user_id=current_user.id,
        is_admin=current_user.is_admin
    )
