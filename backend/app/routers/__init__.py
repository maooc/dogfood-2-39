from app.routers.auth import router as auth_router
from app.routers.articles import router as articles_router
from app.routers.categories import router as categories_router
from app.routers.tags import router as tags_router
from app.routers.comments import router as comments_router

__all__ = [
    "auth_router", "articles_router", "categories_router", 
    "tags_router", "comments_router"
]
