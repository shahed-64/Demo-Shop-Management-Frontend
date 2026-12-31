
import axios from 'axios'
import router from '../router'

// ========================================
// API CONFIGURATION
// ========================================

const LIVE_API = (
  import.meta.env.VITE_API_BASE_URL ||
  'https://demo.shop.shahedislam.xyz/api'
).replace(/\/+$/, '')

const isDesktop = Boolean(window.desktop?.isDesktop)

const LOCAL_API = (
  window.desktop?.localApiBaseURL ||
  'http://127.0.0.1:18765/api'
).replace(/\/+$/, '')

const api = axios.create({
  baseURL: isDesktop ? LOCAL_API : LIVE_API,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
  timeout: 30000,
})

// ========================================
// API MODE MANAGEMENT
// ========================================

const getSavedMode = () => {
  // Desktop always uses local SQLite backend.
  if (isDesktop) return 'offline'

  return 'online'
}

let activeMode = getSavedMode()

const saveMode = mode => {
  if (isDesktop) {
    activeMode = 'offline'
    localStorage.setItem('shop_api_mode', 'offline')
    sessionStorage.setItem('shop_api_mode', 'offline')
    return
  }

  activeMode = 'online'
}

const getApiMode = () => activeMode

// ========================================
// TOKEN MANAGEMENT
// ========================================

const getTokenKey = mode =>
  mode === 'offline'
    ? 'shop_offline_token'
    : 'shop_online_token'

const getStoredToken = mode => {
  if (!isDesktop) {
    return (
      localStorage.getItem('shop_token') ||
      sessionStorage.getItem('shop_token') ||
      null
    )
  }

  return (
    localStorage.getItem('shop_offline_token') ||
    sessionStorage.getItem('shop_offline_token') ||
    null
  )
}

const getToken = () => getStoredToken(activeMode)

// ========================================
// SAVE AUTHENTICATION
// ========================================

const saveAuth = (
  token,
  user,
  mode = activeMode,
  rememberMe = true
) => {
  if (!token) return

  const effectiveMode = isDesktop
    ? 'offline'
    : 'online'

  const storage = rememberMe
    ? localStorage
    : sessionStorage

  const otherStorage = rememberMe
    ? sessionStorage
    : localStorage

  const key = isDesktop
    ? 'shop_offline_token'
    : 'shop_online_token'

  otherStorage.removeItem(key)
  otherStorage.removeItem('shop_token')
  otherStorage.removeItem('shop_user')

  storage.setItem(key, token)
  storage.setItem('shop_token', token)

  if (user) {
    storage.setItem('shop_user', JSON.stringify(user))
  }

  saveMode(effectiveMode)
}

// ========================================
// CLEAR AUTHENTICATION
// ========================================

const clearAuth = () => {
  const keys = [
    'shop_offline_token',
    'shop_online_token',
    'shop_token',
    'shop_user',
  ]

  keys.forEach(key => {
    localStorage.removeItem(key)
    sessionStorage.removeItem(key)
  })

  if (isDesktop) {
    localStorage.setItem('shop_api_mode', 'offline')
    sessionStorage.setItem('shop_api_mode', 'offline')
    activeMode = 'offline'
  } else {
    activeMode = 'online'
  }
}

// ========================================
// INTERNET CONNECTION CHECK
// ========================================

let connectionCache = {
  status: null,
  checkedAt: 0,
  promise: null,
}

const checkInternet = async (force = false) => {
  if (!isDesktop) return true

  if (!navigator.onLine) return false

  const now = Date.now()

  if (
    !force &&
    connectionCache.status !== null &&
    now - connectionCache.checkedAt < 10000
  ) {
    return connectionCache.status
  }

  if (connectionCache.promise) {
    return connectionCache.promise
  }

  connectionCache.promise = (async () => {
    try {
      const response = await fetch(
        `${LIVE_API}/public/about`,
        {
          method: 'GET',
          cache: 'no-store',
          signal: AbortSignal.timeout(5000),
        }
      )

      connectionCache.status = response.ok
    } catch {
      connectionCache.status = false
    }

    connectionCache.checkedAt = Date.now()

    const result = connectionCache.status
    connectionCache.promise = null

    return result
  })()

  return connectionCache.promise
}

// ========================================
// LOGIN API MODE SELECTION
// ========================================

const selectLoginMode = async () => {
  if (isDesktop) {
    saveMode('offline')
    return 'offline'
  }

  activeMode = 'online'
  return 'online'
}

// ========================================
// REQUEST INTERCEPTOR
// ========================================

api.interceptors.request.use(
  async config => {
    const requestUrl = config.url || ''

    const isLoginRequest = /\/login\/?$/.test(requestUrl)

    if (isDesktop) {
      activeMode = 'offline'
    } else {
      activeMode = 'online'
    }

    const mode = isDesktop ? 'offline' : 'online'

    config._apiMode = mode

    config.baseURL = isDesktop
      ? LOCAL_API
      : LIVE_API

    // Login request must not send old token.
    const token = isLoginRequest
      ? null
      : getStoredToken(mode)

    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    } else {
      delete config.headers.Authorization
    }

    // Allow multipart/form-data boundary.
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type']
      delete config.headers['content-type']
    }

    return config
  },
  error => Promise.reject(error)
)

// ========================================
// RESPONSE INTERCEPTOR
// ========================================

api.interceptors.response.use(
  response => response,

  async error => {
    const config = error.config || {}
    const status = error.response?.status
    const requestUrl = config.url || ''

    const isLoginRequest = /\/login\/?$/.test(requestUrl)

    if (status === 401 && !isLoginRequest) {
      clearAuth()

      if (
        router.currentRoute.value.name !== 'LoginPageView'
      ) {
        await router.replace({
          name: 'LoginPageView',
          query: {
            redirect: router.currentRoute.value.fullPath,
          },
        })
      }
    }

    return Promise.reject(error)
  }
)

// ========================================
// EXPORTS
// ========================================

export {
  isDesktop,
  LIVE_API,
  LOCAL_API,

  getToken,
  getApiMode,

  saveMode,
  saveAuth,
  clearAuth,

  checkInternet,
  selectLoginMode,
}

export default api
