import { useState, useEffect } from 'react'
import { useAuth } from '../contexts'
import { articleApi } from '../api'
import { Link } from 'react-router-dom'

export default function ProfilePage() {
  const { user } = useAuth()
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadUserArticles()
  }, [])

  const loadUserArticles = async () => {
    try {
      const data = await articleApi.getArticles()
      const userArticles = data.items.filter(a => a.author_id === user.id)
      setArticles(userArticles)
    } catch (error) {
      console.error('加载文章失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="card mb-8">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center text-primary-600 text-2xl font-bold">
            {user?.username?.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{user?.username}</h1>
            <p className="text-gray-600">{user?.email}</p>
            <p className="text-sm text-gray-500 mt-1">
              注册于 {formatDate(user?.created_at)}
            </p>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold text-gray-900">我的文章</h2>
          {user?.is_admin && (
            <Link to="/admin/articles/new" className="btn-primary text-sm">
              写文章
            </Link>
          )}
        </div>

        {loading ? (
          <div className="text-center py-8">加载中...</div>
        ) : articles.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            暂无文章
          </div>
        ) : (
          <div className="space-y-4">
            {articles.map((article) => (
              <div key={article.id} className="border rounded-lg p-4 hover:bg-gray-50">
                <Link
                  to={`/articles/${article.id}`}
                  className="text-lg font-medium text-gray-900 hover:text-primary-600"
                >
                  {article.title}
                </Link>
                <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                  <span className={`px-2 py-1 rounded ${
                    article.is_published
                      ? 'bg-green-100 text-green-700'
                      : 'bg-yellow-100 text-yellow-700'
                  }`}>
                    {article.is_published ? '已发布' : '草稿'}
                  </span>
                  <span>{formatDate(article.created_at)}</span>
                  <span>阅读: {article.view_count}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
