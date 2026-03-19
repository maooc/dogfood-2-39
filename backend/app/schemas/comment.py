from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from app.schemas.user import UserResponse


class CommentBase(BaseModel):
    content: str = Field(..., min_length=1, max_length=2000)


class CommentCreate(CommentBase):
    post_id: int
    parent_id: Optional[int] = None
    author_name: Optional[str] = Field(None, max_length=50)
    author_email: Optional[str] = Field(None, max_length=100)


class CommentUpdate(BaseModel):
    content: Optional[str] = Field(None, min_length=1, max_length=2000)


class CommentResponse(CommentBase):
    id: int
    post_id: int
    author_id: Optional[int]
    author_name: Optional[str]
    author_email: Optional[str]
    parent_id: Optional[int]
    created_at: datetime
    author: Optional[UserResponse]
    replies: List["CommentResponse"] = []

    class Config:
        from_attributes = True


# 解决循环引用
CommentResponse.model_rebuild()
