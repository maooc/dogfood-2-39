from sqlalchemy.orm import Session
from app.db.database import Base, engine, SessionLocal
from app.models import User, Note, Category, Tag, NoteTag
from app.core.security import get_password_hash

def init_db():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        test_user = db.query(User).filter(User.username == "testuser").first()
        if not test_user:
            test_user = User(
                username="testuser",
                email="testuser@example.com",
                hashed_password=get_password_hash("testpass123"),
                bio="This is a test user for Knowledge Vault",
            )
            db.add(test_user)
            db.commit()
            db.refresh(test_user)

            category1 = Category(
                name="学习笔记",
                description="记录学习过程中的知识点",
                user_id=test_user.id,
            )
            category2 = Category(
                name="工作记录",
                description="工作相关的笔记和思考",
                user_id=test_user.id,
            )
            db.add(category1)
            db.add(category2)
            db.commit()

            tag1 = Tag(name="Python", color="#3776ab", user_id=test_user.id)
            tag2 = Tag(name="FastAPI", color="#009688", user_id=test_user.id)
            tag3 = Tag(name="Vue", color="#42b883", user_id=test_user.id)
            db.add(tag1)
            db.add(tag2)
            db.add(tag3)
            db.commit()

            note1 = Note(
                title="FastAPI 快速入门",
                content="""FastAPI 是一个现代、快速（高性能）的 Web 框架，用于构建 API，基于 Python 3.7+。

主要特点：
- 快速：非常高的性能，与 NodeJS 和 Go 相当
- 快速编码：将功能开发速度提高约 200% 到 300%
- 更少的错误：减少约 40% 的人为（开发者）错误
- 直观：强大的编辑器支持，自动补全无处不在
- 简单：旨在易于使用和学习
- 简短：最小化代码重复
- 健壮：生产可用级别的代码

安装方法：
pip install fastapi uvicorn

快速示例：
from fastapi import FastAPI

app = FastAPI()

@app.get("/")
def read_root():
    return {"Hello": "World"}
""",
                is_public=True,
                author_id=test_user.id,
                category_id=category1.id,
            )
            note2 = Note(
                title="Vue 3 Composition API 详解",
                content="""Vue 3 引入了 Composition API，这是一种新的编写组件逻辑的方式。

核心概念：
1. setup() 函数
2. ref() 和 reactive()
3. computed() 和 watch()
4. 生命周期钩子

使用 ref：
import { ref } from 'vue'

const count = ref(0)
console.log(count.value) // 0

count.value++
console.log(count.value) // 1

使用 reactive：
import { reactive } from 'vue'

const state = reactive({ count: 0 })
console.log(state.count) // 0

state.count++
console.log(state.count) // 1
""",
                is_public=True,
                author_id=test_user.id,
                category_id=category1.id,
            )
            note3 = Note(
                title="项目管理心得",
                content="""作为一个开发者，良好的项目管理能力非常重要。

关键点：
1. 需求分析要充分
2. 技术选型要合理
3. 代码规范要统一
4. 测试覆盖率要达标
5. 文档要完善

这些都是保证项目质量的基础。
""",
                is_public=False,
                author_id=test_user.id,
                category_id=category2.id,
            )
            db.add(note1)
            db.add(note2)
            db.add(note3)
            db.commit()

            db.add(NoteTag(note_id=note1.id, tag_id=tag1.id))
            db.add(NoteTag(note_id=note1.id, tag_id=tag2.id))
            db.add(NoteTag(note_id=note2.id, tag_id=tag3.id))
            db.commit()

        print("Database initialized with test data!")
        print("Test user: username=testuser, password=testpass123")
    finally:
        db.close()

if __name__ == "__main__":
    init_db()
