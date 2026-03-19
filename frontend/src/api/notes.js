import api from './index'

export const getNotes = (params = {}) => {
  return api.get('/notes', { params })
}

export const getNote = (id) => {
  return api.get(`/notes/${id}`)
}

export const createNote = (data) => {
  return api.post('/notes', data)
}

export const updateNote = (id, data) => {
  return api.put(`/notes/${id}`, data)
}

export const deleteNote = (id) => {
  return api.delete(`/notes/${id}`)
}

export const getPublicNotes = (params = {}) => {
  return api.get('/public/notes', { params })
}

export const getPublicNote = (id) => {
  return api.get(`/public/notes/${id}`)
}
