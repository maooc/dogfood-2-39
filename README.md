# 博客内容管理系统 (Blog CMS)

一个基于 Python FastAPI + React 的全栈博客管理与展示平台。

## 技术栈

### 后端
- **Python 3.11**
- **FastAPI** - 现代、高性能的 Web 框架
- **SQLAlchemy 2.0** - ORM 数据库操作
- **Pydantic** - 数据验证和序列化
- **JWT** - 用户认证
- **SQLite** - 数据库（支持后续切换 PostgreSQL）
- **Uvicorn** - ASGI 服务器

### 前端
- **React 18** - UI 框架
- **Vite** - 构建工具
- **React Router** - 路由管理
- **Axios** - HTTP 请求
- **Tailwind CSS** - 样式框架
- **Lucide React** - 图标库

## 项目结构

```
blog-system/
├── backend/                 # 后端项目
│   ├── app/
│   │   ├── core/           # 核心配置
│   │   │   ├── config.py   # 应用配置
│   │   │   ├── security.py # 安全相关（密码、JWT）
│   │   │   ├── deps.py     # 依赖注入
│   │   │   └── exceptions.py # 自定义异常
│   │   ├── db/             # 数据库
│   │   │   └── database.py # 数据库连接和会话
│   │   ├── models/         # 数据模型
│   │   │   ├── user.py
│   │   │   ├── post.py
│   │   │   ├── category.py
│   │   │   ├── tag.py
│   │   │   └── comment.py
│   │   ├── schemas/        # Pydantic 模型
│   │   ├── services/       # 业务逻辑层
│   │   ├── routers/        # API 路由
│   │   └── main.py         # 应用入口
│   ├── .env                # 环境变量
│   ├── requirements.txt    # 依赖包
│   └── run.py              # 启动脚本
│
└── frontend/               # 前端项目
    ├── src/
    │   ├── api/            # API 请求
    │   ├── components/     # 公共组件
    │   ├── layouts/        # 布局组件
    │   ├── pages/          # 页面组件
    │   ├── router/         # 路由配置
    │   ├── App.jsx
    │   └── main.jsx
    ├── package.json
    ├── vite.config.js
    └── tailwind.config.js
```

## 安装与运行

### 1. 克隆项目

```bash
cd blog-system
```

### 2. 后端设置

```bash
# 进入后端目录
cd backend

# 创建虚拟环境（推荐）
python -m venv venv

# 激活虚拟环境
# macOS/Linux:
source venv/bin/activate
# Windows:
venv\Scripts\activate

# 安装依赖
pip install -r requirements.txt

# 运行后端服务
python run.py
```

后端服务将在 `http://localhost:8000` 启动。

API 文档地址：
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

### 3. 前端设置

```bash
# 进入前端目录
cd frontend

# 安装依赖
npm install

# 运行开发服务器
npm run dev
```

前端服务将在 `http://localhost:5173` 启动。

## 功能模块

### 用户模块
- 用户注册
- 用户登录
- JWT 鉴权
- 获取/更新当前用户信息

### 文章模块
- 创建、编辑、删除文章
- 发布/草稿状态管理
- 文章详情查询
- 分页列表（支持搜索、分类筛选）
- 浏览量统计

### 分类模块
- 增删改查
- 文章数量统计

### 标签模块
- 增删改查
- 文章关联

### 评论模块
- 发表评论（支持匿名和登录用户）
- 删除评论
- 评论列表查询

## API 接口说明

### 认证接口
| 方法 | 路径 | 描述 |
|------|------|------|
| POST | /api/v1/auth/register | 用户注册 |
| POST | /api/v1/auth/login | 用户登录 |

### 用户接口
| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /api/v1/users/me | 获取当前用户信息 |
| PUT | /api/v1/users/me | 更新当前用户信息 |
| GET | /api/v1/users/{id} | 获取指定用户信息 |

### 文章接口
| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /api/v1/posts | 获取已发布文章列表 |
| GET | /api/v1/posts/all | 获取所有文章（需登录） |
| GET | /api/v1/posts/{id} | 获取文章详情 |
| GET | /api/v1/posts/slug/{slug} | 通过 slug 获取文章 |
| POST | /api/v1/posts | 创建文章（需登录） |
| PUT | /api/v1/posts/{id} | 更新文章（需登录） |
| DELETE | /api/v1/posts/{id} | 删除文章（需登录） |

### 分类接口
| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /api/v1/categories | 获取分类列表 |
| GET | /api/v1/categories/{id} | 获取分类详情 |
| POST | /api/v1/categories | 创建分类（需登录） |
| PUT | /api/v1/categories/{id} | 更新分类（需登录） |
| DELETE | /api/v1/categories/{id} | 删除分类（需登录） |

### 标签接口
| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /api/v1/tags | 获取标签列表 |
| GET | /api/v1/tags/{id} | 获取标签详情 |
| POST | /api/v1/tags | 创建标签（需登录） |
| PUT | /api/v1/tags/{id} | 更新标签（需登录） |
| DELETE | /api/v1/tags/{id} | 删除标签（需登录） |

### 评论接口
| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /api/v1/comments/post/{post_id} | 获取文章评论 |
| GET | /api/v1/comments | 获取所有评论（需登录） |
| POST | /api/v1/comments | 发表评论 |
| PUT | /api/v1/comments/{id} | 更新评论（需登录） |
| DELETE | /api/v1/comments/{id} | 删除评论（需登录） |

## 页面说明

### 前台页面
| 路径 | 描述 |
|------|------|
| / | 首页 - 文章列表，支持搜索和分类筛选 |
| /post/:slug | 文章详情页 - 展示文章内容和评论 |
| /category/:id | 分类筛选页 - 展示指定分类的文章 |
| /profile | 个人中心 - 查看和编辑个人信息 |
| /login | 登录页 |
| /register | 注册页 |

### 后台管理页面
| 路径 | 描述 |
|------|------|
| /admin | 管理后台首页 - 数据统计概览 |
| /admin/posts | 文章管理 - 文章列表、搜索、删除 |
| /admin/posts/new | 新建文章 |
| /admin/posts/edit/:id | 编辑文章 |
| /admin/categories | 分类管理 |
| /admin/tags | 标签管理 |
| /admin/comments | 评论管理 |

## 配置说明

### 后端配置 (.env)

```env
# 应用配置
APP_NAME=Blog CMS
DEBUG=true
SECRET_KEY=your-secret-key-here-change-in-production

# 数据库配置
# SQLite (开发环境)
DATABASE_URL=sqlite+aiosqlite:///./blog.db
# PostgreSQL (生产环境)
# DATABASE_URL=postgresql+asyncpg://user:password@localhost:5432/blog_db

# JWT配置
ACCESS_TOKEN_EXPIRE_MINUTES=1440
ALGORITHM=HS256

# CORS配置
ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

### 前端配置 (vite.config.js)

开发服务器代理配置：
```javascript
server: {
  port: 5173,
  proxy: {
    '/api': {
      target: 'http://localhost:8000',
      changeOrigin: true,
    }
  }
}
```

## 数据库切换

默认使用 SQLite，如需切换到 PostgreSQL：

1. 安装 PostgreSQL 依赖（已包含在 requirements.txt）
2. 修改 `.env` 中的数据库连接字符串：
   ```env
   DATABASE_URL=postgresql+asyncpg://user:password@localhost:5432/blog_db
   ```
3. 重启后端服务，数据库表将自动创建

## 安全特性

- 密码使用 bcrypt 加密存储
- JWT Token 认证
- 跨域 (CORS) 配置
- 统一错误处理
- 输入数据验证（Pydantic）

## 开发建议

1. **后端开发**
   - 使用 `python run.py` 启动开发服务器，支持热重载
   - 访问 `/docs` 查看和测试 API 接口
   - 修改模型后重启服务即可自动创建表

2. **前端开发**
   - 使用 `npm run dev` 启动开发服务器
   - 配置代理后，前端请求直接发送到后端
   - 使用 Tailwind CSS 工具类快速构建 UI

## 许可证

MIT License
