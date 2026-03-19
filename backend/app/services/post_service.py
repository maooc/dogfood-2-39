from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, desc, or_
from app.models.post import Post
from app.models.tag import Tag
from app.schemas.post import PostCreate, PostUpdate
from app.services.tag_service import TagService
from app.core.exceptions import NotFoundException
from datetime import datetime


class PostService:
    @staticmethod
    async def create_post(db: AsyncSession, post_data: PostCreate, author_id: int) -> Post:
        # 处理标签
        tags = []
        if post_data.tag_ids:
            tags = await TagService.get_or_create_tags(db, post_data.tag_ids)
        
        # 处理发布时间
        published_at = None
        if post_data.is_published:
            published_at = datetime.utcnow()
        
        db_post = Post(
            title=post_data.title,
            slug=post_data.slug,
            content=post_data.content,
            summary=post_data.summary,
            cover_image=post_data.cover_image,
            is_published=post_data.is_published,
            author_id=author_id,
            category_id=post_data.category_id,
            published_at=published_at,
            tags=tags
        )
        db.add(db_post)
        await db.commit()
        await db.refresh(db_post)
        return db_post

    @staticmethod
    async def get_post_by_id(db: AsyncSession, post_id: int) -> Post:
        result = await db.execute(
            select(Post).where(Post.id == post_id)
        )
        post = result.scalar_one_or_none()
        if not post:
            raise NotFoundException("文章不存在")
        return post

    @staticmethod
    async def get_post_by_slug(db: AsyncSession, slug: str) -> Post:
        result = await db.execute(
            select(Post).where(Post.slug == slug)
        )
        return result.scalar_one_or_none()

    @staticmethod
    async def get_published_post_by_slug(db: AsyncSession, slug: str) -> Post:
        result = await db.execute(
            select(Post).where(Post.slug == slug, Post.is_published == True)
        )
        post = result.scalar_one_or_none()
        if not post:
            raise NotFoundException("文章不存在或未发布")
        return post

    @staticmethod
    async def get_posts(
        db: AsyncSession,
        skip: int = 0,
        limit: int = 10,
        category_id: int = None,
        tag_id: int = None,
        search: str = None,
        published_only: bool = True
    ):
        query = select(Post)
        
        if published_only:
            query = query.where(Post.is_published == True)
        
        if category_id:
            query = query.where(Post.category_id == category_id)
        
        if tag_id:
            query = query.where(Post.tags.any(Tag.id == tag_id))
        
        if search:
            search_filter = or_(
                Post.title.contains(search),
                Post.content.contains(search),
                Post.summary.contains(search)
            )
            query = query.where(search_filter)
        
        # 获取总数
        count_result = await db.execute(select(func.count()).select_from(query.subquery()))
        total = count_result.scalar()
        
        # 获取分页数据
        query = query.order_by(desc(Post.created_at)).offset(skip).limit(limit)
        result = await db.execute(query)
        posts = result.scalars().all()
        
        return {"total": total, "items": posts}

    @staticmethod
    async def increment_view_count(db: AsyncSession, post: Post):
        post.view_count += 1
        await db.commit()

    @staticmethod
    async def update_post(db: AsyncSession, post_id: int, post_data: PostUpdate) -> Post:
        post = await PostService.get_post_by_id(db, post_id)
        
        update_data = post_data.model_dump(exclude_unset=True)
        
        # 处理标签更新
        if "tag_ids" in update_data:
            tag_ids = update_data.pop("tag_ids")
            if tag_ids is not None:
                post.tags = await TagService.get_or_create_tags(db, tag_ids)
        
        # 处理发布状态变更
        if "is_published" in update_data:
            if update_data["is_published"] and not post.is_published:
                # 从未发布变为发布
                update_data["published_at"] = datetime.utcnow()
            elif not update_data["is_published"] and post.is_published:
                # 从发布变为未发布
                update_data["published_at"] = None
        
        for field, value in update_data.items():
            setattr(post, field, value)
        
        await db.commit()
        await db.refresh(post)
        return post

    @staticmethod
    async def delete_post(db: AsyncSession, post_id: int):
        post = await PostService.get_post_by_id(db, post_id)
        await db.delete(post)
        await db.commit()
