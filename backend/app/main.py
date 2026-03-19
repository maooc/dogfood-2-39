from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from app.db.database import engine, Base
from app.routers import (
    auth_router, articles_router, categories_router, 
    tags_router, comments_router
)

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="博客内容管理系统",
    description="一个完整的博客管理与展示平台API",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    return JSONResponse(
        status_code=500,
        content={"detail": "服务器内部错误", "error": str(exc)}
    )


app.include_router(auth_router)
app.include_router(articles_router)
app.include_router(categories_router)
app.include_router(tags_router)
app.include_router(comments_router)


@app.get("/")
def root():
    return {"message": "博客内容管理系统 API", "docs": "/docs"}


@app.get("/health")
def health_check():
    return {"status": "healthy"}
