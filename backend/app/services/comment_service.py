from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from app.models.comment import Comment
from app.schemas.comment import CommentCreate, CommentUpdate
from app.core.exceptions import NotFoundException, ForbiddenException


class CommentService:
    @staticmethod
    async def create_comment(
        db: AsyncSession,
        comment_data: CommentCreate,
        author_id: int = None
    ) -> Comment:
        db_comment = Comment(
            content=comment_data.content,
            post_id=comment_data.post_id,
            author_id=author_id,
            author_name=comment_data.author_name,
            author_email=comment_data.author_email,
            parent_id=comment_data.parent_id
        )
        db.add(db_comment)
        await db.commit()
        await db.refresh(db_comment)
        return db_comment

    @staticmethod
    async def get_comment_by_id(db: AsyncSession, comment_id: int) -> Comment:
        result = await db.execute(select(Comment).where(Comment.id == comment_id))
        comment = result.scalar_one_or_none()
        if not comment:
            raise NotFoundException("评论不存在")
        return comment

    @staticmethod
    async def get_comments_by_post(
        db: AsyncSession,
        post_id: int,
        skip: int = 0,
        limit: int = 100
    ):
        # 获取顶级评论
        result = await db.execute(
            select(Comment)
            .where(Comment.post_id == post_id, Comment.parent_id == None)
            .order_by(desc(Comment.created_at))
            .offset(skip)
            .limit(limit)
        )
        return result.scalars().all()

    @staticmethod
    async def get_all_comments(
        db: AsyncSession,
        skip: int = 0,
        limit: int = 100
    ):
        result = await db.execute(
            select(Comment)
            .order_by(desc(Comment.created_at))
            .offset(skip)
            .limit(limit)
        )
        return result.scalars().all()

    @staticmethod
    async def update_comment(
        db: AsyncSession,
        comment_id: int,
        comment_data: CommentUpdate,
        current_user_id: int
    ) -> Comment:
        comment = await CommentService.get_comment_by_id(db, comment_id)
        
        # 检查权限：只有评论作者可以修改
        if comment.author_id != current_user_id:
            raise ForbiddenException("无权修改此评论")
        
        update_data = comment_data.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(comment, field, value)
        
        await db.commit()
        await db.refresh(comment)
        return comment

    @staticmethod
    async def delete_comment(
        db: AsyncSession,
        comment_id: int,
        current_user_id: int = None,
        is_admin: bool = False
    ):
        comment = await CommentService.get_comment_by_id(db, comment_id)
        
        # 检查权限：评论作者或管理员可以删除
        if not is_admin and comment.author_id != current_user_id:
            raise ForbiddenException("无权删除此评论")
        
        await db.delete(comment)
        await db.commit()
