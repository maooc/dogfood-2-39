import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { articleApi, categoryApi, tagApi } from '../api'

export default function HomePage() {
  const [articles, setArticles] = useState([])
  const [categories, setCategories] = useState([])
  const [tags, setTags] = useState([])
  const [loading, setLoading] = useState(true)
  const [pagination, setPagination] = useState({
    page: 1,
    total_pages: 1,
    total: 0
  })
  const [filters, setFilters] = useState({
    search: '',
    category_id: null,
    tag_id: null
  })

  useEffect(() => {
    loadData()
    loadSidebarData()
  }, [filters, pagination.page])

  const loadData = async () => {
    setLoading(true)
    try {
      const params = {
        page: pagination.page,
        page_size: 10,
        ...(filters.search && { search: filters.search }),
        ...(filters.category_id && { category_id: filters.category_id }),
        ...(filters.tag_id && { tag_id: filters.tag_id })
      }
      const data = await articleApi.getArticles(params)
      setArticles(data.items)
      setPagination(prev => ({
        ...prev,
        total_pages: data.total_pages,
        total: data.total
      }))
    } catch (error) {
      console.error('加载文章失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadSidebarData = async () => {
    try {
      const [categoriesData, tagsData] = await Promise.all([
        categoryApi.getCategories(),
        tagApi.getTags()
      ])
      setCategories(categoriesData)
      setTags(tagsData)
    } catch (error) {
      console.error('加载侧边栏数据失败:', error)
    }
  }

  const handleSearch = (e) => {
    e.preventDefault()
    setPagination(prev => ({ ...prev, page: 1 }))
    loadData()
  }

  const handleCategoryFilter = (categoryId) => {
    setFilters(prev => ({
      ...prev,
      category_id: categoryId === prev.category_id ? null : categoryId
    }))
    setPagination(prev => ({ ...prev, page: 1 }))
  }

  const handleTagFilter = (tagId) => {
    setFilters(prev => ({
      ...prev,
      tag_id: tagId === prev.tag_id ? null : tagId
    }))
    setPagination(prev => ({ ...prev, page: 1 }))
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col lg:flex-row gap-8">
        <div className="flex-1">
          <form onSubmit={handleSearch} className="mb-6">
            <div className="flex gap-2">
              <input
                type="text"
                value={filters.search}
                onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                placeholder="搜索文章..."
                className="input-field"
              />
              <button type="submit" className="btn-primary">
                搜索
              </button>
            </div>
          </form>

          {loading ? (
            <div className="text-center py-12">加载中...</div>
          ) : articles.length === 0 ? (
            <div className="text-center py-12 text-gray-500">暂无文章</div>
          ) : (
            <div className="space-y-6">
              {articles.map((article) => (
                <article key={article.id} className="card hover:shadow-lg transition-shadow">
                  <Link to={`/articles/${article.id}`}>
                    <h2 className="text-xl font-semibold text-gray-900 hover:text-primary-600 mb-2">
                      {article.title}
                    </h2>
                  </Link>
                  {article.summary && (
                    <p className="text-gray-600 mb-4 line-clamp-2">{article.summary}</p>
                  )}
                  <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                    <span>作者: {article.author?.username}</span>
                    <span>发布于: {formatDate(article.published_at || article.created_at)}</span>
                    <span>阅读: {article.view_count}</span>
                    {article.category && (
                      <span className="bg-gray-100 px-2 py-1 rounded">
                        {article.category.name}
                      </span>
                    )}
                  </div>
                  {article.tags?.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-3">
                      {article.tags.map((tag) => (
                        <span
                          key={tag.id}
                          className="text-xs bg-primary-50 text-primary-600 px-2 py-1 rounded cursor-pointer hover:bg-primary-100"
                          onClick={() => handleTagFilter(tag.id)}
                        >
                          #{tag.name}
                        </span>
                      ))}
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}

          {pagination.total_pages > 1 && (
            <div className="flex justify-center gap-2 mt-8">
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
        </div>

        <aside className="w-full lg:w-64 space-y-6">
          <div className="card">
            <h3 className="font-semibold text-gray-900 mb-4">分类</h3>
            <ul className="space-y-2">
              {categories.map((category) => (
                <li key={category.id}>
                  <button
                    onClick={() => handleCategoryFilter(category.id)}
                    className={`w-full text-left px-2 py-1 rounded text-sm transition-colors ${
                      filters.category_id === category.id
                        ? 'bg-primary-100 text-primary-700'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    {category.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="card">
            <h3 className="font-semibold text-gray-900 mb-4">热门标签</h3>
            <div className="flex flex-wrap gap-2">
              {tags.map((tag) => (
                <button
                  key={tag.id}
                  onClick={() => handleTagFilter(tag.id)}
                  className={`text-sm px-2 py-1 rounded transition-colors ${
                    filters.tag_id === tag.id
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {tag.name}
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
