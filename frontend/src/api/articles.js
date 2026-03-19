import api from './client'

export const articleApi = {
  getArticles: async (params = {}) => {
    const response = await api.get('/articles/', { params })
    return response.data
  },

  getAdminArticles: async (params = {}) => {
    const response = await api.get('/articles/admin', { params })
    return response.data
  },

  getArticle: async (id) => {
    const response = await api.get(`/articles/${id}`)
    return response.data
  },

  createArticle: async (articleData) => {
    const response = await api.post('/articles/', articleData)
    return response.data
  },

  updateArticle: async (id, articleData) => {
    const response = await api.put(`/articles/${id}`, articleData)
    return response.data
  },

  deleteArticle: async (id) => {
    const response = await api.delete(`/articles/${id}`)
    return response.data
  },

  publishArticle: async (id) => {
    const response = await api.post(`/articles/${id}/publish`)
    return response.data
  },

  unpublishArticle: async (id) => {
    const response = await api.post(`/articles/${id}/unpublish`)
    return response.data
  },
}
