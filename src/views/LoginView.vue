
<template>
  <div class="login-wrapper d-flex align-items-center justify-content-center min-vh-100 p-3">
    <div class="card login-card border-0 shadow-sm overflow-hidden w-100" style="max-width: 920px;">
      <div class="row g-0">

        <!-- Left Side: Branding -->
        <div class="col-md-5 d-none d-md-flex flex-column justify-content-between p-4 hero-side position-relative">
          <div class="d-flex align-items-center gap-2 logo-box">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2b2b2b" stroke-width="1.8">
              <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <path d="M16 10a4 4 0 0 1-8 0"></path>
            </svg>

            <span class="fw-semibold text-uppercase tracking-wide fs-7 text-dark">
              Fashion Stylist
            </span>
          </div>

          <div class="text-center my-3">
            <div class="arch-frame mx-auto mb-3">
              <img
                src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=600&q=80"
                alt="Fashion Model"
                class="img-fluid h-100 w-100 object-fit-cover"
              />
            </div>

            <h4 class="brand-title mb-1">Find your fashion's fit</h4>

            <p class="text-muted small mb-0 px-2">
              Discover curated styles made just for you.
            </p>
          </div>

          <div class="d-flex justify-content-between text-muted small px-2" style="font-size: 0.75rem;">
            <span>© 2026 Fashion Hub</span>
            <span>Minimal Collection</span>
          </div>
        </div>

        <!-- Right Side: Login Form -->
        <div class="col-md-7 p-4 p-md-5 d-flex flex-column justify-content-center form-side">

          <div class="mb-4 text-center text-md-start">
            <h2 class="form-title mb-1">Welcome Back</h2>

            <p class="text-muted small mb-0">
              Please enter your details to sign in.
            </p>
          </div>

          <form @submit.prevent="handleLogin">

            <!-- Email -->
            <div class="mb-3">
              <label
                class="form-label small text-uppercase text-muted fw-semibold"
                style="font-size: 0.7rem;"
              >
                Email Address
              </label>

              <input
                v-model.trim="form.email"
                type="email"
                class="form-control rounded-pill px-3 py-2 custom-input"
                placeholder="name@example.com"
                autocomplete="username"
                required
              />
            </div>

            <!-- Password -->
            <div class="mb-3">
              <div class="d-flex justify-content-between align-items-center">
                <label
                  class="form-label small text-uppercase text-muted fw-semibold"
                  style="font-size: 0.7rem;"
                >
                  Password
                </label>
              </div>

              <div class="input-group">
                <input
                  v-model="form.password"
                  :type="showPassword ? 'text' : 'password'"
                  class="form-control rounded-start-pill px-3 py-2 custom-input border-end-0"
                  placeholder="Enter your password"
                  autocomplete="current-password"
                  required
                />

                <button
                  type="button"
                  class="btn custom-input rounded-end-pill border-start-0 text-muted px-3"
                  @click="showPassword = !showPassword"
                >
                  <small>{{ showPassword ? 'Hide' : 'Show' }}</small>
                </button>
              </div>
            </div>

            <!-- Remember Me -->
            <div class="mb-4 form-check">
              <input
                v-model="form.remember"
                type="checkbox"
                class="form-check-input custom-checkbox"
                id="rememberCheck"
              />

              <label class="form-check-label small text-muted" for="rememberCheck">
                Remember me
              </label>
            </div>

            <!-- API Error -->
            <div v-if="errorMessage" class="alert alert-danger py-2 small" role="alert">
              {{ errorMessage }}
            </div>

            <!-- Success -->
            <div v-if="successMessage" class="alert alert-success py-2 small" role="status">
              {{ successMessage }}
            </div>

            <!-- Submit -->
            <button
              type="submit"
              class="btn btn-submit rounded-pill w-100 py-2 fw-medium shadow-sm mb-3 text-white"
              :disabled="loading"
            >
              <span
                v-if="loading"
                class="spinner-border spinner-border-sm me-2"
                aria-hidden="true"
              ></span>

              {{ loading ? 'Signing in...' : 'Sign In' }}
            </button>

          </form>

          <p class="text-center text-muted small mb-0">
            Secure access to your shop management system.
          </p>

        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import api, {
  saveAuth,
  getApiMode,
} from '@/services/api'

const router = useRouter()

const showPassword = ref(false)
const loading = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

const form = reactive({
  email: '',
  password: '',
  remember: false,
})

const getResponseData = response => {
  return response.data?.data || response.data
}

const handleLogin = async () => {
  errorMessage.value = ''
  successMessage.value = ''

  if (loading.value) return

  loading.value = true

  try {
    const response = await api.post('/login', {
      email: form.email,
      password: form.password,
    })

    const data = getResponseData(response)

    const token =
      data?.token ||
      data?.access_token

    const user = data?.user

    if (!token || !user) {
      throw new Error('Invalid login response from server.')
    }

    // Save authentication using the selected API mode.
    saveAuth(
      token,
      user,
      getApiMode(),
      form.remember
    )

    successMessage.value = 'Login successful! Redirecting...'

    const redirectPath = router.currentRoute.value.query.redirect

    await router.replace(
      typeof redirectPath === 'string' &&
      redirectPath.startsWith('/')
        ? redirectPath
        : '/'
    )

  } catch (error) {

    if (error.response?.status === 422) {
      errorMessage.value =
        error.response.data?.errors?.email?.[0] ||
        error.response.data?.message ||
        'Invalid email or password.'

    } else if (error.response?.status === 401) {
      errorMessage.value = 'Invalid email or password.'

    } else if (error.response) {
      errorMessage.value =
        error.response.data?.message ||
        'Unable to login. Please try again.'

    } else if (
      error.message === 'Invalid login response from server.'
    ) {
      errorMessage.value = error.message

    } else {
      errorMessage.value =
        'Cannot connect to the server. Please check your internet connection and backend.'
    }

  } finally {
    loading.value = false
  }
}
</script>
<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,400&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap');

.login-wrapper {
  background-color: #EBE6DD;
  font-family: 'Plus Jakarta Sans', sans-serif;
}

.login-card {
  background-color: #FAF8F5;
  border-radius: 16px;
  border: 1px solid #CCC3B4 !important;
}

.hero-side {
  background-color: #F4EFE6;
  border-right: 1px solid #CCC3B4;
}

.arch-frame {
  width: 150px;
  height: 210px;
  border-radius: 100px 100px 0 0;
  overflow: hidden;
  border: 2px solid #CCC3B4;
}

.brand-title {
  font-family: 'Cormorant Garamond', serif;
  color: #A85432;
  font-size: 1.5rem;
}

.form-title {
  font-family: 'Cormorant Garamond', serif;
  font-weight: 600;
  color: #2B2B2B;
  font-size: 1.8rem;
}

.custom-input {
  background-color: #EFEAE1 !important;
  border: 1px solid #D8D0C1 !important;
  font-size: 0.9rem;
}

.custom-input:focus {
  box-shadow: 0 0 0 0.2rem rgba(168, 84, 50, 0.15);
  border-color: #A85432 !important;
}

.btn-submit {
  background-color: #2B2B2B;
  border: none;
}

.btn-submit:hover {
  background-color: #1A1A1A;
}

.btn-submit:disabled {
  background-color: #555;
  cursor: not-allowed;
}

.custom-checkbox:checked {
  background-color: #A85432;
  border-color: #A85432;
}

.tracking-wide {
  letter-spacing: 1.5px;
}
</style>
