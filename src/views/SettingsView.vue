<template>
  <div class="d-flex">
    <SidebarMenuView />
  <div class="container-fluid p-4">
    <div class="card border-0 shadow-sm p-4">
      <div class="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h3 class="mb-1">Settings</h3>
          <p class="text-muted mb-0">
            Manage your store delivery settings.
          </p>
        </div>
        <i class="bi bi-gear fs-2 text-secondary"></i>
      </div>

      <hr />

      <div class="mb-4">
        <h5 class="mb-1">
          <i class="bi bi-truck me-2"></i>
          Delivery Charges
        </h5>
        <p class="text-muted small">
          Set delivery charges for different delivery areas.
        </p>
      </div>

      <div v-if="loading" class="text-center py-4">
        <div class="spinner-border text-primary"></div>
        <p class="text-muted mt-2">Loading settings...</p>
      </div>

      <form v-else @submit.prevent="saveSettings">
        <div class="row g-3">
          <div class="col-md-6">
            <div class="border rounded-3 p-3 h-100">
              <label class="form-label fw-semibold">
                Inside Dhaka Delivery Charge
              </label>

              <div class="input-group">
                <span class="input-group-text">৳</span>
                <input
                  v-model.number="form.inside_dhaka_charge"
                  type="number"
                  min="0"
                  step="0.01"
                  class="form-control"
                  required
                />
              </div>
            </div>
          </div>

          <div class="col-md-6">
            <div class="border rounded-3 p-3 h-100">
              <label class="form-label fw-semibold">
                Outside Dhaka Delivery Charge
              </label>

              <div class="input-group">
                <span class="input-group-text">৳</span>
                <input
                  v-model.number="form.outside_dhaka_charge"
                  type="number"
                  min="0"
                  step="0.01"
                  class="form-control"
                  required
                />
              </div>
            </div>
          </div>
        </div>

        <div class="mt-4 d-flex align-items-center gap-3">
          <button
            type="submit"
            class="btn btn-primary px-4"
            :disabled="saving"
          >
            <span
              v-if="saving"
              class="spinner-border spinner-border-sm me-2"
            ></span>
            {{ saving ? 'Saving...' : 'Save Settings' }}
          </button>

          <span v-if="successMessage" class="text-success">
            {{ successMessage }}
          </span>

          <span v-if="errorMessage" class="text-danger">
            {{ errorMessage }}
          </span>
        </div>
      </form>
    </div>
  </div>
  </div>
</template>

<script setup>
import { reactive, ref, onMounted } from 'vue'

import SidebarMenuView from './SidebarMenuView.vue'
import api from '@/services/api'

const loading = ref(true)
const saving = ref(false)

const successMessage = ref('')
const errorMessage = ref('')

const form = reactive({
  inside_dhaka_charge: 0,
  outside_dhaka_charge: 0,
})

const loadSettings = async () => {
  loading.value = true
  errorMessage.value = ''

  try {
    const response = await api.get('/delivery-settings')

    const data = response.data.data

    form.inside_dhaka_charge = Number(data.inside_dhaka_charge ?? 0)
    form.outside_dhaka_charge = Number(data.outside_dhaka_charge ?? 0)

  } catch (error) {
    errorMessage.value =
      error.response?.data?.message || 'Failed to load delivery settings.'
  } finally {
    loading.value = false
  }
}

const saveSettings = async () => {
  saving.value = true
  successMessage.value = ''
  errorMessage.value = ''

  try {
    await api.put('/delivery-settings', {
      inside_dhaka_charge: form.inside_dhaka_charge,
      outside_dhaka_charge: form.outside_dhaka_charge,
    })

    successMessage.value = 'Delivery settings saved successfully.'

  } catch (error) {
    errorMessage.value =
      error.response?.data?.message || 'Failed to save settings.'
  } finally {
    saving.value = false
  }
}

onMounted(loadSettings)
</script>
