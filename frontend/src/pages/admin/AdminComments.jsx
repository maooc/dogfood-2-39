import { useState, useEffect } from 'react'
import { commentsApi } from '../../api/comments'
import { postsApi } from '../../api/posts'
import { Trash2, Loader2, MessageSquare, FileText, User } from 'lucide-react'

export function AdminComments() {
  const [comments, setComments] = useState([])
  const [posts, setPosts] = useState({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchComments()
  }, [])

  const fetchComments = async () => {
    try {
      const [commentsRes, postsRes] = await Promise.all([
        commentsApi.getAllComments(),
        postsApi.getAllPosts({ limit: 1000 })
      ])
      
      setComments(commentsRes.data)
      
      // 构建文章ID到标题的映射
      const postsMap = {}
      postsRes.data.items.forEach(post => {
        postsMap[post.id] = post
      })
      setPosts(postsMap)
    } catch (error) {
      console.error('获取评论失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('确定要删除这条评论吗？')) return
    try {
      await commentsApi.deleteComment(id)
      fetchComments()
    } catch (error) {
      console.error('删除评论失败:', error)
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('zh-CN')
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">评论管理</h1>

      {/* 评论列表 */}
      <div className="card overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">评论内容</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">评论者</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">文章</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">时间</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {comments.length === 0 ? (
              <tr>
                <td colSpan="5" className="px-6 py-12 text-center text-gray-500">
                  暂无评论
                </td>
              </tr>
            ) : (
              comments.map((comment) => (
                <tr key={comment.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="max-w-md">
                      <p className="text-gray-900 line-clamp-2">{comment.content}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                        <User className="w-4 h-4 text-primary-600" />
                      </div>
                      <span className="text-sm text-gray-700">
                        {comment.author?.nickname || comment.author?.username || comment.author_name || '匿名用户'}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <FileText className="w-4 h-4" />
                      <span className="truncate max-w-[150px]">
                        {posts[comment.post_id]?.title || `文章 #${comment.post_id}`}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {formatDate(comment.created_at)}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => handleDelete(comment.id)}
                      className="p-2 text-gray-600 hover:text-red-600"
                      title="删除"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
