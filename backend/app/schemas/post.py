from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from app.schemas.user import UserResponse
from app.schemas.category import CategoryResponse
from app.schemas.tag import TagResponse


class PostBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    slug: str = Field(..., min_length=1, max_length=200)
    content: str = Field(..., min_length=1)
    summary: Optional[str] = Field(None, max_length=500)
    cover_image: Optional[str] = None
    is_published: bool = False


class PostCreate(PostBase):
    category_id: Optional[int] = None
    tag_ids: Optional[List[int]] = []


class PostUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    slug: Optional[str] = Field(None, min_length=1, max_length=200)
    content: Optional[str] = Field(None, min_length=1)
    summary: Optional[str] = Field(None, max_length=500)
    cover_image: Optional[str] = None
    is_published: Optional[bool] = None
    category_id: Optional[int] = None
    tag_ids: Optional[List[int]] = None


class PostResponse(PostBase):
    id: int
    view_count: int
    author_id: int
    category_id: Optional[int]
    created_at: datetime
    updated_at: Optional[datetime]
    published_at: Optional[datetime]
    author: UserResponse
    category: Optional[CategoryResponse]
    tags: List[TagResponse]

    class Config:
        from_attributes = True


class PostListResponse(BaseModel):
    id: int
    title: str
    slug: str
    summary: Optional[str]
    cover_image: Optional[str]
    is_published: bool
    view_count: int
    author_id: int
    category_id: Optional[int]
    created_at: datetime
    author: UserResponse
    category: Optional[CategoryResponse]
    tags: List[TagResponse]

    class Config:
        from_attributes = True
