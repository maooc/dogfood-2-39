from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from app.models.category import Category
from app.models.post import Post
from app.schemas.category import CategoryCreate, CategoryUpdate
from app.core.exceptions import NotFoundException, ConflictException


class CategoryService:
    @staticmethod
    async def create_category(db: AsyncSession, category_data: CategoryCreate) -> Category:
        # 检查名称是否已存在
        result = await db.execute(select(Category).where(Category.name == category_data.name))
        if result.scalar_one_or_none():
            raise ConflictException("分类名称已存在")
        
        # 检查slug是否已存在
        result = await db.execute(select(Category).where(Category.slug == category_data.slug))
        if result.scalar_one_or_none():
            raise ConflictException("分类标识已存在")
        
        db_category = Category(**category_data.model_dump())
        db.add(db_category)
        await db.commit()
        await db.refresh(db_category)
        return db_category

    @staticmethod
    async def get_category_by_id(db: AsyncSession, category_id: int) -> Category:
        result = await db.execute(select(Category).where(Category.id == category_id))
        category = result.scalar_one_or_none()
        if not category:
            raise NotFoundException("分类不存在")
        return category

    @staticmethod
    async def get_category_by_slug(db: AsyncSession, slug: str) -> Category:
        result = await db.execute(select(Category).where(Category.slug == slug))
        return result.scalar_one_or_none()

    @staticmethod
    async def get_categories(db: AsyncSession, skip: int = 0, limit: int = 100):
        result = await db.execute(
            select(Category).offset(skip).limit(limit)
        )
        return result.scalars().all()

    @staticmethod
    async def get_categories_with_count(db: AsyncSession):
        result = await db.execute(
            select(
                Category,
                func.count(Post.id).label("post_count")
            ).outerjoin(Post, Category.id == Post.category_id)
            .group_by(Category.id)
        )
        categories = []
        for row in result.all():
            category = row[0]
            category.post_count = row[1]
            categories.append(category)
        return categories

    @staticmethod
    async def update_category(db: AsyncSession, category_id: int, category_data: CategoryUpdate) -> Category:
        category = await CategoryService.get_category_by_id(db, category_id)
        
        update_data = category_data.model_dump(exclude_unset=True)
        
        # 检查新名称是否冲突
        if "name" in update_data and update_data["name"] != category.name:
            result = await db.execute(select(Category).where(Category.name == update_data["name"]))
            if result.scalar_one_or_none():
                raise ConflictException("分类名称已存在")
        
        # 检查新slug是否冲突
        if "slug" in update_data and update_data["slug"] != category.slug:
            result = await db.execute(select(Category).where(Category.slug == update_data["slug"]))
            if result.scalar_one_or_none():
                raise ConflictException("分类标识已存在")
        
        for field, value in update_data.items():
            setattr(category, field, value)
        
        await db.commit()
        await db.refresh(category)
        return category

    @staticmethod
    async def delete_category(db: AsyncSession, category_id: int):
        category = await CategoryService.get_category_by_id(db, category_id)
        await db.delete(category)
        await db.commit()
