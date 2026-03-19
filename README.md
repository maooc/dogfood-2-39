# 博客内容管理系统

一个完整的博客管理与展示平台，采用前后端分离架构开发。

## 技术栈

### 后端
- Python 3.11
- FastAPI
- SQLAlchemy
- Pydantic
- JWT 认证
- SQLite（可切换 PostgreSQL）

### 前端
- React 18
- Vite
- React Router
- Axios
- Tailwind CSS

## 项目结构

```
.
├── backend/                 # 后端项目
│   ├── app/
│   │   ├── core/           # 核心配置
│   │   │   ├── config.py   # 配置管理
│   │   │   └── security.py # 安全相关
│   │   ├── db/             # 数据库
│   │   │   └── database.py # 数据库连接
│   │   ├── models/         # 数据模型
│   │   │   └── models.py   # ORM 模型
│   │   ├── schemas/        # Pydantic 模型
│   │   │   └── schemas.py
│   │   ├── services/       # 业务逻辑层
│   │   ├── routers/        # API 路由
│   │   │   ├── auth.py     # 认证相关
│   │   │   ├── articles.py # 文章管理
│   │   │   ├── categories.py # 分类管理
│   │   │   ├── tags.py     # 标签管理
│   │   │   └── comments.py # 评论管理
│   │   └── main.py         # 应用入口
│   ├── requirements.txt
│   └── .env
│
└── frontend/               # 前端项目
    ├── src/
    │   ├── api/           # API 服务
    │   ├── components/    # 公共组件
    │   ├── contexts/      # React Context
    │   ├── hooks/         # 自定义 Hooks
    │   ├── layouts/       # 布局组件
    │   ├── pages/         # 页面组件
    │   ├── router/        # 路由配置
    │   └── main.jsx       # 入口文件
    ├── package.json
    └── vite.config.js
```

## 快速开始

### 环境要求
- Python 3.11+
- Node.js 18+

### 后端安装与运行

```bash
# 进入后端目录
cd backend

# 创建虚拟环境
python -m venv venv
source venv/bin/activate  # Linux/Mac
# 或 venv\Scripts\activate  # Windows

# 安装依赖
pip install -r requirements.txt

# 运行服务
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

后端服务将在 http://localhost:8000 运行，API 文档地址：http://localhost:8000/docs

### 前端安装与运行

```bash
# 进入前端目录
cd frontend

# 安装依赖
npm install

# 运行开发服务器
npm run dev
```

前端服务将在 http://localhost:5173 运行

## API 接口说明

### 认证接口

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /auth/register | 用户注册 |
| POST | /auth/login | 用户登录 |
| GET | /auth/me | 获取当前用户信息 |

### 文章接口

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /articles/ | 获取文章列表（支持分页、搜索、分类筛选） |
| GET | /articles/{id} | 获取文章详情 |
| POST | /articles/ | 创建文章（需登录） |
| PUT | /articles/{id} | 更新文章（需登录） |
| DELETE | /articles/{id} | 删除文章（需登录） |
| POST | /articles/{id}/publish | 发布文章 |
| POST | /articles/{id}/unpublish | 取消发布 |

### 分类接口

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /categories/ | 获取分类列表 |
| GET | /categories/{id} | 获取分类详情 |
| POST | /categories/ | 创建分类（需管理员） |
| PUT | /categories/{id} | 更新分类（需管理员） |
| DELETE | /categories/{id} | 删除分类（需管理员） |

### 标签接口

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /tags/ | 获取标签列表 |
| GET | /tags/{id} | 获取标签详情 |
| POST | /tags/ | 创建标签（需管理员） |
| PUT | /tags/{id} | 更新标签（需管理员） |
| DELETE | /tags/{id} | 删除标签（需管理员） |

### 评论接口

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /comments/article/{id} | 获取文章评论 |
| POST | /comments/article/{id} | 发表评论（需登录） |
| DELETE | /comments/{id} | 删除评论（需登录） |

## 页面说明

### 用户端页面

| 页面 | 路径 | 说明 |
|------|------|------|
| 首页 | / | 文章列表，支持搜索和筛选 |
| 登录 | /login | 用户登录 |
| 注册 | /register | 用户注册 |
| 文章详情 | /articles/:id | 查看文章内容和评论 |
| 分类页 | /categories | 按分类浏览文章 |
| 个人中心 | /profile | 查看个人信息和文章 |

### 管理端页面

| 页面 | 路径 | 说明 |
|------|------|------|
| 仪表盘 | /admin | 统计概览 |
| 文章管理 | /admin/articles | 管理所有文章 |
| 写文章 | /admin/articles/new | 创建新文章 |
| 编辑文章 | /admin/articles/:id/edit | 编辑文章 |
| 分类管理 | /admin/categories | 管理分类 |
| 标签管理 | /admin/tags | 管理标签 |
| 评论管理 | /admin/comments | 管理评论 |

## 配置说明

### 后端配置 (.env)

```
DATABASE_URL=sqlite:///./blog.db
SECRET_KEY=your-secret-key
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

切换到 PostgreSQL：
```
DATABASE_URL=postgresql://user:password@localhost/blog_db
```

## 默认管理员账号

首次运行需要通过注册页面创建账号，然后可在数据库中手动将用户的 `is_admin` 字段设为 `true`。

或使用以下方式创建管理员：

```python
# 在 backend 目录下执行
python -c "
from app.db.database import SessionLocal
from app.models.models import User
from app.core.security import get_password_hash

db = SessionLocal()
user = User(
    username='admin',
    email='admin@example.com',
    hashed_password=get_password_hash('admin123'),
    is_admin=True
)
db.add(user)
db.commit()
print('管理员账号创建成功')
"
```

## 开发说明

- 后端使用 FastAPI 自动生成的 Swagger 文档进行 API 测试
- 前端开发时通过 Vite 代理转发请求到后端
- 数据库使用 SQLAlchemy ORM，支持迁移

## 许可证

MIT License
