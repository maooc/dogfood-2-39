import { useState, useEffect } from 'react'
import { commentApi } from '../api'
import { AdminLayout } from '../layouts'

export default function AdminComments() {
  const [comments, setComments] = useState([])
  const [loading, setLoading] = useState(true)
  const [pagination, setPagination] = useState({
    page: 1,
    total_pages: 1,
    total: 0
  })

  useEffect(() => {
    loadComments()
  }, [pagination.page])

  const loadComments = async () => {
    setLoading(true)
    try {
      const data = await commentApi.getAdminComments({
        page: pagination.page,
        page_size: 10
      })
      setComments(data.items)
      setPagination(prev => ({
        ...prev,
        total_pages: data.total_pages,
        total: data.total
      }))
    } catch (error) {
      console.error('加载评论失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('确定要删除这条评论吗？')) return
    
    try {
      await commentApi.deleteComment(id)
      loadComments()
    } catch (error) {
      alert(error.response?.data?.detail || '删除失败')
    }
  }

  const handleApprove = async (id) => {
    try {
      await commentApi.approveComment(id)
      loadComments()
    } catch (error) {
      alert(error.response?.data?.detail || '操作失败')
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

  return (
    <AdminLayout>
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-6">评论管理</h1>

        {loading ? (
          <div className="text-center py-12">加载中...</div>
        ) : (
          <>
            <div className="space-y-4">
              {comments.map((comment) => (
                <div key={comment.id} className="bg-white rounded-lg shadow p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <span className="font-medium text-gray-900">
                        {comment.user?.username}
                      </span>
                      <span className="text-sm text-gray-500 ml-2">
                        {formatDate(comment.created_at)}
                      </span>
                    </div>
                    <span className={`px-2 py-1 text-xs rounded ${
                      comment.is_approved
                        ? 'bg-green-100 text-green-700'
                        : 'bg-yellow-100 text-yellow-700'
                    }`}>
                      {comment.is_approved ? '已审核' : '待审核'}
                    </span>
                  </div>
                  <p className="text-gray-700 mb-4">{comment.content}</p>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">
                      文章: {comment.article?.title}
                    </span>
                    <div className="space-x-2">
                      {!comment.is_approved && (
                        <button
                          onClick={() => handleApprove(comment.id)}
                          className="text-green-600 hover:text-green-900"
                        >
                          通过审核
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(comment.id)}
                        className="text-red-600 hover:text-red-900"
                      >
                        删除
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {pagination.total_pages > 1 && (
              <div className="flex justify-center gap-2 mt-6">
                <button
                  onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
                  disabled={pagination.page === 1}
                  className="btn-secondary disabled:opacity-50"
                >
                  上一页
                </button>
                <span className="px-4 py-2 text-gray-600">
                  {pagination.page} / {pagination.total_pages}
                </span>
                <button
                  onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
                  disabled={pagination.page === pagination.total_pages}
                  className="btn-secondary disabled:opacity-50"
                >
                  下一页
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </AdminLayout>
  )
}
