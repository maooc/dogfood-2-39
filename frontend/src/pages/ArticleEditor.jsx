import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { articleApi, categoryApi, tagApi } from '../api'
import { AdminLayout } from '../layouts'

export default function ArticleEditor() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [categories, setCategories] = useState([])
  const [tags, setTags] = useState([])
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    summary: '',
    cover_image: '',
    category_id: '',
    tag_ids: []
  })

  useEffect(() => {
    loadOptions()
    if (id) {
      loadArticle()
    }
  }, [id])

  const loadOptions = async () => {
    try {
      const [categoriesData, tagsData] = await Promise.all([
        categoryApi.getCategories(),
        tagApi.getTags()
      ])
      setCategories(categoriesData)
      setTags(tagsData)
    } catch (error) {
      console.error('加载选项失败:', error)
    }
  }

  const loadArticle = async () => {
    setLoading(true)
    try {
      const article = await articleApi.getArticle(id)
      setFormData({
        title: article.title,
        content: article.content,
        summary: article.summary || '',
        cover_image: article.cover_image || '',
        category_id: article.category_id || '',
        tag_ids: article.tags?.map(t => t.id) || []
      })
    } catch (error) {
      console.error('加载文章失败:', error)
      alert('加载文章失败')
      navigate('/admin/articles')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!formData.title.trim() || !formData.content.trim()) {
      alert('请填写标题和内容')
      return
    }

    setLoading(true)
    try {
      const submitData = {
        ...formData,
        category_id: formData.category_id ? parseInt(formData.category_id) : null,
        tag_ids: formData.tag_ids
      }

      if (id) {
        await articleApi.updateArticle(id, submitData)
        alert('更新成功')
      } else {
        await articleApi.createArticle(submitData)
        alert('创建成功')
      }
      navigate('/admin/articles')
    } catch (error) {
      alert(error.response?.data?.detail || '操作失败')
    } finally {
      setLoading(false)
    }
  }

  const handleTagChange = (tagId) => {
    setFormData(prev => ({
      ...prev,
      tag_ids: prev.tag_ids.includes(tagId)
        ? prev.tag_ids.filter(id => id !== tagId)
        : [...prev.tag_ids, tagId]
    }))
  }

  if (loading && id) {
    return (
      <AdminLayout>
        <div className="text-center py-12">加载中...</div>
      </AdminLayout>
    )
  }

  return (
    <AdminLayout>
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-6">
          {id ? '编辑文章' : '写文章'}
        </h1>

        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6">
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                标题 *
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                required
                className="input-field"
                placeholder="请输入文章标题"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                摘要
              </label>
              <textarea
                value={formData.summary}
                onChange={(e) => setFormData(prev => ({ ...prev, summary: e.target.value }))}
                rows={2}
                className="input-field"
                placeholder="文章摘要（可选）"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                内容 *
              </label>
              <textarea
                value={formData.content}
                onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
                rows={15}
                required
                className="input-field font-mono"
                placeholder="请输入文章内容"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                封面图片
              </label>
              <input
                type="url"
                value={formData.cover_image}
                onChange={(e) => setFormData(prev => ({ ...prev, cover_image: e.target.value }))}
                className="input-field"
                placeholder="封面图片URL（可选）"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                分类
              </label>
              <select
                value={formData.category_id}
                onChange={(e) => setFormData(prev => ({ ...prev, category_id: e.target.value }))}
                className="input-field"
              >
                <option value="">选择分类</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                标签
              </label>
              <div className="flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <button
                    key={tag.id}
                    type="button"
                    onClick={() => handleTagChange(tag.id)}
                    className={`px-3 py-1 rounded-full text-sm transition-colors ${
                      formData.tag_ids.includes(tag.id)
                        ? 'bg-primary-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {tag.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-4">
              <button
                type="submit"
                disabled={loading}
                className="btn-primary"
              >
                {loading ? '保存中...' : '保存'}
              </button>
              <button
                type="button"
                onClick={() => navigate('/admin/articles')}
                className="btn-secondary"
              >
                取消
              </button>
            </div>
          </div>
        </form>
      </div>
    </AdminLayout>
  )
}
