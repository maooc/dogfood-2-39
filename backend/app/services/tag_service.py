from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from app.models.tag import Tag
from app.models.post import Post
from app.schemas.tag import TagCreate, TagUpdate
from app.core.exceptions import NotFoundException, ConflictException


class TagService:
    @staticmethod
    async def create_tag(db: AsyncSession, tag_data: TagCreate) -> Tag:
        # 检查名称是否已存在
        result = await db.execute(select(Tag).where(Tag.name == tag_data.name))
        if result.scalar_one_or_none():
            raise ConflictException("标签名称已存在")
        
        # 检查slug是否已存在
        result = await db.execute(select(Tag).where(Tag.slug == tag_data.slug))
        if result.scalar_one_or_none():
            raise ConflictException("标签标识已存在")
        
        db_tag = Tag(**tag_data.model_dump())
        db.add(db_tag)
        await db.commit()
        await db.refresh(db_tag)
        return db_tag

    @staticmethod
    async def get_tag_by_id(db: AsyncSession, tag_id: int) -> Tag:
        result = await db.execute(select(Tag).where(Tag.id == tag_id))
        tag = result.scalar_one_or_none()
        if not tag:
            raise NotFoundException("标签不存在")
        return tag

    @staticmethod
    async def get_tag_by_slug(db: AsyncSession, slug: str) -> Tag:
        result = await db.execute(select(Tag).where(Tag.slug == slug))
        return result.scalar_one_or_none()

    @staticmethod
    async def get_tags(db: AsyncSession, skip: int = 0, limit: int = 100):
        result = await db.execute(
            select(Tag).offset(skip).limit(limit)
        )
        return result.scalars().all()

    @staticmethod
    async def get_tags_with_count(db: AsyncSession):
        result = await db.execute(
            select(
                Tag,
                func.count(Post.id).label("post_count")
            ).outerjoin(Post.tags).group_by(Tag.id)
        )
        tags = []
        for row in result.all():
            tag = row[0]
            tag.post_count = row[1]
            tags.append(tag)
        return tags

    @staticmethod
    async def get_or_create_tags(db: AsyncSession, tag_ids: list) -> list:
        if not tag_ids:
            return []
        result = await db.execute(select(Tag).where(Tag.id.in_(tag_ids)))
        return result.scalars().all()

    @staticmethod
    async def update_tag(db: AsyncSession, tag_id: int, tag_data: TagUpdate) -> Tag:
        tag = await TagService.get_tag_by_id(db, tag_id)
        
        update_data = tag_data.model_dump(exclude_unset=True)
        
        # 检查新名称是否冲突
        if "name" in update_data and update_data["name"] != tag.name:
            result = await db.execute(select(Tag).where(Tag.name == update_data["name"]))
            if result.scalar_one_or_none():
                raise ConflictException("标签名称已存在")
        
        # 检查新slug是否冲突
        if "slug" in update_data and update_data["slug"] != tag.slug:
            result = await db.execute(select(Tag).where(Tag.slug == update_data["slug"]))
            if result.scalar_one_or_none():
                raise ConflictException("标签标识已存在")
        
        for field, value in update_data.items():
            setattr(tag, field, value)
        
        await db.commit()
        await db.refresh(tag)
        return tag

    @staticmethod
    async def delete_tag(db: AsyncSession, tag_id: int):
        tag = await TagService.get_tag_by_id(db, tag_id)
        await db.delete(tag)
        await db.commit()
