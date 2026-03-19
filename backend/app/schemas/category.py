from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class CategoryBase(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None

class CategoryCreate(CategoryBase):
    name: str

class CategoryUpdate(CategoryBase):
    pass

class CategoryResponse(BaseModel):
    id: int
    name: str
    description: Optional[str]
    user_id: int
    note_count: Optional[int] = 0
    created_at: datetime

    class Config:
        from_attributes = True
