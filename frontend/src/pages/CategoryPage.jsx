import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { categoryApi, articleApi } from '../api'

export default function CategoryPage() {
  const [categories, setCategories] = useState([])
  const [selectedCategory, setSelectedCategory] = useState(null)
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadCategories()
  }, [])

  useEffect(() => {
    if (selectedCategory) {
      loadArticlesByCategory()
    }
  }, [selectedCategory])

  const loadCategories = async () => {
    try {
      const data = await categoryApi.getCategories()
      setCategories(data)
    } catch (error) {
      console.error('加载分类失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadArticlesByCategory = async () => {
    try {
      const data = await articleApi.getArticles({ category_id: selectedCategory.id })
      setArticles(data.items)
    } catch (error) {
      console.error('加载文章失败:', error)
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
    return <div className="text-center py-12">加载中...</div>
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">文章分类</h1>

      <div className="flex flex-col lg:flex-row gap-8">
        <aside className="w-full lg:w-64">
          <div className="card">
            <h2 className="font-semibold text-gray-900 mb-4">所有分类</h2>
            <ul className="space-y-2">
              {categories.map((category) => (
                <li key={category.id}>
                  <button
                    onClick={() => setSelectedCategory(category)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                      selectedCategory?.id === category.id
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
        </aside>

        <main className="flex-1">
          {selectedCategory ? (
            <>
              <div className="mb-6">
                <h2 className="text-xl font-semibold text-gray-900">
                  {selectedCategory.name}
                </h2>
                {selectedCategory.description && (
                  <p className="text-gray-600 mt-1">{selectedCategory.description}</p>
                )}
              </div>

              {articles.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  该分类下暂无文章
                </div>
              ) : (
                <div className="space-y-4">
                  {articles.map((article) => (
                    <article key={article.id} className="card hover:shadow-lg transition-shadow">
                      <Link to={`/articles/${article.id}`}>
                        <h3 className="text-lg font-semibold text-gray-900 hover:text-primary-600">
                          {article.title}
                        </h3>
                      </Link>
                      {article.summary && (
                        <p className="text-gray-600 mt-2 line-clamp-2">{article.summary}</p>
                      )}
                      <div className="flex items-center gap-4 mt-3 text-sm text-gray-500">
                        <span>{article.author?.username}</span>
                        <span>{formatDate(article.published_at || article.created_at)}</span>
                        <span>阅读: {article.view_count}</span>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-12 text-gray-500">
              请选择一个分类查看文章
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
