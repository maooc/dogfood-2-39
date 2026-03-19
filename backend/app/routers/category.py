from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.db.database import get_db
from app.models import User, Category, Note
from app.schemas import CategoryCreate, CategoryUpdate, CategoryResponse
from app.core.deps import get_current_active_user

router = APIRouter(prefix="/categories", tags=["categories"])

@router.post("/", response_model=CategoryResponse)
def create_category(
    category_in: CategoryCreate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db),
):
    existing_category = db.query(Category).filter(
        Category.name == category_in.name,
        Category.user_id == current_user.id
    ).first()
    if existing_category:
        raise HTTPException(status_code=400, detail="Category already exists")
    
    db_category = Category(
        name=category_in.name,
        description=category_in.description,
        user_id=current_user.id,
    )
    db.add(db_category)
    db.commit()
    db.refresh(db_category)
    
    note_count = db.query(Note).filter(Note.category_id == db_category.id).count()
    db_category.note_count = note_count
    return db_category

@router.get("/", response_model=List[CategoryResponse])
def read_categories(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db),
):
    categories = db.query(Category).filter(Category.user_id == current_user.id).all()
    for category in categories:
        category.note_count = db.query(Note).filter(Note.category_id == category.id).count()
    return categories

@router.put("/{category_id}", response_model=CategoryResponse)
def update_category(
    category_id: int,
    category_in: CategoryUpdate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db),
):
    category = db.query(Category).filter(Category.id == category_id).first()
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")
    if category.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    if category_in.name:
        existing_category = db.query(Category).filter(
            Category.name == category_in.name,
            Category.user_id == current_user.id,
            Category.id != category_id
        ).first()
        if existing_category:
            raise HTTPException(status_code=400, detail="Category name already exists")
    
    for field, value in category_in.dict(exclude_unset=True).items():
        setattr(category, field, value)
    
    db.commit()
    db.refresh(category)
    category.note_count = db.query(Note).filter(Note.category_id == category.id).count()
    return category

@router.delete("/{category_id}")
def delete_category(
    category_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db),
):
    category = db.query(Category).filter(Category.id == category_id).first()
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")
    if category.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    db.delete(category)
    db.commit()
    return {"detail": "Category deleted successfully"}
