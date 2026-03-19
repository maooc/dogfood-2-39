from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.db.database import Base


class Comment(Base):
    __tablename__ = "comments"

    id = Column(Integer, primary_key=True, index=True)
    content = Column(Text, nullable=False)
    author_name = Column(String(50), nullable=True)  # 匿名评论时使用
    author_email = Column(String(100), nullable=True)  # 匿名评论时使用
    post_id = Column(Integer, ForeignKey("posts.id"), nullable=False)
    author_id = Column(Integer, ForeignKey("users.id"), nullable=True)  # 登录用户
    parent_id = Column(Integer, ForeignKey("comments.id"), nullable=True)  # 回复
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # 关系
    post = relationship("Post", back_populates="comments")
    author = relationship("User", back_populates="comments")
    replies = relationship("Comment", backref="parent", remote_side=[id])
