import { useState, useEffect } from 'react'
import { articleApi, categoryApi, tagApi, commentApi } from '../api'
import { AdminLayout } from '../layouts'

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    articles: 0,
    categories: 0,
    tags: 0,
    comments: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadStats()
  }, [])

  const loadStats = async () => {
    try {
      const [articlesData, categoriesData, tagsData, commentsData] = await Promise.all([
        articleApi.getAdminArticles({ page: 1, page_size: 1 }),
        categoryApi.getCategories(),
        tagApi.getTags(),
        commentApi.getAdminComments({ page: 1, page_size: 1 })
      ])
      setStats({
        articles: articlesData.total,
        categories: categoriesData.length,
        tags: tagsData.length,
        comments: commentsData.total
      })
    } catch (error) {
      console.error('加载统计数据失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const statCards = [
    { title: '文章总数', value: stats.articles, color: 'bg-blue-500' },
    { title: '分类数量', value: stats.categories, color: 'bg-green-500' },
    { title: '标签数量', value: stats.tags, color: 'bg-purple-500' },
    { title: '评论数量', value: stats.comments, color: 'bg-orange-500' }
  ]

  if (loading) {
    return (
      <AdminLayout>
        <div className="text-center py-12">加载中...</div>
      </AdminLayout>
    )
  }

  return (
    <AdminLayout>
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-6">仪表盘</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {statCards.map((stat, index) => (
            <div key={index} className="bg-white rounded-lg shadow p-6">
              <div className={`w-12 h-12 ${stat.color} rounded-lg flex items-center justify-center mb-4`}>
                <span className="text-white text-xl font-bold">{stat.value}</span>
              </div>
              <h3 className="text-gray-600 text-sm">{stat.title}</h3>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">快捷操作</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <a
              href="/admin/articles/new"
              className="bg-primary-50 text-primary-700 p-4 rounded-lg text-center hover:bg-primary-100 transition-colors"
            >
              写文章
            </a>
            <a
              href="/admin/categories"
              className="bg-green-50 text-green-700 p-4 rounded-lg text-center hover:bg-green-100 transition-colors"
            >
              管理分类
            </a>
            <a
              href="/admin/tags"
              className="bg-purple-50 text-purple-700 p-4 rounded-lg text-center hover:bg-purple-100 transition-colors"
            >
              管理标签
            </a>
            <a
              href="/admin/comments"
              className="bg-orange-50 text-orange-700 p-4 rounded-lg text-center hover:bg-orange-100 transition-colors"
            >
              管理评论
            </a>
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}
