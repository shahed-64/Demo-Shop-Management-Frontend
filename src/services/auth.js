import api from '@/services/api'

export const authService = {
  // Login
  async login(credentials) {
    const response = await api.post('/login', credentials)
    return response.data
  },

  // Get logged-in user
  async me() {
    const response = await api.get('/me')
    return response.data
  },

  // Logout
  async logout() {
    try {
      await api.post('/logout')
    } finally {
      // Always clear local login information
      localStorage.removeItem('shop_token')
      localStorage.removeItem('shop_user')

      sessionStorage.removeItem('shop_token')
      sessionStorage.removeItem('shop_user')
    }
  },
}