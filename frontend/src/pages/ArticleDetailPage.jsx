import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { articleApi, commentApi } from '../api'
import { useAuth } from '../contexts'

export default function ArticleDetailPage() {
  const { id } = useParams()
  const { user, isAuthenticated } = useAuth()
  const [article, setArticle] = useState(null)
  const [comments, setComments] = useState([])
  const [loading, setLoading] = useState(true)
  const [commentText, setCommentText] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    loadArticle()
    loadComments()
  }, [id])

  const loadArticle = async () => {
    try {
      const data = await articleApi.getArticle(id)
      setArticle(data)
    } catch (error) {
      console.error('加载文章失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadComments = async () => {
    try {
      const data = await commentApi.getArticleComments(id)
      setComments(data.items)
    } catch (error) {
      console.error('加载评论失败:', error)
    }
  }

  const handleSubmitComment = async (e) => {
    e.preventDefault()
    if (!commentText.trim()) return

    setSubmitting(true)
    try {
      await commentApi.createComment(id, { content: commentText })
      setCommentText('')
      loadComments()
    } catch (error) {
      alert(error.response?.data?.detail || '评论失败')
    } finally {
      setSubmitting(false)
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (loading) {
    return <div className="text-center py-12">加载中...</div>
  }

  if (!article) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">文章不存在</p>
        <Link to="/" className="link mt-4 inline-block">返回首页</Link>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <article className="card">
        <header className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">{article.title}</h1>
          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
            <span>作者: {article.author?.username}</span>
            <span>发布于: {formatDate(article.published_at || article.created_at)}</span>
            <span>阅读: {article.view_count}</span>
          </div>
          {article.category && (
            <div className="mt-3">
              <span className="bg-gray-100 px-3 py-1 rounded text-sm">
                {article.category.name}
              </span>
            </div>
          )}
          {article.tags?.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {article.tags.map((tag) => (
                <span
                  key={tag.id}
                  className="text-sm bg-primary-50 text-primary-600 px-2 py-1 rounded"
                >
                  #{tag.name}
                </span>
              ))}
            </div>
          )}
        </header>

        {article.cover_image && (
          <img
            src={article.cover_image}
            alt={article.title}
            className="w-full h-64 object-cover rounded-lg mb-6"
          />
        )}

        <div className="prose max-w-none">
          <p className="whitespace-pre-wrap">{article.content}</p>
        </div>
      </article>

      <section className="mt-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">评论 ({comments.length})</h2>

        {isAuthenticated ? (
          <form onSubmit={handleSubmitComment} className="card mb-6">
            <textarea
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="写下你的评论..."
              rows={3}
              className="input-field mb-3"
            />
            <button
              type="submit"
              disabled={submitting || !commentText.trim()}
              className="btn-primary"
            >
              {submitting ? '提交中...' : '发表评论'}
            </button>
          </form>
        ) : (
          <div className="card mb-6 text-center text-gray-500">
            <Link to="/login" className="link">登录</Link> 后参与评论
          </div>
        )}

        <div className="space-y-4">
          {comments.map((comment) => (
            <div key={comment.id} className="card">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center text-primary-600 font-semibold">
                  {comment.user?.username?.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-gray-900">
                      {comment.user?.username}
                    </span>
                    <span className="text-sm text-gray-500">
                      {formatDate(comment.created_at)}
                    </span>
                  </div>
                  <p className="text-gray-700">{comment.content}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
