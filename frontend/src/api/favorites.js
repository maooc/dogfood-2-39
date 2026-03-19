import api from './index'

export const getFavorites = () => {
  return api.get('/favorites')
}

export const addFavorite = (noteId) => {
  return api.post('/favorites', { note_id: noteId })
}

export const removeFavorite = (noteId) => {
  return api.delete(`/favorites/${noteId}`)
}
