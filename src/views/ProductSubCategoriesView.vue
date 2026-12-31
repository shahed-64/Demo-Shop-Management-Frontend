
<template>
  <div class="app-layout">
    <SidebarMenuView />

    <div class="main-content">
      <ShopTopbar />

      <section class="page-body">
        <!-- Page Header -->
        <div class="page-header">
          <div>
            <div class="breadcrumb">
              <span>Products</span>
              <i class="bi bi-chevron-right"></i>
              <span>Product Subcategories</span>
            </div>

            <h1>Product Subcategories</h1>
            <p>Organize your products under their respective categories.</p>
          </div>

          <button class="btn-primary" @click="openAddModal">
            <i class="bi bi-plus-lg"></i>
            Add Subcategory
          </button>
        </div>

        <!-- Summary Cards -->
        <div class="summary-grid">
          <div class="summary-card">
            <div class="summary-icon blue">
              <i class="bi bi-diagram-3"></i>
            </div>
            <div>
              <span>Total Subcategories</span>
              <h3>{{ subcategories.length }}</h3>
            </div>
          </div>

          <div class="summary-card">
            <div class="summary-icon green">
              <i class="bi bi-check-circle"></i>
            </div>
            <div>
              <span>Active</span>
              <h3>{{ activeCount }}</h3>
            </div>
          </div>

          <div class="summary-card">
            <div class="summary-icon orange">
              <i class="bi bi-grid"></i>
            </div>
            <div>
              <span>Main Categories</span>
              <h3>{{ categories.length }}</h3>
            </div>
          </div>

          <div class="summary-card">
            <div class="summary-icon purple">
              <i class="bi bi-pause-circle"></i>
            </div>
            <div>
              <span>Inactive</span>
              <h3>{{ inactiveCount }}</h3>
            </div>
          </div>
        </div>

        <!-- Table Card -->
        <div class="content-card">
          <div class="table-heading">
            <div>
              <h2>All Subcategories</h2>
              <p>Manage subcategories for your shop products.</p>
            </div>

            <button class="btn-outline" @click="fetchSubcategories">
              <i class="bi bi-arrow-clockwise"></i>
              Refresh
            </button>
          </div>

          <!-- Filters -->
          <div class="filters">
            <div class="search-box">
              <i class="bi bi-search"></i>
              <input
                v-model="search"
                type="search"
                placeholder="Search subcategory..."
              />
            </div>

            <select v-model="categoryFilter" class="filter-select">
              <option value="">All Categories</option>
              <option
                v-for="category in categories"
                :key="category.id"
                :value="String(category.id)"
              >
                {{ category.name }}
              </option>
            </select>

            <select v-model="statusFilter" class="filter-select">
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          <div v-if="errorMessage" class="error-message">
            <i class="bi bi-exclamation-circle"></i>
            {{ errorMessage }}
            <button @click="fetchSubcategories">Try again</button>
          </div>

          <div class="table-responsive">
            <table>
              <thead>
                <tr>
                  <th>SUBCATEGORY</th>
                  <th>MAIN CATEGORY</th>
                  <th>DESCRIPTION</th>
                  <th>STATUS</th>
                  <th>CREATED</th>
                  <th class="text-end">ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                <tr v-if="loading">
                  <td colspan="6" class="empty-state">
                    <span class="spinner"></span>
                    Loading subcategories...
                  </td>
                </tr>

                <tr v-else-if="filteredSubcategories.length === 0">
                  <td colspan="6" class="empty-state">
                    <i class="bi bi-inbox"></i>
                    <strong>No subcategories found</strong>
                    <span>Try changing the filters or add a new subcategory.</span>
                  </td>
                </tr>

                <tr
                  v-else
                  v-for="item in filteredSubcategories"
                  :key="item.id"
                >
                  <td>
                    <div class="subcategory-cell">
                      <div class="subcategory-icon">
                        <i class="bi bi-diagram-3"></i>
                      </div>
                      <div>
                        <strong>{{ item.name }}</strong>
                        <small v-if="item.slug">{{ item.slug }}</small>
                      </div>
                    </div>
                  </td>

                  <td>
                    <span class="category-chip">
                      <i class="bi bi-grid"></i>
                      {{ item.category_name || 'Unassigned' }}
                    </span>
                  </td>

                  <td>
                    <span class="description-text">
                      {{ item.description || '—' }}
                    </span>
                  </td>

                  <td>
                    <span
                      class="status-badge"
                      :class="isActive(item.status) ? 'status-active' : 'status-inactive'"
                    >
                      <span class="status-dot"></span>
                      {{ isActive(item.status) ? 'Active' : 'Inactive' }}
                    </span>
                  </td>

                  <td>{{ formatDate(item.created_at) }}</td>

                  <td>
                    <div class="action-buttons">
                      <button
                        class="action-btn edit-btn"
                        title="Edit subcategory"
                        @click="openEditModal(item)"
                      >
                        <i class="bi bi-pencil-square"></i>
                      </button>

                      <button
                        class="action-btn delete-btn"
                        title="Delete subcategory"
                        @click="askDelete(item)"
                      >
                        <i class="bi bi-trash3"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="table-footer">
            <span>
              Showing {{ filteredSubcategories.length }} of
              {{ subcategories.length }} subcategories
            </span>
          </div>
        </div>

        <div class="page-note">
          <i class="bi bi-info-circle"></i>
          A subcategory belongs to a main category, for example:
          <strong>Clothes → Saree</strong> or
          <strong>Cosmetics → Shampoo</strong>.
        </div>
      </section>
    </div>

    <!-- Add/Edit Modal -->
    <div
      v-if="showModal"
      class="modal-overlay"
      @click.self="closeModal"
    >
      <div class="modal-card">
        <div class="modal-header">
          <div>
            <div class="modal-title-icon">
              <i :class="editingItem ? 'bi bi-pencil-square' : 'bi bi-diagram-3'"></i>
            </div>
            <div>
              <h2>{{ editingItem ? 'Edit Subcategory' : 'Add Subcategory' }}</h2>
              <p>
                {{
                  editingItem
                    ? 'Update the subcategory details below.'
                    : 'Create a subcategory under a main category.'
                }}
              </p>
            </div>
          </div>

          <button class="close-btn" @click="closeModal" aria-label="Close">
            <i class="bi bi-x-lg"></i>
          </button>
        </div>

        <form @submit.prevent="saveSubcategory">
          <div class="modal-body">
            <div v-if="formError" class="form-error">
              <i class="bi bi-exclamation-circle"></i>
              {{ formError }}
            </div>

            <div class="form-group">
              <label for="parentCategory">
                Main Category <span>*</span>
              </label>
              <select
                id="parentCategory"
                v-model="form.category_id"
                required
              >
                <option value="" disabled>Select main category</option>
                <option
                  v-for="category in categories"
                  :key="category.id"
                  :value="String(category.id)"
                >
                  {{ category.name }}
                </option>
              </select>
              <small>Select the parent category for this subcategory.</small>
            </div>

            <div class="form-group">
              <label for="subcategoryName">
                Subcategory Name <span>*</span>
              </label>
              <input
                id="subcategoryName"
                v-model.trim="form.name"
                type="text"
                placeholder="e.g. Shampoo, Saree, Panjabi"
                required
                maxlength="150"
              />
            </div>

            <div class="form-group">
              <label for="subcategoryDescription">Description</label>
              <textarea
                id="subcategoryDescription"
                v-model.trim="form.description"
                rows="3"
                placeholder="Write a short description (optional)"
              ></textarea>
            </div>

            <div class="form-group">
              <label>Status</label>
              <div class="status-options">
                <label class="radio-option">
                  <input
                    v-model="form.status"
                    type="radio"
                    value="active"
                  />
                  <span class="radio-indicator"></span>
                  <span>
                    <strong>Active</strong>
                    <small>Available for products</small>
                  </span>
                </label>

                <label class="radio-option">
                  <input
                    v-model="form.status"
                    type="radio"
                    value="inactive"
                  />
                  <span class="radio-indicator"></span>
                  <span>
                    <strong>Inactive</strong>
                    <small>Temporarily unavailable</small>
                  </span>
                </label>
              </div>
            </div>
          </div>

          <div class="modal-footer">
            <button
              type="button"
              class="btn-cancel"
              @click="closeModal"
              :disabled="saving"
            >
              Cancel
            </button>
            <button type="submit" class="btn-primary" :disabled="saving">
              <span v-if="saving" class="button-spinner"></span>
              <i v-else :class="editingItem ? 'bi bi-check-lg' : 'bi bi-plus-lg'"></i>
              {{ saving ? 'Saving...' : editingItem ? 'Save Changes' : 'Create Subcategory' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Delete Confirmation -->
    <div
      v-if="deleteTarget"
      class="modal-overlay"
      @click.self="deleteTarget = null"
    >
      <div class="confirm-card">
        <div class="confirm-icon">
          <i class="bi bi-trash3"></i>
        </div>
        <h2>Delete Subcategory?</h2>
        <p>
          Are you sure you want to delete
          <strong>{{ deleteTarget.name }}</strong>?
          This action cannot be undone.
        </p>

        <div v-if="deleteError" class="form-error">
          {{ deleteError }}
        </div>

        <div class="confirm-actions">
          <button
            class="btn-cancel"
            :disabled="deleting"
            @click="deleteTarget = null"
          >
            Cancel
          </button>
          <button
            class="btn-danger"
            :disabled="deleting"
            @click="confirmDelete"
          >
            <span v-if="deleting" class="button-spinner"></span>
            {{ deleting ? 'Deleting...' : 'Yes, Delete' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Toast -->
    <Transition name="toast">
      <div v-if="toast.message" class="toast-message" :class="toast.type">
        <i
          :class="toast.type === 'success'
            ? 'bi bi-check-circle-fill'
            : 'bi bi-exclamation-circle-fill'"
        ></i>
        {{ toast.message }}
        <button @click="toast.message = ''" aria-label="Dismiss notification">
          <i class="bi bi-x"></i>
        </button>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import api from '@/services/api'
import SidebarMenuView from './SidebarMenuView.vue'
import ShopTopbar from './ShopTopbar.vue'

const subcategories = ref([])
const categories = ref([])

const loading = ref(false)
const saving = ref(false)
const deleting = ref(false)

const search = ref('')
const categoryFilter = ref('')
const statusFilter = ref('')

const showModal = ref(false)
const editingItem = ref(null)
const deleteTarget = ref(null)

const errorMessage = ref('')
const formError = ref('')
const deleteError = ref('')

const toast = ref({
  message: '',
  type: 'success',
})

let toastTimer

const emptyForm = () => ({
  category_id: '',
  name: '',
  description: '',
  status: 'active',
})

const form = ref(emptyForm())

const activeCount = computed(
  () => subcategories.value.filter(item => isActive(item.status)).length
)

const inactiveCount = computed(
  () => subcategories.value.length - activeCount.value
)

const filteredSubcategories = computed(() => {
  const term = search.value.trim().toLowerCase()

  return subcategories.value.filter(item => {
    const matchesSearch =
      !term ||
      String(item.name || '').toLowerCase().includes(term) ||
      String(item.slug || '').toLowerCase().includes(term) ||
      String(item.category_name || '').toLowerCase().includes(term) ||
      String(item.description || '').toLowerCase().includes(term)

    const matchesCategory =
      !categoryFilter.value ||
      String(item.category_id) === categoryFilter.value

    const matchesStatus =
      !statusFilter.value ||
      (isActive(item.status) ? 'active' : 'inactive') === statusFilter.value

    return matchesSearch && matchesCategory && matchesStatus
  })
})

function isActive(status) {
  return status === true || status === 1 || status === '1' || status === 'active'
}

function formatDate(value) {
  if (!value) return '—'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return '—'

  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

function showToast(message, type = 'success') {
  toast.value = { message, type }

  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    toast.value.message = ''
  }, 3500)
}

function extractList(response) {
  const data = response?.data

  if (Array.isArray(data)) return data
  if (Array.isArray(data?.data)) return data.data
  if (Array.isArray(data?.data?.data)) return data.data.data
  if (Array.isArray(data?.categories)) return data.categories
  if (Array.isArray(data?.subcategories)) return data.subcategories

  return []
}

function getErrorMessage(error, fallback) {
  const data = error?.response?.data

  if (data?.errors) {
    const firstError = Object.values(data.errors).flat()[0]
    if (firstError) return String(firstError)
  }

  return data?.message || error?.message || fallback
}

function normalizeSubcategory(item) {
  return {
    ...item,
    category_id: item.category_id ?? item.product_category_id ?? '',
    category_name:
      item.category_name ??
      item.category?.name ??
      item.product_category?.name ??
      '',
    status: item.status ?? 'active',
  }
}

async function fetchCategories() {
  try {
    const response = await api.get('/product-categories')
    categories.value = extractList(response)
  } catch (error) {
    console.error('Failed to load product categories:', error)
    showToast(
      getErrorMessage(error, 'Could not load main categories.'),
      'error'
    )
  }
}

async function fetchSubcategories() {
  loading.value = true
  errorMessage.value = ''

  try {
    const response = await api.get('/product-subcategories')
    subcategories.value = extractList(response).map(normalizeSubcategory)
  } catch (error) {
    console.error('Failed to load product subcategories:', error)
    errorMessage.value = getErrorMessage(
      error,
      'Could not load subcategories. Check that the API route exists.'
    )
  } finally {
    loading.value = false
  }
}

function openAddModal() {
  editingItem.value = null
  form.value = emptyForm()
  formError.value = ''
  showModal.value = true
}

function openEditModal(item) {
  editingItem.value = item
  formError.value = ''

  form.value = {
    category_id: String(item.category_id ?? ''),
    name: item.name ?? '',
    description: item.description ?? '',
    status: isActive(item.status) ? 'active' : 'inactive',
  }

  showModal.value = true
}

function closeModal() {
  if (saving.value) return

  showModal.value = false
  editingItem.value = null
  formError.value = ''
}

async function saveSubcategory() {
  formError.value = ''

  if (!form.value.category_id) {
    formError.value = 'Please select a main category.'
    return
  }

  if (!form.value.name.trim()) {
    formError.value = 'Subcategory name is required.'
    return
  }

  saving.value = true

  const payload = {
    category_id: Number(form.value.category_id),
    name: form.value.name.trim(),
    description: form.value.description.trim() || null,
    status: form.value.status === 'active',
  }

  try {
    if (editingItem.value) {
      await api.put(
        `/product-subcategories/${editingItem.value.id}`,
        payload
      )
      showToast('Subcategory updated successfully.')
    } else {
      await api.post('/product-subcategories', payload)
      showToast('Subcategory created successfully.')
    }

    showModal.value = false
    editingItem.value = null

    await fetchSubcategories()
  } catch (error) {
    console.error('Failed to save subcategory:', error)
    formError.value = getErrorMessage(
      error,
      'Could not save the subcategory. Please check the API.'
    )
  } finally {
    saving.value = false
  }
}

function askDelete(item) {
  deleteTarget.value = item
  deleteError.value = ''
}

async function confirmDelete() {
  if (!deleteTarget.value) return

  deleting.value = true
  deleteError.value = ''

  try {
    await api.delete(`/product-subcategories/${deleteTarget.value.id}`)

    const deletedName = deleteTarget.value.name
    deleteTarget.value = null

    showToast(`"${deletedName}" deleted successfully.`)
    await fetchSubcategories()
  } catch (error) {
    console.error('Failed to delete subcategory:', error)
    deleteError.value = getErrorMessage(
      error,
      'Could not delete this subcategory.'
    )
  } finally {
    deleting.value = false
  }
}

onMounted(async () => {
  await Promise.all([
    fetchCategories(),
    fetchSubcategories(),
  ])
})
</script>

<style scoped>
.app-layout {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  width: 100%;
  min-height: 100vh;
  overflow-x: clip;
  background: #f7f8fc;
  color: #202938;
}

.main-content {
  flex: 1 1 0;
  width: 0;
  min-width: 0;
  min-height: 100vh;
  margin: 0;
}

.page-body {
  width: 100%;
  max-width: 1600px;
  margin: 0 auto;
  padding: 30px;
  box-sizing: border-box;
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 26px;
}

.breadcrumb {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 9px;
  margin-bottom: 10px;
  color: #7b8798;
  font-size: 12px;
}

.breadcrumb i {
  font-size: 10px;
}

.page-header h1 {
  margin: 0;
  color: #18263b;
  font-size: clamp(22px, 2vw, 29px);
  font-weight: 750;
  letter-spacing: -0.6px;
}

.page-header p {
  margin: 8px 0 0;
  color: #7a8799;
  font-size: 13px;
}

.btn-primary,
.btn-outline,
.btn-cancel,
.btn-danger {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 42px;
  padding: 0 16px;
  border-radius: 9px;
  font-family: inherit;
  font-size: 13px;
  font-weight: 650;
  cursor: pointer;
  transition: 0.2s ease;
}

.btn-primary {
  flex-shrink: 0;
  border: 1px solid #1769e8;
  background: #1769e8;
  color: #fff;
  box-shadow: 0 4px 10px rgba(23, 105, 232, 0.15);
}

.btn-primary:hover {
  background: #1059cb;
}

.btn-primary:disabled,
.btn-danger:disabled,
.btn-cancel:disabled {
  cursor: not-allowed;
  opacity: 0.65;
}

.btn-outline {
  border: 1px solid #dfe5ed;
  background: #fff;
  color: #526176;
}

.btn-outline:hover {
  border-color: #1769e8;
  color: #1769e8;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 17px;
  margin-bottom: 25px;
}

.summary-card {
  display: flex;
  align-items: center;
  gap: 15px;
  min-width: 0;
  padding: 21px;
  border: 1px solid #e9edf4;
  border-radius: 13px;
  background: #fff;
  box-shadow: 0 3px 12px rgba(22, 38, 63, 0.025);
}

.summary-icon {
  display: grid;
  place-items: center;
  width: 47px;
  height: 47px;
  flex-shrink: 0;
  border-radius: 12px;
  font-size: 22px;
}

.summary-icon.blue {
  color: #1769e8;
  background: #eaf2ff;
}

.summary-icon.green {
  color: #0e9a6c;
  background: #e3f8ef;
}

.summary-icon.orange {
  color: #d98213;
  background: #fff2df;
}

.summary-icon.purple {
  color: #8354d9;
  background: #f0e9ff;
}

.summary-card span {
  display: block;
  color: #7c8798;
  font-size: 12px;
}

.summary-card h3 {
  margin: 7px 0 0;
  color: #1b2a40;
  font-size: 27px;
  font-weight: 750;
  line-height: 1;
}

.content-card {
  overflow: hidden;
  border: 1px solid #e8edf4;
  border-radius: 14px;
  background: #fff;
  box-shadow: 0 4px 16px rgba(22, 38, 63, 0.025);
}

.table-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 23px 24px;
}

.table-heading h2 {
  margin: 0;
  color: #1c2a3e;
  font-size: 17px;
  font-weight: 750;
}

.table-heading p {
  margin: 6px 0 0;
  color: #8a95a5;
  font-size: 12px;
}

.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  padding: 0 24px 20px;
}

.search-box {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 1 1 240px;
  min-width: 0;
  height: 42px;
  padding: 0 13px;
  border: 1px solid #e1e7ef;
  border-radius: 8px;
  color: #8b97a8;
  background: #fff;
}

.search-box:focus-within {
  border-color: #78a8f8;
  box-shadow: 0 0 0 3px rgba(23, 105, 232, 0.08);
}

.search-box input {
  width: 100%;
  min-width: 0;
  border: 0;
  outline: 0;
  background: transparent;
  color: #25354a;
  font: inherit;
  font-size: 13px;
}

.filter-select {
  flex: 0 1 180px;
  min-width: 0;
  height: 42px;
  padding: 0 12px;
  border: 1px solid #e1e7ef;
  border-radius: 8px;
  outline: none;
  background: #fff;
  color: #536176;
  font: inherit;
  font-size: 12px;
}

.filter-select:focus,
.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  border-color: #78a8f8;
  box-shadow: 0 0 0 3px rgba(23, 105, 232, 0.08);
  outline: none;
}

.table-responsive {
  width: 100%;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}

table {
  width: 100%;
  min-width: 800px;
  border-collapse: collapse;
  text-align: left;
}

thead {
  background: #f8fafd;
}

th {
  padding: 14px 19px;
  border-top: 1px solid #edf0f5;
  border-bottom: 1px solid #edf0f5;
  color: #7c8899;
  font-size: 10px;
  font-weight: 750;
  letter-spacing: 0.55px;
  white-space: nowrap;
}

td {
  padding: 16px 19px;
  border-bottom: 1px solid #f0f2f6;
  color: #526176;
  font-size: 12px;
  vertical-align: middle;
}

tbody tr:last-child td {
  border-bottom: 0;
}

tbody tr:hover:not(:has(.empty-state)) {
  background: #fbfcff;
}

.text-end {
  text-align: right;
}

.subcategory-cell {
  display: flex;
  align-items: center;
  gap: 11px;
  min-width: 180px;
}

.subcategory-icon {
  display: grid;
  place-items: center;
  width: 39px;
  height: 39px;
  flex-shrink: 0;
  border-radius: 10px;
  background: #edf3ff;
  color: #1769e8;
  font-size: 18px;
}

.subcategory-cell strong {
  display: block;
  color: #24344a;
  font-size: 12px;
  font-weight: 700;
}

.subcategory-cell small {
  display: block;
  margin-top: 5px;
  color: #99a3b1;
  font-size: 10px;
}

.category-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 9px;
  border-radius: 6px;
  background: #f0f5ff;
  color: #3866b0;
  white-space: nowrap;
}

.description-text {
  display: inline-block;
  max-width: 200px;
  overflow: hidden;
  color: #7e8999;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 9px;
  border-radius: 20px;
  font-size: 10px;
  font-weight: 700;
  white-space: nowrap;
}

.status-active {
  background: #e5f8ef;
  color: #11875e;
}

.status-inactive {
  background: #fff0e9;
  color: #c76b36;
}

.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
}

.action-buttons {
  display: flex;
  justify-content: flex-end;
  gap: 7px;
}

.action-btn {
  display: grid;
  place-items: center;
  width: 33px;
  height: 33px;
  border: 1px solid transparent;
  border-radius: 8px;
  cursor: pointer;
  transition: 0.2s ease;
}

.edit-btn {
  border-color: #e0eaff;
  background: #f0f5ff;
  color: #1769e8;
}

.edit-btn:hover {
  background: #1769e8;
  color: #fff;
}

.delete-btn {
  border-color: #ffe4e4;
  background: #fff4f4;
  color: #df5050;
}

.delete-btn:hover {
  background: #df5050;
  color: #fff;
}

.empty-state {
  height: 160px;
  text-align: center;
  color: #8793a4;
}

.empty-state > i {
  display: block;
  margin-bottom: 9px;
  font-size: 27px;
}

.empty-state strong,
.empty-state span {
  display: block;
}

.empty-state strong {
  margin-bottom: 6px;
  color: #526176;
}

.empty-state span {
  font-size: 12px;
}

.spinner,
.button-spinner {
  display: inline-block;
  width: 16px;
  height: 16px;
  border: 2px solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}

.spinner {
  margin-right: 8px;
  vertical-align: middle;
}

.button-spinner {
  width: 14px;
  height: 14px;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.table-footer {
  padding: 16px 24px;
  border-top: 1px solid #edf0f5;
  color: #8a95a5;
  font-size: 11px;
}

.page-note {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  margin-top: 18px;
  padding: 14px 16px;
  border: 1px solid #dceaff;
  border-radius: 10px;
  background: #f1f6ff;
  color: #587095;
  font-size: 12px;
  line-height: 1.6;
}

.page-note > i {
  margin-top: 1px;
  color: #1769e8;
}

.error-message,
.form-error {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin: 0 24px 18px;
  padding: 12px;
  border: 1px solid #ffd8d8;
  border-radius: 8px;
  background: #fff4f4;
  color: #b93838;
  font-size: 12px;
  line-height: 1.5;
}

.error-message button {
  margin-left: auto;
  border: 0;
  background: transparent;
  color: #1769e8;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
}

/* Modal */
.modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 2000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  overflow-y: auto;
  background: rgba(13, 25, 43, 0.56);
  backdrop-filter: blur(3px);
}

.modal-card,
.confirm-card {
  width: 100%;
  max-width: 540px;
  max-height: calc(100dvh - 40px);
  overflow-y: auto;
  border-radius: 16px;
  background: #fff;
  box-shadow: 0 20px 70px rgba(13, 25, 43, 0.2);
}

.modal-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 15px;
  padding: 23px 25px;
  border-bottom: 1px solid #edf0f5;
}

.modal-header > div:first-child {
  display: flex;
  align-items: center;
  gap: 13px;
}

.modal-title-icon {
  display: grid;
  place-items: center;
  width: 43px;
  height: 43px;
  flex-shrink: 0;
  border-radius: 11px;
  background: #edf3ff;
  color: #1769e8;
  font-size: 20px;
}

.modal-header h2,
.confirm-card h2 {
  margin: 0;
  color: #1d2b40;
  font-size: 18px;
  font-weight: 750;
}

.modal-header p {
  margin: 6px 0 0;
  color: #8591a1;
  font-size: 12px;
  line-height: 1.5;
}

.close-btn {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  flex-shrink: 0;
  border: 0;
  border-radius: 8px;
  background: #f2f4f8;
  color: #68768a;
  cursor: pointer;
}

.close-btn:hover {
  background: #e8edf5;
}

.modal-body {
  display: flex;
  flex-direction: column;
  gap: 19px;
  padding: 24px 25px;
}

.modal-body .form-error {
  margin: 0;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-group > label {
  color: #36465c;
  font-size: 12px;
  font-weight: 700;
}

.form-group > label > span {
  color: #e14d4d;
}

.form-group input:not([type='radio']),
.form-group select,
.form-group textarea {
  width: 100%;
  box-sizing: border-box;
  padding: 12px 13px;
  border: 1px solid #dfe5ed;
  border-radius: 8px;
  outline: none;
  background: #fff;
  color: #26364b;
  font-family: inherit;
  font-size: 13px;
}

.form-group textarea {
  resize: vertical;
  min-height: 88px;
}

.form-group > small {
  color: #8b96a5;
  font-size: 11px;
}

.status-options {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.radio-option {
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px;
  border: 1px solid #e1e7ef;
  border-radius: 9px;
  cursor: pointer;
}

.radio-option:has(input:checked) {
  border-color: #76a5f4;
  background: #f4f8ff;
}

.radio-option input {
  position: absolute;
  opacity: 0;
}

.radio-indicator {
  width: 15px;
  height: 15px;
  flex-shrink: 0;
  border: 1px solid #bac5d3;
  border-radius: 50%;
}

.radio-option input:checked + .radio-indicator {
  border: 5px solid #1769e8;
}

.radio-option strong,
.radio-option small {
  display: block;
}

.radio-option strong {
  color: #36465c;
  font-size: 12px;
}

.radio-option small {
  margin-top: 4px;
  color: #8994a3;
  font-size: 10px;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 10px;
  padding: 17px 25px;
  border-top: 1px solid #edf0f5;
  background: #fcfdff;
}

.btn-cancel {
  border: 1px solid #dfe5ed;
  background: #fff;
  color: #647287;
}

.btn-cancel:hover {
  background: #f5f7fa;
}

.btn-danger {
  border: 1px solid #d93838;
  background: #d93838;
  color: #fff;
}

.btn-danger:hover {
  background: #bd2929;
}

.confirm-card {
  max-width: 410px;
  padding: 28px;
  text-align: center;
}

.confirm-icon {
  display: grid;
  place-items: center;
  width: 56px;
  height: 56px;
  margin: 0 auto 17px;
  border-radius: 50%;
  background: #fff0f0;
  color: #d93838;
  font-size: 24px;
}

.confirm-card p {
  margin: 12px 0 22px;
  color: #788598;
  font-size: 13px;
  line-height: 1.7;
}

.confirm-card .form-error {
  margin: 0 0 15px;
  text-align: left;
}

.confirm-actions {
  display: flex;
  justify-content: center;
  gap: 10px;
}

.toast-message {
  position: fixed;
  right: 24px;
  bottom: 24px;
  z-index: 3000;
  display: flex;
  align-items: center;
  gap: 10px;
  max-width: min(420px, calc(100vw - 32px));
  padding: 14px 15px;
  border: 1px solid #d5f0e1;
  border-radius: 11px;
  background: #fff;
  color: #26754f;
  box-shadow: 0 8px 30px rgba(22, 38, 63, 0.14);
  font-size: 13px;
}

.toast-message.error {
  border-color: #ffdada;
  color: #bd3535;
}

.toast-message > i {
  font-size: 18px;
}

.toast-message button {
  display: grid;
  place-items: center;
  margin-left: 5px;
  border: 0;
  background: transparent;
  color: inherit;
  font-size: 18px;
  cursor: pointer;
}

.toast-enter-active,
.toast-leave-active {
  transition: all 0.22s ease;
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(10px);
}

/* Responsive */
@media (max-width: 1200px) {
  .page-body {
    padding: 24px;
  }

  .summary-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 950px) {
  .app-layout {
    display: flex;
    flex-direction: row;
    width: 100%;
  }

  .main-content {
    flex: 1 1 0;
    width: 0;
    min-width: 0;
    margin: 0;
  }

  .page-body {
    padding: 76px 16px 24px;
  }

  .page-header {
    align-items: flex-start;
    flex-direction: column;
  }
}

@media (max-width: 600px) {
  .page-body {
    padding: 70px 12px 20px;
  }

  .page-header {
    gap: 16px;
    margin-bottom: 20px;
  }

  .page-header h1 {
    font-size: 23px;
  }

  .page-header p {
    line-height: 1.6;
  }

  .btn-primary {
    min-height: 42px;
  }

  .summary-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
    margin-bottom: 18px;
  }

  .summary-card {
    gap: 10px;
    padding: 14px 11px;
  }

  .summary-icon {
    width: 36px;
    height: 36px;
    border-radius: 9px;
    font-size: 17px;
  }

  .summary-card span {
    font-size: 10px;
    line-height: 1.4;
  }

  .summary-card h3 {
    font-size: 22px;
  }

  .table-heading {
    align-items: flex-start;
    padding: 18px 15px;
  }

  .table-heading h2 {
    font-size: 15px;
  }

  .table-heading p {
    line-height: 1.5;
  }

  .filters {
    flex-direction: column;
    padding: 0 15px 17px;
  }

  .search-box,
  .filter-select {
    flex: 1 1 auto;
    width: 100%;
    min-height: 42px;
  }

  .table-footer {
    padding: 14px 15px;
  }

  .page-note {
    font-size: 11px;
  }

  .modal-overlay {
    align-items: flex-start;
    padding: 12px;
  }

  .modal-card {
    margin: auto 0;
    max-height: calc(100dvh - 24px);
  }

  .modal-header,
  .modal-body {
    padding: 18px;
  }

  .modal-footer {
    padding: 14px 18px;
  }

  .status-options {
    grid-template-columns: 1fr;
  }

  .toast-message {
    right: 12px;
    bottom: 12px;
  }
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
</style>
