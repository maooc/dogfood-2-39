import { NavLink } from 'react-router-dom'
import { useAuth } from '../contexts'

export default function AdminLayout({ children }) {
  const { user } = useAuth()

  const navItems = [
    { to: '/admin', label: '仪表盘', end: true },
    { to: '/admin/articles', label: '文章管理' },
    { to: '/admin/categories', label: '分类管理' },
    { to: '/admin/tags', label: '标签管理' },
    { to: '/admin/comments', label: '评论管理' },
  ]

  return (
    <div className="flex min-h-screen bg-gray-100">
      <aside className="w-64 bg-white shadow-lg">
        <div className="p-4 border-b">
          <h2 className="text-lg font-semibold text-gray-800">后台管理</h2>
          <p className="text-sm text-gray-500">{user?.username}</p>
        </div>
        <nav className="p-4">
          <ul className="space-y-2">
            {navItems.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `block px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-primary-100 text-primary-700'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
      <main className="flex-1 p-6">
        {children}
      </main>
    </div>
  )
}
