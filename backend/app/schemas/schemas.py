from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, EmailStr


class UserBase(BaseModel):
    username: str
    email: EmailStr


class UserCreate(UserBase):
    password: str


class UserLogin(BaseModel):
    username: str
    password: str


class UserResponse(UserBase):
    id: int
    is_active: bool
    is_admin: bool
    created_at: datetime

    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type: str


class TokenData(BaseModel):
    username: Optional[str] = None


class CategoryBase(BaseModel):
    name: str
    description: Optional[str] = None


class CategoryCreate(CategoryBase):
    pass


class CategoryUpdate(CategoryBase):
    pass


class CategoryResponse(CategoryBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True


class TagBase(BaseModel):
    name: str


class TagCreate(TagBase):
    pass


class TagUpdate(TagBase):
    pass


class TagResponse(TagBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True


class CommentBase(BaseModel):
    content: str


class CommentCreate(CommentBase):
    parent_id: Optional[int] = None


class CommentResponse(CommentBase):
    id: int
    user_id: int
    article_id: int
    parent_id: Optional[int]
    is_approved: bool
    created_at: datetime
    user: UserResponse

    class Config:
        from_attributes = True


class ArticleBase(BaseModel):
    title: str
    content: str
    summary: Optional[str] = None
    cover_image: Optional[str] = None
    category_id: Optional[int] = None


class ArticleCreate(ArticleBase):
    tag_ids: List[int] = []


class ArticleUpdate(ArticleBase):
    tag_ids: Optional[List[int]] = None


class ArticleResponse(ArticleBase):
    id: int
    is_published: bool
    view_count: int
    author_id: int
    created_at: datetime
    updated_at: datetime
    published_at: Optional[datetime]
    author: UserResponse
    category: Optional[CategoryResponse]
    tags: List[TagResponse]

    class Config:
        from_attributes = True


class ArticleListResponse(BaseModel):
    id: int
    title: str
    summary: Optional[str]
    cover_image: Optional[str]
    is_published: bool
    view_count: int
    author_id: int
    category_id: Optional[int]
    created_at: datetime
    published_at: Optional[datetime]
    author: UserResponse
    category: Optional[CategoryResponse]
    tags: List[TagResponse]

    class Config:
        from_attributes = True


class PaginatedArticles(BaseModel):
    items: List[ArticleListResponse]
    total: int
    page: int
    page_size: int
    total_pages: int


class PaginatedComments(BaseModel):
    items: List[CommentResponse]
    total: int
    page: int
    page_size: int
    total_pages: int
