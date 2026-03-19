from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.db.database import Base, engine
from app.routers import (
    auth_router,
    user_router,
    note_router,
    category_router,
    tag_router,
    favorite_router,
    public_router,
)
from app.core.config import settings

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Knowledge Vault API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router, prefix=settings.API_V1_STR)
app.include_router(user_router, prefix=settings.API_V1_STR)
app.include_router(note_router, prefix=settings.API_V1_STR)
app.include_router(category_router, prefix=settings.API_V1_STR)
app.include_router(tag_router, prefix=settings.API_V1_STR)
app.include_router(favorite_router, prefix=settings.API_V1_STR)
app.include_router(public_router, prefix=settings.API_V1_STR)

@app.get("/")
def root():
    return {"message": "Welcome to Knowledge Vault API"}
