# Knowledge Vault - 在线笔记与知识库平台

Knowledge Vault 是一个简洁高效的全栈在线笔记与知识库平台，支持个人笔记管理、知识整理和公开分享功能。

## 技术栈

### 后端
- **Python 3.8+**
- **FastAPI** - 高性能 Web 框架
- **SQLAlchemy** - ORM 框架
- **Pydantic** - 数据验证
- **SQLite** - 轻量级数据库
- **Uvicorn** - ASGI 服务器
- **JWT** - 身份认证

### 前端
- **Vue 3** - 渐进式 JavaScript 框架
- **Vite** - 下一代前端构建工具
- **Vue Router** - 路由管理
- **Pinia** - 状态管理
- **Axios** - HTTP 客户端

## 项目结构

```
Knowledge Vault/
├── backend/                          # 后端目录
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py                  # 应用入口
│   │   ├── core/                    # 核心配置
│   │   │   ├── __init__.py
│   │   │   ├── config.py            # 配置文件
│   │   │   ├── deps.py              # 依赖注入
│   │   │   └── security.py          # 安全相关
│   │   ├── db/                      # 数据库相关
│   │   │   ├── __init__.py
│   │   │   ├── database.py          # 数据库连接
│   │   │   └── init_db.py           # 数据库初始化
│   │   ├── models/                  # 数据库模型
│   │   │   ├── __init__.py
│   │   │   ├── user.py
│   │   │   ├── note.py
│   │   │   ├── category.py
│   │   │   ├── tag.py
│   │   │   ├── favorite.py
│   │   │   └── note_tag.py
│   │   ├── schemas/                 # Pydantic 模型
│   │   │   ├── __init__.py
│   │   │   ├── user.py
│   │   │   ├── note.py
│   │   │   ├── category.py
│   │   │   ├── tag.py
│   │   │   └── favorite.py
│   │   ├── routers/                 # 路由
│   │   │   ├── __init__.py
│   │   │   ├── auth.py
│   │   │   ├── user.py
│   │   │   ├── note.py
│   │   │   ├── category.py
│   │   │   ├── tag.py
│   │   │   ├── favorite.py
│   │   │   └── public.py
│   │   └── services/               # 服务层（预留）
│   │       └── __init__.py
│   ├── requirements.txt             # Python 依赖
│   └── knowledge_vault.db          # SQLite 数据库文件（运行时生成）
│
└── frontend/                        # 前端目录
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── src/
    │   ├── main.js                 # 入口文件
    │   ├── App.vue                 # 根组件
    │   ├── style.css               # 全局样式
    │   ├── router/                 # 路由
    │   │   └── index.js
    │   ├── stores/                 # Pinia 状态管理
    │   │   └── auth.js
    │   ├── api/                    # API 接口
    │   │   ├── index.js
    │   │   ├── auth.js
    │   │   ├── notes.js
    │   │   ├── categories.js
    │   │   ├── tags.js
    │   │   └── favorites.js
    │   ├── components/             # 组件
    │   │   ├── Navbar.vue
    │   │   ├── NoteCard.vue
    │   │   └── Sidebar.vue
    │   └── pages/                  # 页面
    │       ├── Home.vue
    │       ├── Login.vue
    │       ├── Register.vue
    │       ├── MyNotes.vue
    │       ├── NoteDetail.vue
    │       ├── NoteEdit.vue
    │       ├── PublicSquare.vue
    │       └── Profile.vue
    └── node_modules/               # 依赖目录（安装后生成）
```

## 快速开始

### 环境要求
- Python 3.8 或更高版本
- Node.js 16 或更高版本
- npm 或 yarn

### 后端启动

1. **进入后端目录**
```bash
cd backend
```

2. **创建虚拟环境（可选但推荐）**
```bash
# Windows
python -m venv venv
venv\Scripts\activate

# macOS/Linux
python3 -m venv venv
source venv/bin/activate
```

3. **安装依赖**
```bash
pip install -r requirements.txt
```

4. **初始化数据库（含测试数据）**
```bash
python -m app.db.init_db
```

5. **启动后端服务**
```bash
uvicorn app.main:app --reload
```

后端服务将运行在 `http://localhost:8000`

API 文档地址：
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

### 前端启动

1. **进入前端目录**
```bash
cd frontend
```

2. **安装依赖**
```bash
npm install
```

3. **启动开发服务器**
```bash
npm run dev
```

前端服务将运行在 `http://localhost:3000`

4. **构建生产版本（可选）**
```bash
npm run build
```

## 功能特性

### 用户系统
- ✅ 用户注册与登录
- ✅ JWT 身份认证
- ✅ 个人资料管理
- ✅ 头像与个人简介设置

### 笔记管理
- ✅ 新建、编辑、删除笔记
- ✅ 笔记详情查看
- ✅ 笔记列表展示
- ✅ Markdown 内容支持（纯文本预览）
- ✅ 公开/私密笔记设置

### 分类与标签
- ✅ 分类管理（增删改查）
- ✅ 标签管理（增删改查）
- ✅ 自定义标签颜色
- ✅ 笔记分类与标签关联

### 搜索与筛选
- ✅ 按关键字搜索笔记
- ✅ 按分类筛选笔记
- ✅ 按标签筛选笔记

### 公开广场
- ✅ 公开笔记浏览
- ✅ 笔记收藏功能
- ✅ 浏览量统计
- ✅ 搜索公开笔记

### 响应式设计
- ✅ 桌面端完美展示
- ✅ 移动端自适应
- ✅ 触摸友好的交互

## 测试账号

系统初始化时会创建一个测试用户，可用于快速体验：

- **用户名：** testuser
- **密码：** testpass123

## API 接口概览

### 认证接口
- `POST /api/v1/auth/register` - 用户注册
- `POST /api/v1/auth/login` - 用户登录

### 用户接口
- `GET /api/v1/users/me` - 获取当前用户信息
- `PUT /api/v1/users/me` - 更新用户信息

### 笔记接口
- `GET /api/v1/notes` - 获取笔记列表
- `GET /api/v1/notes/{id}` - 获取笔记详情
- `POST /api/v1/notes` - 创建笔记
- `PUT /api/v1/notes/{id}` - 更新笔记
- `DELETE /api/v1/notes/{id}` - 删除笔记

### 分类与标签接口
- `GET /api/v1/categories` - 获取分类列表
- `POST /api/v1/categories` - 创建分类
- `GET /api/v1/tags` - 获取标签列表
- `POST /api/v1/tags` - 创建标签

### 收藏接口
- `GET /api/v1/favorites` - 获取收藏列表
- `POST /api/v1/favorites` - 添加收藏
- `DELETE /api/v1/favorites/{note_id}` - 取消收藏

### 公开接口
- `GET /api/v1/public/notes` - 获取公开笔记列表
- `GET /api/v1/public/notes/{id}` - 获取公开笔记详情

## 开发说明

### 后端开发
- 数据库模型定义在 `backend/app/models/`
- API 路由定义在 `backend/app/routers/`
- Pydantic 模型定义在 `backend/app/schemas/`
- 配置文件在 `backend/app/core/config.py`

### 前端开发
- 页面组件在 `frontend/src/pages/`
- 公共组件在 `frontend/src/components/`
- API 接口在 `frontend/src/api/`
- 状态管理在 `frontend/src/stores/`
- 路由配置在 `frontend/src/router/`

## 注意事项

1. **生产环境部署前请修改** `backend/app/core/config.py` 中的 `SECRET_KEY`
2. 默认使用 SQLite 数据库，生产环境建议改用 PostgreSQL 或 MySQL
3. 后端默认开启 CORS 允许所有来源，生产环境请限制具体域名
4. 图片上传功能当前仅支持 URL 方式，生产环境可扩展文件上传

## License

MIT
