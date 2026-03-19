import api from './client'

export const commentApi = {
  getArticleComments: async (articleId, params = {}) => {
    const response = await api.get(`/comments/article/${articleId}`, { params })
    return response.data
  },

  getAdminComments: async (params = {}) => {
    const response = await api.get('/comments/admin', { params })
    return response.data
  },

  createComment: async (articleId, commentData) => {
    const response = await api.post(`/comments/article/${articleId}`, commentData)
    return response.data
  },

  deleteComment: async (id) => {
    const response = await api.delete(`/comments/${id}`)
    return response.data
  },

  approveComment: async (id) => {
    const response = await api.post(`/comments/${id}/approve`)
    return response.data
  },
}
