from pydantic_settings import BaseSettings
from typing import List
import os


class Settings(BaseSettings):
    app_name: str = "Blog CMS"
    debug: bool = True
    secret_key: str = "your-secret-key-here-change-in-production"
    
    # 数据库配置
    database_url: str = "sqlite+aiosqlite:///./blog.db"
    
    # JWT配置
    access_token_expire_minutes: int = 1440
    algorithm: str = "HS256"
    
    # CORS配置
    allowed_origins: str = "http://localhost:5173,http://127.0.0.1:5173"
    
    @property
    def cors_origins(self) -> List[str]:
        return [origin.strip() for origin in self.allowed_origins.split(",")]
    
    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


settings = Settings()
