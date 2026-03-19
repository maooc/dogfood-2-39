import api from './axios'

export const tagsApi = {
  getTags: () => api.get('/tags'),
  getTag: (id) => api.get(`/tags/${id}`),
  createTag: (data) => api.post('/tags', data),
  updateTag: (id, data) => api.put(`/tags/${id}`, data),
  deleteTag: (id) => api.delete(`/tags/${id}`)
}
