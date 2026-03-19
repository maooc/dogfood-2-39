import api from './axios'

export const postsApi = {
  getPosts: (params) => api.get('/posts', { params }),
  getAllPosts: (params) => api.get('/posts/all', { params }),
  getPost: (id) => api.get(`/posts/${id}`),
  getPostBySlug: (slug) => api.get(`/posts/slug/${slug}`),
  createPost: (data) => api.post('/posts', data),
  updatePost: (id, data) => api.put(`/posts/${id}`, data),
  deletePost: (id) => api.delete(`/posts/${id}`)
}
