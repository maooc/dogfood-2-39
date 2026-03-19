import { Outlet, Link, useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { PenTool, User, LogOut, Menu, X, LayoutDashboard } from 'lucide-react'

export function MainLayout() {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    const storedUser = localStorage.getItem('user')
    if (storedUser) {
      setUser(JSON.parse(storedUser))
    }
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
    navigate('/')
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* 导航栏 */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2">
              <PenTool className="w-8 h-8 text-primary-600" />
              <span className="text-xl font-bold text-gray-900">博客CMS</span>
            </Link>

            {/* 桌面端导航 */}
            <nav className="hidden md:flex items-center gap-6">
              <Link to="/" className="text-gray-600 hover:text-gray-900 font-medium">
                首页
              </Link>
              
              {user ? (
                <>
                  <Link to="/admin" className="text-gray-600 hover:text-gray-900 font-medium">
                    管理后台
                  </Link>
                  <Link to="/profile" className="text-gray-600 hover:text-gray-900 font-medium">
                    个人中心
                  </Link>
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-gray-600">{user.nickname || user.username}</span>
                    <button
                      onClick={handleLogout}
                      className="p-2 text-gray-600 hover:text-red-600 transition-colors"
                      title="退出登录"
                    >
                      <LogOut className="w-5 h-5" />
                    </button>
                  </div>
                </>
              ) : (
                <div className="flex items-center gap-3">
                  <Link
                    to="/login"
                    className="text-primary-600 hover:text-primary-700 font-medium"
                  >
                    登录
                  </Link>
                  <Link
                    to="/register"
                    className="btn-primary"
                  >
                    注册
                  </Link>
                </div>
              )}
            </nav>

            {/* 移动端菜单按钮 */}
            <button
              className="md:hidden p-2"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>

        {/* 移动端菜单 */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t bg-white">
            <div className="px-4 py-3 space-y-2">
              <Link
                to="/"
                className="block py-2 text-gray-600 hover:text-gray-900"
                onClick={() => setMobileMenuOpen(false)}
              >
                首页
              </Link>
              {user ? (
                <>
                  <Link
                    to="/admin"
                    className="block py-2 text-gray-600 hover:text-gray-900"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    管理后台
                  </Link>
                  <Link
                    to="/profile"
                    className="block py-2 text-gray-600 hover:text-gray-900"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    个人中心
                  </Link>
                  <button
                    onClick={() => {
                      handleLogout()
                      setMobileMenuOpen(false)
                    }}
                    className="block w-full text-left py-2 text-red-600"
                  >
                    退出登录
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="block py-2 text-primary-600"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    登录
                  </Link>
                  <Link
                    to="/register"
                    className="block py-2 text-primary-600"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    注册
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* 主内容区 */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* 页脚 */}
      <footer className="bg-gray-900 text-gray-400 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <PenTool className="w-6 h-6" />
              <span className="text-lg font-semibold text-white">博客CMS</span>
            </div>
            <p className="text-sm">© 2024 博客内容管理系统. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
