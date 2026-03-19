import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { postsApi } from '../api/posts'
import { categoriesApi } from '../api/categories'
import { Calendar, User, Eye, Loader2, ArrowLeft } from 'lucide-react'

export function CategoryPage() {
  const { id } = useParams()
  const [posts, setPosts] = useState([])
  const [category, setCategory] = useState(null)
  const [loading, setLoading] = useState(true)
  const [pagination, setPagination] = useState({ total: 0, skip: 0, limit: 10 })

  useEffect(() => {
    fetchCategory()
    fetchPosts()
  }, [id, pagination.skip])

  const fetchCategory = async () => {
    try {
      const response = await categoriesApi.getCategory(id)
      setCategory(response.data)
    } catch (error) {
      console.error('获取分类失败:', error)
    }
  }

  const fetchPosts = async () => {
    try {
      const response = await postsApi.getPosts({
        skip: pagination.skip,
        limit: pagination.limit,
        category_id: id
      })
      setPosts(response.data.items)
      setPagination(prev => ({ ...prev, total: response.data.total }))
    } catch (error) {
      console.error('获取文章失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('zh-CN')
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
      </div>
    )
  }

  const totalPages = Math.ceil(pagination.total / pagination.limit)
  const currentPage = Math.floor(pagination.skip / pagination.limit) + 1

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* 返回按钮 */}
      <Link to="/" className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6">
        <ArrowLeft className="w-4 h-4" />
        返回首页
      </Link>

      {/* 分类标题 */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          {category?.name || '分类文章'}
        </h1>
        {category?.description && (
          <p className="text-gray-600">{category.description}</p>
        )}
      </div>

      {/* 文章列表 */}
      {posts.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          该分类下暂无文章
        </div>
      ) : (
        <div className="space-y-6">
          {posts.map((post) => (
            <article key={post.id} className="card p-6 hover:shadow-md transition-shadow">
              {post.cover_image && (
                <img
                  src={post.cover_image}
                  alt={post.title}
                  className="w-full h-48 object-cover rounded-lg mb-4"
                />
              )}
              <div className="flex items-center gap-4 text-sm text-gray-500 mb-3">
                <span className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  {formatDate(post.created_at)}
                </span>
                <span className="flex items-center gap-1">
                  <User className="w-4 h-4" />
                  {post.author.nickname || post.author.username}
                </span>
                <span className="flex items-center gap-1">
                  <Eye className="w-4 h-4" />
                  {post.view_count}
                </span>
              </div>
              <h2 className="text-xl font-bold mb-2">
                <Link to={`/post/${post.slug}`} className="hover:text-primary-600 transition-colors">
                  {post.title}
                </Link>
              </h2>
              <p className="text-gray-600 mb-4 line-clamp-2">
                {post.summary || post.content.substring(0, 200)}...
              </p>
              <Link
                to={`/post/${post.slug}`}
                className="text-primary-600 hover:text-primary-700 font-medium"
              >
                阅读更多 →
              </Link>
            </article>
          ))}
        </div>
      )}

      {/* 分页 */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-8">
          <button
            onClick={() => setPagination(prev => ({ ...prev, skip: prev.skip - prev.limit }))}
            disabled={pagination.skip === 0}
            className="px-4 py-2 border rounded-lg disabled:opacity-50 hover:bg-gray-50"
          >
            上一页
          </button>
          <span className="px-4 py-2">
            {currentPage} / {totalPages}
          </span>
          <button
            onClick={() => setPagination(prev => ({ ...prev, skip: prev.skip + prev.limit }))}
            disabled={pagination.skip + pagination.limit >= pagination.total}
            className="px-4 py-2 border rounded-lg disabled:opacity-50 hover:bg-gray-50"
          >
            下一页
          </button>
        </div>
      )}
    </div>
  )
}
