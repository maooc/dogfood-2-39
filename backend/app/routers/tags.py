from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.schemas.schemas import TagCreate, TagUpdate, TagResponse
from app.services.tag_service import TagService
from app.routers.auth import get_current_active_user, get_current_admin_user

router = APIRouter(prefix="/tags", tags=["标签"])


@router.get("/", response_model=list[TagResponse])
def get_tags(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return TagService.get_all(db, skip, limit)


@router.get("/{tag_id}", response_model=TagResponse)
def get_tag(tag_id: int, db: Session = Depends(get_db)):
    tag = TagService.get_by_id(db, tag_id)
    if not tag:
        raise HTTPException(status_code=404, detail="标签不存在")
    return tag


@router.post("/", response_model=TagResponse, status_code=status.HTTP_201_CREATED)
def create_tag(
    tag: TagCreate,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_admin_user)
):
    if TagService.get_by_name(db, tag.name):
        raise HTTPException(status_code=400, detail="标签名称已存在")
    return TagService.create(db, tag)


@router.put("/{tag_id}", response_model=TagResponse)
def update_tag(
    tag_id: int,
    tag: TagUpdate,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_admin_user)
):
    updated = TagService.update(db, tag_id, tag)
    if not updated:
        raise HTTPException(status_code=404, detail="标签不存在")
    return updated


@router.delete("/{tag_id}")
def delete_tag(
    tag_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_admin_user)
):
    if not TagService.delete(db, tag_id):
        raise HTTPException(status_code=404, detail="标签不存在")
    return {"message": "删除成功"}
