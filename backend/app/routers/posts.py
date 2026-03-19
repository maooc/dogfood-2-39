from fastapi import APIRouter, Depends, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List, Optional
from app.db.database import get_db
from app.core.deps import get_current_active_user
from app.models.user import User
from app.schemas.post import PostCreate, PostUpdate, PostResponse, PostListResponse
from app.services.post_service import PostService

router = APIRouter(prefix="/posts", tags=["文章"])


@router.get("", response_model=dict)
async def list_posts(
    skip: int = Query(0, ge=0),
    limit: int = Query(10, ge=1, le=100),
    category_id: Optional[int] = None,
    tag_id: Optional[int] = None,
    search: Optional[str] = None,
    db: AsyncSession = Depends(get_db)
):
    """获取文章列表（仅已发布）"""
    result = await PostService.get_posts(
        db, skip=skip, limit=limit,
        category_id=category_id, tag_id=tag_id, search=search,
        published_only=True
    )
    return result


@router.get("/all", response_model=dict)
async def list_all_posts(
    skip: int = Query(0, ge=0),
    limit: int = Query(10, ge=1, le=100),
    category_id: Optional[int] = None,
    tag_id: Optional[int] = None,
    search: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """获取所有文章（包括未发布，需要登录）"""
    result = await PostService.get_posts(
        db, skip=skip, limit=limit,
        category_id=category_id, tag_id=tag_id, search=search,
        published_only=False
    )
    return result


@router.get("/slug/{slug}", response_model=PostResponse)
async def get_post_by_slug(slug: str, db: AsyncSession = Depends(get_db)):
    """通过slug获取文章详情"""
    post = await PostService.get_published_post_by_slug(db, slug)
    # 增加浏览量
    await PostService.increment_view_count(db, post)
    return post


@router.get("/{post_id}", response_model=PostResponse)
async def get_post(post_id: int, db: AsyncSession = Depends(get_db)):
    """获取文章详情"""
    post = await PostService.get_post_by_id(db, post_id)
    return post


@router.post("", response_model=PostResponse, status_code=status.HTTP_201_CREATED)
async def create_post(
    post_data: PostCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """创建文章（需要登录）"""
    post = await PostService.create_post(db, post_data, current_user.id)
    return post


@router.put("/{post_id}", response_model=PostResponse)
async def update_post(
    post_id: int,
    post_data: PostUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """更新文章（需要登录）"""
    post = await PostService.update_post(db, post_id, post_data)
    return post


@router.delete("/{post_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_post(
    post_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """删除文章（需要登录）"""
    await PostService.delete_post(db, post_id)
