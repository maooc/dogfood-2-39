from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class NoteBase(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    is_public: Optional[bool] = False
    category_id: Optional[int] = None
    tag_ids: Optional[List[int]] = None

class NoteCreate(NoteBase):
    title: str
    content: str

class NoteUpdate(NoteBase):
    pass

class NoteTagResponse(BaseModel):
    id: int
    name: str
    color: str

    class Config:
        from_attributes = True

class NoteCategoryResponse(BaseModel):
    id: int
    name: str

    class Config:
        from_attributes = True

class NoteAuthorResponse(BaseModel):
    id: int
    username: str
    avatar: Optional[str]

    class Config:
        from_attributes = True

class NoteResponse(BaseModel):
    id: int
    title: str
    content: str
    is_public: bool
    views: int
    author_id: int
    category_id: Optional[int]
    category: Optional[NoteCategoryResponse]
    author: NoteAuthorResponse
    tags: List[NoteTagResponse]
    is_favorited: Optional[bool] = False
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class NoteListResponse(BaseModel):
    id: int
    title: str
    content_summary: str
    is_public: bool
    views: int
    author: NoteAuthorResponse
    category: Optional[NoteCategoryResponse]
    tags: List[NoteTagResponse]
    is_favorited: Optional[bool] = False
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
