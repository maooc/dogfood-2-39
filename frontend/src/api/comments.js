import api from './axios'

export const commentsApi = {
  getComments: (postId) => api.get(`/comments/post/${postId}`),
  getAllComments: () => api.get('/comments'),
  createComment: (data) => api.post('/comments', data),
  updateComment: (id, data) => api.put(`/comments/${id}`, data),
  deleteComment: (id) => api.delete(`/comments/${id}`)
}
