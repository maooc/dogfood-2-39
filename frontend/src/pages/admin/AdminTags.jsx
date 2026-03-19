import { useState, useEffect } from 'react'
import { tagsApi } from '../../api/tags'
import { Plus, Edit, Trash2, Loader2, X, Check } from 'lucide-react'

export function AdminTags() {
  const [tags, setTags] = useState([])
  const [loading, setLoading] = useState(true)
  const [editingId, setEditingId] = useState(null)
  const [formData, setFormData] = useState({ name: '', slug: '' })
  const [isAdding, setIsAdding] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetchTags()
  }, [])

  const fetchTags = async () => {
    try {
      const response = await tagsApi.getTags()
      setTags(response.data)
    } catch (error) {
      console.error('获取标签失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (editingId) {
        await tagsApi.updateTag(editingId, formData)
      } else {
        await tagsApi.createTag(formData)
      }
      setFormData({ name: '', slug: '' })
      setEditingId(null)
      setIsAdding(false)
      fetchTags()
    } catch (error) {
      console.error('保存标签失败:', error)
      alert(error.message || '保存失败')
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (tag) => {
    setEditingId(tag.id)
    setFormData({
      name: tag.name,
      slug: tag.slug
    })
    setIsAdding(true)
  }

  const handleDelete = async (id) => {
    if (!confirm('确定要删除这个标签吗？')) return
    try {
      await tagsApi.deleteTag(id)
      fetchTags()
    } catch (error) {
      console.error('删除标签失败:', error)
    }
  }

  const handleCancel = () => {
    setEditingId(null)
    setFormData({ name: '', slug: '' })
    setIsAdding(false)
  }

  const generateSlug = (name) => {
    return name
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .substring(0, 30)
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
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">标签管理</h1>
        {!isAdding && (
          <button
            onClick={() => setIsAdding(true)}
            className="btn-primary flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            新建标签
          </button>
        )}
      </div>

      {/* 添加/编辑表单 */}
      {isAdding && (
        <div className="card p-6">
          <h2 className="text-lg font-bold mb-4">
            {editingId ? '编辑标签' : '新建标签'}
          </h2>
          <form onSubmit={handleSubmit} className="flex flex-wrap gap-4 items-end">
            <div className="flex-1 min-w-[200px]">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                名称 *
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({
                  ...formData,
                  name: e.target.value,
                  slug: editingId ? formData.slug : generateSlug(e.target.value)
                })}
                className="input"
                placeholder="标签名称"
              />
            </div>
            <div className="flex-1 min-w-[200px]">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                标识 (Slug) *
              </label>
              <input
                type="text"
                required
                value={formData.slug}
                onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                className="input"
                placeholder="tag-slug"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={saving}
                className="btn-primary flex items-center gap-2"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                {saving ? '保存中...' : '保存'}
              </button>
              <button
                type="button"
                onClick={handleCancel}
                className="btn-secondary flex items-center gap-2"
              >
                <X className="w-4 h-4" />
                取消
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 标签列表 */}
      <div className="card overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">名称</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">标识</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">文章数</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {tags.length === 0 ? (
              <tr>
                <td colSpan="4" className="px-6 py-12 text-center text-gray-500">
                  暂无标签
                </td>
              </tr>
            ) : (
              tags.map((tag) => (
                <tr key={tag.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <span className="px-3 py-1 bg-primary-50 text-primary-600 rounded-full text-sm">
                      {tag.name}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">{tag.slug}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{tag.post_count || 0}</td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleEdit(tag)}
                        className="p-2 text-gray-600 hover:text-blue-600"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(tag.id)}
                        className="p-2 text-gray-600 hover:text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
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
