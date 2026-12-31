
<template>
  <div class="app-layout">
    <SidebarMenuView />

    <main class="main-content">
      <div class="container-fluid p-4">
        <div class="card border-0 shadow-sm p-4" style="max-width: 650px;">
          <div class="mb-4">
            <h3 class="mb-1">Change Password</h3>
            <p class="text-muted mb-0">
              Update your account password.
            </p>
          </div>

          <form @submit.prevent="changePassword">
            <div class="mb-3">
              <label class="form-label">Current Password</label>
              <input
                v-model="form.current_password"
                type="password"
                class="form-control"
                placeholder="Enter current password"
                required
              />
            </div>

            <div class="mb-3">
              <label class="form-label">New Password</label>
              <input
                v-model="form.password"
                type="password"
                class="form-control"
                placeholder="Enter new password"
                minlength="8"
                required
              />
            </div>

            <div class="mb-3">
              <label class="form-label">Confirm New Password</label>
              <input
                v-model="form.password_confirmation"
                type="password"
                class="form-control"
                placeholder="Confirm new password"
                required
              />
            </div>

            <div v-if="message" class="alert alert-success">
              {{ message }}
            </div>

            <div v-if="error" class="alert alert-danger">
              {{ error }}
            </div>

            <button
              type="submit"
              class="btn btn-primary"
              :disabled="loading"
            >
              {{ loading ? 'Updating...' : 'Update Password' }}
            </button>
          </form>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import api from '@/services/api'
import SidebarMenuView from './SidebarMenuView.vue'

const loading = ref(false)
const message = ref('')
const error = ref('')

const form = reactive({
  current_password: '',
  password: '',
  password_confirmation: '',
})

async function changePassword() {
  message.value = ''
  error.value = ''

  const newPassword = String(form.password ?? '').trim()
  const confirmPassword = String(form.password_confirmation ?? '').trim()

  if (newPassword !== confirmPassword) {
    error.value = 'New password and confirmation do not match.'
    return
  }

  loading.value = true

  try {
    const response = await api.post('/change-password', {
      current_password: form.current_password,
      password: newPassword,
      password_confirmation: confirmPassword,
    })

    message.value =
      response.data.message || 'Password updated successfully.'

    form.current_password = ''
    form.password = ''
    form.password_confirmation = ''

  } catch (err) {
    const errors = err.response?.data?.errors

    error.value = errors
      ? Object.values(errors).flat().join(' ')
      : err.response?.data?.message || 'Unable to update password.'

  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.app-layout {
  display: flex;
  align-items: flex-start;
  min-height: 100vh;
  width: 100%;
}

.main-content {
  flex: 1;
  min-width: 0;
  min-height: 100vh;
  overflow-x: hidden;
}
</style>
