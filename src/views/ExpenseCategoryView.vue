<template>
  <div class="app-layout">
    <SidebarMenuView />

    <main class="expense-content">
      <div class="container-fluid py-4 px-3 px-lg-4">

        <!-- Header -->
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
          <div>
            <h3 class="fw-bold mb-1">Expense Categories</h3>
            <p class="text-muted mb-0">Manage your expense categories</p>
          </div>

          <button class="btn btn-primary" @click="openAddModal">
            <i class="bi bi-plus-lg me-2"></i>
            Add Category
          </button>
        </div>

        <!-- Summary Cards -->
        <div class="row g-3 mb-4">
          <div class="col-md-4">
            <div class="summary-card">
              <div class="summary-icon bg-primary-subtle text-primary">
                <i class="bi bi-grid"></i>
              </div>
              <div>
                <p>Total Categories</p>
                <h4>{{ summary.total }}</h4>
              </div>
            </div>
          </div>

          <div class="col-md-4">
            <div class="summary-card">
              <div class="summary-icon bg-success-subtle text-success">
                <i class="bi bi-check-circle"></i>
              </div>
              <div>
                <p>Active Categories</p>
                <h4>{{ summary.active }}</h4>
              </div>
            </div>
          </div>

          <div class="col-md-4">
            <div class="summary-card">
              <div class="summary-icon bg-danger-subtle text-danger">
                <i class="bi bi-x-circle"></i>
              </div>
              <div>
                <p>Inactive Categories</p>
                <h4>{{ summary.inactive }}</h4>
              </div>
            </div>
          </div>
        </div>

        <!-- Category List -->
        <div class="content-card">
          <div class="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
            <div>
              <h5 class="fw-bold mb-1">All Expense Categories</h5>
              <small class="text-muted">View and manage your categories</small>
            </div>

            <div class="search-box">
              <i class="bi bi-search"></i>
              <input
                v-model="search"
                type="text"
                placeholder="Search categories..."
              />
            </div>
          </div>

          <div v-if="loading" class="text-center py-5">
            <div class="spinner-border text-primary"></div>
            <p class="text-muted mt-2 mb-0">Loading categories...</p>
          </div>

          <div v-else class="table-responsive">
            <table class="table align-middle">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Description</th>
                  <th>Status</th>
                  <th>Created Date</th>
                  <th class="text-end">Actions</th>
                </tr>
              </thead>

              <tbody>
                <tr v-for="category in categories" :key="category.id">
                  <td>
                    <div class="d-flex align-items-center gap-2">
                      <div class="category-icon">
                        <i :class="category.icon || 'bi bi-three-dots'"></i>
                      </div>
                      <strong>{{ category.name }}</strong>
                    </div>
                  </td>

                  <td>
                    <span class="text-muted">
                      {{ category.description || '—' }}
                    </span>
                  </td>

                  <td>
                    <span
                      class="status-badge"
                      :class="category.status === 'Active' ? 'active' : 'inactive'"
                    >
                      {{ category.status }}
                    </span>
                  </td>

                  <td>{{ formatDate(category.created_at) }}</td>

                  <td>
                    <div class="d-flex justify-content-end gap-2">
                      <button
                        class="action-btn edit"
                        title="Edit"
                        @click="openEditModal(category)"
                      >
                        <i class="bi bi-pencil-square"></i>
                      </button>

                      <button
                        class="action-btn toggle"
                        :title="category.status === 'Active' ? 'Deactivate' : 'Activate'"
                        @click="toggleStatus(category)"
                      >
                        <i
                          :class="category.status === 'Active'
                            ? 'bi bi-toggle-on'
                            : 'bi bi-toggle-off'"
                        ></i>
                      </button>

                      <button
                        class="action-btn delete"
                        title="Delete"
                        @click="deleteCategory(category)"
                      >
                        <i class="bi bi-trash"></i>
                      </button>
                    </div>
                  </td>
                </tr>

                <tr v-if="categories.length === 0">
                  <td colspan="5" class="text-center py-5 text-muted">
                    <i class="bi bi-inbox fs-2 d-block mb-2"></i>
                    No expense categories found.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="text-muted small mt-3">
            Showing {{ categories.length }} categories
          </div>
        </div>
      </div>
    </main>

    <!-- Add / Edit Modal -->
    <div
      v-if="showModal"
      class="modal-overlay"
      @click.self="closeModal"
    >
      <div class="category-modal">
        <div class="modal-header-custom">
          <div>
            <h5 class="fw-bold mb-1">
              {{ editingId ? 'Edit Expense Category' : 'Add Expense Category' }}
            </h5>
            <small class="text-muted">
              {{ editingId ? 'Update category information' : 'Create a new expense category' }}
            </small>
          </div>

          <button class="close-btn" @click="closeModal">
            <i class="bi bi-x-lg"></i>
          </button>
        </div>

        <form @submit.prevent="saveCategory">
          <div class="mb-3">
            <label class="form-label">Category Name <span class="text-danger">*</span></label>
            <input
              v-model.trim="form.name"
              type="text"
              class="form-control"
              placeholder="Enter category name"
              maxlength="100"
              required
            />
          </div>

          <div class="mb-3">
            <label class="form-label">Description</label>
            <textarea
              v-model.trim="form.description"
              class="form-control"
              rows="3"
              placeholder="Enter category description"
              maxlength="300"
            ></textarea>
          </div>

          <div class="mb-3">
            <label class="form-label">Category Icon</label>
            <select v-model="form.icon" class="form-select">
              <option value="bi bi-three-dots">General</option>
              <option value="bi bi-house-door">House / Rent</option>
              <option value="bi bi-lightning-charge">Electricity</option>
              <option value="bi bi-droplet">Water</option>
              <option value="bi bi-wifi">Internet</option>
              <option value="bi bi-truck">Transport</option>
              <option value="bi bi-cart">Shopping</option>
              <option value="bi bi-cup-hot">Food</option>
              <option value="bi bi-tools">Maintenance</option>
              <option value="bi bi-people">Salary</option>
              <option value="bi bi-megaphone">Marketing</option>
              <option value="bi bi-cash-stack">Other Expense</option>
            </select>

            <div class="icon-preview mt-2">
              <i :class="form.icon"></i>
              <span>Icon Preview</span>
            </div>
          </div>

          <div class="mb-4">
            <label class="form-label">Status</label>
            <select v-model="form.status" class="form-select">
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          <div class="d-flex justify-content-end gap-2">
            <button
              type="button"
              class="btn btn-light border"
              @click="closeModal"
              :disabled="saving"
            >
              Cancel
            </button>

            <button type="submit" class="btn btn-primary" :disabled="saving">
              <span
                v-if="saving"
                class="spinner-border spinner-border-sm me-2"
              ></span>
              {{ saving ? 'Saving...' : editingId ? 'Update Category' : 'Save Category' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Toast -->
    <transition name="toast">
      <div v-if="toast.show" class="custom-toast" :class="toast.type">
        <i
          :class="toast.type === 'success'
            ? 'bi bi-check-circle-fill'
            : 'bi bi-exclamation-circle-fill'"
        ></i>
        <span>{{ toast.message }}</span>
        <button @click="toast.show = false">
          <i class="bi bi-x"></i>
        </button>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onBeforeUnmount } from 'vue'
import SidebarMenuView from './SidebarMenuView.vue'
import api from '@/services/api'

const categories = ref([])
const loading = ref(false)
const saving = ref(false)
const showModal = ref(false)
const editingId = ref(null)
const search = ref('')

const summary = reactive({
  total: 0,
  active: 0,
  inactive: 0,
})

const form = reactive({
  name: '',
  description: '',
  icon: 'bi bi-three-dots',
  status: 'Active',
})

const toast = reactive({
  show: false,
  message: '',
  type: 'success',
})

let toastTimer = null
let searchTimer = null

function showToast(message, type = 'success') {
  toast.message = message
  toast.type = type
  toast.show = true

  if (toastTimer) clearTimeout(toastTimer)

  toastTimer = setTimeout(() => {
    toast.show = false
  }, 3000)
}

function getErrorMessage(error) {
  const errors = error.response?.data?.errors

  if (errors) {
    const firstError = Object.values(errors)[0]
    if (Array.isArray(firstError) && firstError.length) {
      return firstError[0]
    }
  }

  return error.response?.data?.message || 'Something went wrong. Please try again.'
}

async function fetchCategories() {
  loading.value = true

  try {
    const response = await api.get('/expense-categories', {
      params: {
        search: search.value || undefined,
      },
    })

    categories.value = response.data.categories || []

    const data = response.data.summary || {}

    summary.total = data.total ?? 0
    summary.active = data.active ?? 0
    summary.inactive = data.inactive ?? 0
  } catch (error) {
    showToast(getErrorMessage(error), 'error')
  } finally {
    loading.value = false
  }
}

function resetForm() {
  form.name = ''
  form.description = ''
  form.icon = 'bi bi-three-dots'
  form.status = 'Active'
  editingId.value = null
}

function openAddModal() {
  resetForm()
  showModal.value = true
}

function openEditModal(category) {
  editingId.value = category.id
  form.name = category.name || ''
  form.description = category.description || ''
  form.icon = category.icon || 'bi bi-three-dots'
  form.status = category.status || 'Active'

  showModal.value = true
}

function closeModal() {
  if (saving.value) return

  showModal.value = false
  resetForm()
}

async function saveCategory() {
  if (!form.name.trim()) {
    showToast('Please enter category name.', 'error')
    return
  }

  const payload = {
    name: form.name.trim(),
    description: form.description.trim() || null,
    icon: form.icon,
    status: form.status,
  }

  saving.value = true

  try {
    if (editingId.value) {
      await api.put(`/expense-categories/${editingId.value}`, payload)
      showToast('Expense category updated successfully.')
    } else {
      await api.post('/expense-categories', payload)
      showToast('Expense category created successfully.')
    }

    showModal.value = false
    resetForm()
    await fetchCategories()
  } catch (error) {
    showToast(getErrorMessage(error), 'error')
  } finally {
    saving.value = false
  }
}

async function toggleStatus(category) {
  const action = category.status === 'Active' ? 'deactivate' : 'activate'

  if (!confirm(`Are you sure you want to ${action} "${category.name}"?`)) {
    return
  }

  try {
    await api.patch(`/expense-categories/${category.id}/toggle-status`)
    showToast('Category status updated successfully.')
    await fetchCategories()
  } catch (error) {
    showToast(getErrorMessage(error), 'error')
  }
}

async function deleteCategory(category) {
  if (!confirm(`Are you sure you want to delete "${category.name}"?`)) {
    return
  }

  try {
    await api.delete(`/expense-categories/${category.id}`)
    showToast('Expense category deleted successfully.')
    await fetchCategories()
  } catch (error) {
    showToast(getErrorMessage(error), 'error')
  }
}

function formatDate(date) {
  if (!date) return '—'

  return new Date(date).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

onMounted(() => {
  fetchCategories()
})

onBeforeUnmount(() => {
  if (toastTimer) clearTimeout(toastTimer)
  if (searchTimer) clearTimeout(searchTimer)
})

// Search API request with a small delay
import { watch } from 'vue'

watch(search, () => {
  if (searchTimer) clearTimeout(searchTimer)

  searchTimer = setTimeout(() => {
    fetchCategories()
  }, 350)
})
</script>

<style scoped>
.app-layout {
  display: flex;
  min-height: 100vh;
  background: #f5f7fb;
}

.expense-content {
  margin-left: 0;
  width: calc(100% - 260px);
  min-width: 0;
  flex: 1;
  padding: 0;
}

.summary-card {
  background: #fff;
  border: 1px solid #edf0f5;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 15px;
  min-height: 105px;
}

.summary-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
  flex-shrink: 0;
}

.summary-card p {
  color: #737b8c;
  font-size: 13px;
  margin-bottom: 5px;
}

.summary-card h4 {
  font-weight: 700;
  margin: 0;
  color: #202938;
}

.content-card {
  background: #fff;
  border: 1px solid #edf0f5;
  border-radius: 12px;
  padding: 24px;
}

.search-box {
  position: relative;
  width: 260px;
}

.search-box i {
  position: absolute;
  left: 13px;
  top: 50%;
  transform: translateY(-50%);
  color: #8992a3;
}

.search-box input {
  width: 100%;
  border: 1px solid #e3e7ee;
  border-radius: 8px;
  padding: 10px 12px 10px 38px;
  outline: none;
  font-size: 13px;
}

.search-box input:focus,
.form-control:focus,
.form-select:focus {
  border-color: #86b7fe;
  box-shadow: 0 0 0 3px rgba(13, 110, 253, 0.1);
}

.table {
  min-width: 700px;
  margin-bottom: 0;
}

.table thead th {
  background: #f8f9fc;
  color: #697386;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  padding: 14px;
  border-bottom: 1px solid #edf0f5;
  white-space: nowrap;
}

.table tbody td {
  padding: 15px 14px;
  border-bottom: 1px solid #f0f2f6;
  font-size: 13px;
  color: #4b5565;
}

.category-icon {
  width: 36px;
  height: 36px;
  border-radius: 9px;
  background: #eef3ff;
  color: #2563eb;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 17px;
}

.status-badge {
  display: inline-block;
  padding: 5px 11px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 600;
}

.status-badge.active {
  color: #16834a;
  background: #e7f8ee;
}

.status-badge.inactive {
  color: #bd3944;
  background: #fdebed;
}

.action-btn {
  border: 0;
  width: 32px;
  height: 32px;
  border-radius: 7px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: #f3f5f9;
  font-size: 14px;
  transition: 0.2s;
}

.action-btn.edit {
  color: #2563eb;
}

.action-btn.toggle {
  color: #16834a;
}

.action-btn.delete {
  color: #dc3545;
}

.action-btn:hover {
  background: #e9edf5;
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.48);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 15px;
  z-index: 2000;
}

.category-modal {
  width: 100%;
  max-width: 500px;
  background: #fff;
  border-radius: 14px;
  padding: 24px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 15px 50px rgba(0, 0, 0, 0.15);
}

.modal-header-custom {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 24px;
}

.close-btn {
  border: 0;
  background: #f1f3f7;
  width: 32px;
  height: 32px;
  border-radius: 7px;
  color: #596273;
}

.form-label {
  font-size: 13px;
  font-weight: 600;
  color: #414b5b;
}

.form-control,
.form-select {
  font-size: 13px;
  padding: 10px 12px;
  border-color: #e1e5ec;
}

.icon-preview {
  display: flex;
  align-items: center;
  gap: 9px;
  color: #64748b;
  font-size: 12px;
}

.icon-preview i {
  color: #2563eb;
  font-size: 19px;
}

.custom-toast {
  position: fixed;
  right: 25px;
  bottom: 25px;
  z-index: 3000;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 13px 17px;
  border-radius: 9px;
  color: #fff;
  font-size: 13px;
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.15);
}

.custom-toast.success {
  background: #198754;
}

.custom-toast.error {
  background: #dc3545;
}

.custom-toast button {
  border: 0;
  background: transparent;
  color: #fff;
  font-size: 17px;
  margin-left: 8px;
}

.toast-enter-active,
.toast-leave-active {
  transition: all 0.25s ease;
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(15px);
}

@media (max-width: 768px) {
  .expense-content {
    width: 100%;
  }

  .content-card {
    padding: 16px;
  }

  .search-box {
    width: 100%;
  }

  .category-modal {
    padding: 18px;
  }
}
</style>