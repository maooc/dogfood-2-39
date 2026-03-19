import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { postsApi } from '../api/posts'
import { commentsApi } from '../api/comments'
import { Calendar, User, Eye, Folder, Tag, MessageCircle, Loader2 } from 'lucide-react'

export function PostDetailPage() {
  const { slug } = useParams()
  const [post, setPost] = useState(null)
  const [comments, setComments] = useState([])
  const [loading, setLoading] = useState(true)
  const [commentForm, setCommentForm] = useState({ content: '' })
  const [submitting, setSubmitting] = useState(false)
  const user = JSON.parse(localStorage.getItem('user') || 'null')

  useEffect(() => {
    fetchPost()
  }, [slug])

  const fetchPost = async () => {
    try {
      const response = await postsApi.getPostBySlug(slug)
      setPost(response.data)
      fetchComments(response.data.id)
    } catch (error) {
      console.error('获取文章失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchComments = async (postId) => {
    try {
      const response = await commentsApi.getComments(postId)
      setComments(response.data)
    } catch (error) {
      console.error('获取评论失败:', error)
    }
  }

  const handleSubmitComment = async (e) => {
    e.preventDefault()
    if (!commentForm.content.trim()) return

    setSubmitting(true)
    try {
      await commentsApi.createComment({
        post_id: post.id,
        content: commentForm.content
      })
      setCommentForm({ content: '' })
      fetchComments(post.id)
    } catch (error) {
      console.error('发表评论失败:', error)
    } finally {
      setSubmitting(false)
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
      </div>
    )
  }

  if (!post) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">文章不存在</h1>
        <Link to="/" className="link">返回首页</Link>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <article className="card p-8 mb-8">
        {/* 文章头部 */}
        <header className="mb-8">
          <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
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
              {post.view_count} 阅读
            </span>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-4">{post.title}</h1>
          <div className="flex items-center gap-2 flex-wrap">
            {post.category && (
              <Link
                to={`/category/${post.category.id}`}
                className="flex items-center gap-1 px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-sm hover:bg-gray-200"
              >
                <Folder className="w-3 h-3" />
                {post.category.name}
              </Link>
            )}
            {post.tags.map((tag) => (
              <span
                key={tag.id}
                className="flex items-center gap-1 px-3 py-1 bg-primary-50 text-primary-600 rounded-full text-sm"
              >
                <Tag className="w-3 h-3" />
                {tag.name}
              </span>
            ))}
          </div>
        </header>

        {/* 封面图 */}
        {post.cover_image && (
          <img
            src={post.cover_image}
            alt={post.title}
            className="w-full h-64 object-cover rounded-lg mb-8"
          />
        )}

        {/* 文章内容 */}
        <div className="prose prose-lg max-w-none">
          {post.content.split('\n').map((paragraph, index) => (
            <p key={index} className="mb-4 text-gray-700 leading-relaxed">
              {paragraph}
            </p>
          ))}
        </div>
      </article>

      {/* 评论区 */}
      <div className="card p-8">
        <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
          <MessageCircle className="w-5 h-5" />
          评论 ({comments.length})
        </h2>

        {/* 评论表单 */}
        {user ? (
          <form onSubmit={handleSubmitComment} className="mb-8">
            <textarea
              value={commentForm.content}
              onChange={(e) => setCommentForm({ content: e.target.value })}
              placeholder="写下你的评论..."
              rows={4}
              className="input resize-none"
              required
            />
            <div className="mt-3 flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="btn-primary"
              >
                {submitting ? '提交中...' : '发表评论'}
              </button>
            </div>
          </form>
        ) : (
          <div className="mb-8 p-4 bg-gray-50 rounded-lg text-center">
            <p className="text-gray-600">
              请 <Link to="/login" className="link">登录</Link> 后发表评论
            </p>
          </div>
        )}

        {/* 评论列表 */}
        <div className="space-y-6">
          {comments.length === 0 ? (
            <p className="text-gray-500 text-center py-8">暂无评论，快来抢沙发吧！</p>
          ) : (
            comments.map((comment) => (
              <div key={comment.id} className="border-b border-gray-100 pb-6 last:border-0">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                    <span className="text-primary-600 font-medium">
                      {(comment.author?.nickname || comment.author?.username || comment.author_name || '匿名')[0]}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium">
                      {comment.author?.nickname || comment.author?.username || comment.author_name || '匿名用户'}
                    </p>
                    <p className="text-sm text-gray-500">{formatDate(comment.created_at)}</p>
                  </div>
                </div>
                <p className="text-gray-700 ml-13">{comment.content}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
