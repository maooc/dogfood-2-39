import { useState, useEffect } from 'react'
import { postsApi } from '../../api/posts'
import { categoriesApi } from '../../api/categories'
import { tagsApi } from '../../api/tags'
import { commentsApi } from '../../api/comments'
import { FileText, FolderOpen, Tags, MessageSquare, Eye, TrendingUp } from 'lucide-react'

export function AdminDashboard() {
  const [stats, setStats] = useState({
    posts: 0,
    categories: 0,
    tags: 0,
    comments: 0,
    views: 0
  })
  const [recentPosts, setRecentPosts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const [postsRes, categoriesRes, tagsRes, commentsRes] = await Promise.all([
        postsApi.getAllPosts({ limit: 5 }),
        categoriesApi.getCategories(),
        tagsApi.getTags(),
        commentsApi.getAllComments()
      ])

      const posts = postsRes.data.items
      const totalViews = posts.reduce((sum, post) => sum + post.view_count, 0)

      setStats({
        posts: postsRes.data.total,
        categories: categoriesRes.data.length,
        tags: tagsRes.data.length,
        comments: commentsRes.data.length,
        views: totalViews
      })
      setRecentPosts(posts)
    } catch (error) {
      console.error('获取统计数据失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const statCards = [
    { label: '文章总数', value: stats.posts, icon: FileText, color: 'bg-blue-500' },
    { label: '分类数量', value: stats.categories, icon: FolderOpen, color: 'bg-green-500' },
    { label: '标签数量', value: stats.tags, icon: Tags, color: 'bg-yellow-500' },
    { label: '评论数量', value: stats.comments, icon: MessageSquare, color: 'bg-purple-500' },
    { label: '总阅读量', value: stats.views, icon: Eye, color: 'bg-pink-500' }
  ]

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('zh-CN')
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">仪表盘</h1>

      {/* 统计卡片 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon
          return (
            <div key={card.label} className="card p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">{card.label}</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">{card.value}</p>
                </div>
                <div className={`${card.color} p-3 rounded-lg`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* 最近文章 */}
      <div className="card">
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-900">最近文章</h2>
        </div>
        <div className="divide-y divide-gray-100">
          {recentPosts.length === 0 ? (
            <div className="p-6 text-center text-gray-500">暂无文章</div>
          ) : (
            recentPosts.map((post) => (
              <div key={post.id} className="p-6 flex items-center justify-between hover:bg-gray-50">
                <div className="flex-1">
                  <h3 className="font-medium text-gray-900">{post.title}</h3>
                  <div className="flex items-center gap-4 mt-1 text-sm text-gray-500">
                    <span>{formatDate(post.created_at)}</span>
                    <span className="flex items-center gap-1">
                      <Eye className="w-4 h-4" />
                      {post.view_count}
                    </span>
                    <span className={`px-2 py-0.5 rounded text-xs ${
                      post.is_published
                        ? 'bg-green-100 text-green-700'
                        : 'bg-yellow-100 text-yellow-700'
                    }`}>
                      {post.is_published ? '已发布' : '草稿'}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
