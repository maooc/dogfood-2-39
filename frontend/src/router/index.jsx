import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from '../contexts'
import { MainLayout, AdminLayout } from '../layouts'
import {
  HomePage,
  LoginPage,
  RegisterPage,
  ArticleDetailPage,
  CategoryPage,
  ProfilePage,
  AdminDashboard,
  AdminArticles,
  AdminCategories,
  AdminTags,
  AdminComments,
  ArticleEditor
} from '../pages'

function PrivateRoute({ children }) {
  const { isAuthenticated, loading } = useAuth()
  
  if (loading) {
    return <div className="flex justify-center items-center min-h-screen">加载中...</div>
  }
  
  return isAuthenticated ? children : <Navigate to="/login" replace />
}

function AdminRoute({ children }) {
  const { isAdmin, loading } = useAuth()
  
  if (loading) {
    return <div className="flex justify-center items-center min-h-screen">加载中...</div>
  }
  
  return isAdmin ? children : <Navigate to="/" replace />
}

function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/articles/:id" element={<ArticleDetailPage />} />
        <Route path="/categories" element={<CategoryPage />} />
        <Route
          path="/profile"
          element={
            <PrivateRoute>
              <ProfilePage />
            </PrivateRoute>
          }
        />
      </Route>
      
      <Route
        path="/admin"
        element={
          <AdminRoute>
            <AdminLayout children={null} />
          </AdminRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="articles" element={<AdminArticles />} />
        <Route path="articles/new" element={<ArticleEditor />} />
        <Route path="articles/:id/edit" element={<ArticleEditor />} />
        <Route path="categories" element={<AdminCategories />} />
        <Route path="tags" element={<AdminTags />} />
        <Route path="comments" element={<AdminComments />} />
      </Route>
      
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function Router() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}
