from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.schemas.schemas import (
    CategoryCreate, CategoryUpdate, CategoryResponse
)
from app.services.category_service import CategoryService
from app.routers.auth import get_current_active_user, get_current_admin_user

router = APIRouter(prefix="/categories", tags=["分类"])


@router.get("/", response_model=list[CategoryResponse])
def get_categories(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return CategoryService.get_all(db, skip, limit)


@router.get("/{category_id}", response_model=CategoryResponse)
def get_category(category_id: int, db: Session = Depends(get_db)):
    category = CategoryService.get_by_id(db, category_id)
    if not category:
        raise HTTPException(status_code=404, detail="分类不存在")
    return category


@router.post("/", response_model=CategoryResponse, status_code=status.HTTP_201_CREATED)
def create_category(
    category: CategoryCreate,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_admin_user)
):
    if CategoryService.get_by_name(db, category.name):
        raise HTTPException(status_code=400, detail="分类名称已存在")
    return CategoryService.create(db, category)


@router.put("/{category_id}", response_model=CategoryResponse)
def update_category(
    category_id: int,
    category: CategoryUpdate,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_admin_user)
):
    updated = CategoryService.update(db, category_id, category)
    if not updated:
        raise HTTPException(status_code=404, detail="分类不存在")
    return updated


@router.delete("/{category_id}")
def delete_category(
    category_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_admin_user)
):
    if not CategoryService.delete(db, category_id):
        raise HTTPException(status_code=404, detail="分类不存在")
    return {"message": "删除成功"}
