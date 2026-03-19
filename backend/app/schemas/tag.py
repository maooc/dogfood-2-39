from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class TagBase(BaseModel):
    name: Optional[str] = None
    color: Optional[str] = "#3b82f6"

class TagCreate(TagBase):
    name: str

class TagUpdate(TagBase):
    pass

class TagResponse(BaseModel):
    id: int
    name: str
    color: str
    user_id: int
    note_count: Optional[int] = 0
    created_at: datetime

    class Config:
        from_attributes = True
