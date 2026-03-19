import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="bg-gray-800 text-white mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-lg font-semibold mb-4">博客系统</h3>
            <p className="text-gray-400 text-sm">
              一个现代化的博客内容管理平台，支持文章发布、分类管理、评论互动等功能。
            </p>
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-4">快速链接</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/" className="text-gray-400 hover:text-white">首页</Link></li>
              <li><Link to="/categories" className="text-gray-400 hover:text-white">分类</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-4">技术栈</h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>后端: FastAPI + SQLAlchemy</li>
              <li>前端: React + Tailwind CSS</li>
              <li>数据库: SQLite</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-gray-700 mt-8 pt-8 text-center text-sm text-gray-400">
          <p>© 2024 博客内容管理系统. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
