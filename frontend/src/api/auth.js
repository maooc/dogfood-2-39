import api from './index'

export const login = (username, password) => {
  return api.post('/auth/login', 
    `username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}`,
    {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      }
    }
  )
}

export const register = (userData) => {
  return api.post('/auth/register', userData)
}

export const getUserInfo = () => {
  return api.get('/users/me')
}

export const updateUserInfo = (userData) => {
  return api.put('/users/me', userData)
}
