from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


class TagBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=30)
    slug: str = Field(..., min_length=1, max_length=30)


class TagCreate(TagBase):
    pass


class TagUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=30)
    slug: Optional[str] = Field(None, min_length=1, max_length=30)


class TagResponse(TagBase):
    id: int
    created_at: datetime
    post_count: Optional[int] = 0

    class Config:
        from_attributes = True
