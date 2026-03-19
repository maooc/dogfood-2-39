import { createBrowserRouter, Navigate } from 'react-router-dom'
import { MainLayout } from '../layouts/MainLayout'
import { AdminLayout } from '../layouts/AdminLayout'
import { AuthLayout } from '../layouts/AuthLayout'

// 页面导入
import { HomePage } from '../pages/HomePage'
import { PostDetailPage } from '../pages/PostDetailPage'
import { CategoryPage } from '../pages/CategoryPage'
import { ProfilePage } from '../pages/ProfilePage'
import { LoginPage } from '../pages/LoginPage'
import { RegisterPage } from '../pages/RegisterPage'
import { AdminDashboard } from '../pages/admin/AdminDashboard'
import { AdminPosts } from '../pages/admin/AdminPosts'
import { AdminPostEdit } from '../pages/admin/AdminPostEdit'
import { AdminCategories } from '../pages/admin/AdminCategories'
import { AdminTags } from '../pages/admin/AdminTags'
import { AdminComments } from '../pages/admin/AdminComments'

// 路由守卫组件
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('token')
  if (!token) {
    return <Navigate to="/login" replace />
  }
  return children
}

const AdminRoute = ({ children }) => {
  const token = localStorage.getItem('token')
  const user = JSON.parse(localStorage.getItem('user') || '{}')
  if (!token) {
    return <Navigate to="/login" replace />
  }
  return children
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'post/:slug', element: <PostDetailPage /> },
      { path: 'category/:id', element: <CategoryPage /> },
      {
        path: 'profile',
        element: (
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        )
      }
    ]
  },
  {
    path: '/',
    element: <AuthLayout />,
    children: [
      { path: 'login', element: <LoginPage /> },
      { path: 'register', element: <RegisterPage /> }
    ]
  },
  {
    path: '/admin',
    element: (
      <AdminRoute>
        <AdminLayout />
      </AdminRoute>
    ),
    children: [
      { index: true, element: <AdminDashboard /> },
      { path: 'posts', element: <AdminPosts /> },
      { path: 'posts/new', element: <AdminPostEdit /> },
      { path: 'posts/edit/:id', element: <AdminPostEdit /> },
      { path: 'categories', element: <AdminCategories /> },
      { path: 'tags', element: <AdminTags /> },
      { path: 'comments', element: <AdminComments /> }
    ]
  }
])
