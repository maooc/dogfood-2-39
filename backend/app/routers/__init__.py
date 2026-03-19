from app.routers.auth import router as auth_router
from app.routers.users import router as users_router
from app.routers.posts import router as posts_router
from app.routers.categories import router as categories_router
from app.routers.tags import router as tags_router
from app.routers.comments import router as comments_router

__all__ = ["auth_router", "users_router", "posts_router", "categories_router", "tags_router", "comments_router"]
