
<template>
  <div class="app-layout">
    <SidebarMenuView />

    <main class="main-content">
      <ShopTopbar />

      <section class="page-body">
        <div class="page-heading">
          <div>
            <h4>Product Categories</h4>
            <p>Manage your shop's product categories</p>
          </div>
          <button class="btn btn-primary" @click="openAddModal">
            <i class="bi bi-plus-lg me-2"></i>Add Category
          </button>
        </div>

        <div class="row g-3 mb-4">
          <div class="col-md-4">
            <div class="summary-card">
              <div class="summary-icon purple"><i class="bi bi-grid"></i></div>
              <div><span>Total Categories</span><h3>{{ pagination.total }}</h3></div>
            </div>
          </div>
          <div class="col-md-4">
            <div class="summary-card">
              <div class="summary-icon green"><i class="bi bi-check-circle"></i></div>
              <div><span>Active Categories</span><h3>{{ activeCount }}</h3></div>
            </div>
          </div>
          <div class="col-md-4">
            <div class="summary-card">
              <div class="summary-icon orange"><i class="bi bi-x-circle"></i></div>
              <div><span>Inactive Categories</span><h3>{{ inactiveCount }}</h3></div>
            </div>
          </div>
        </div>

        <div class="content-card">
          <div class="table-heading">
            <div>
              <h5>All Categories</h5>
              <p>View, create and manage product categories</p>
            </div>
          </div>

          <div class="filters">
            <div class="search-box">
              <i class="bi bi-search"></i>
              <input
                v-model="searchInput"
                class="form-control"
                placeholder="Search category name..."
                @keyup.enter="applyFilters"
              />
            </div>

            <select v-model="statusFilter" class="form-select status-filter" @change="applyFilters">
              <option value="">All Status</option>
              <option value="1">Active</option>
              <option value="0">Inactive</option>
            </select>

            <button class="btn btn-light filter-btn" @click="applyFilters">
              <i class="bi bi-funnel me-1"></i>Search
            </button>
            <button class="btn btn-light filter-btn" @click="resetFilters">Reset</button>
          </div>

          <div v-if="errorMessage" class="alert alert-danger mx-3">
            {{ errorMessage }}
            <button class="btn btn-sm btn-outline-danger ms-2" @click="loadCategories">Retry</button>
          </div>

          <div v-if="loading" class="loading-state">
            <div class="spinner-border text-primary"></div>
            <p class="mt-3">Loading categories...</p>
          </div>

          <div v-else class="table-responsive">
            <table class="table categories-table align-middle mb-0">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Description</th>
                  <th>Products</th>
                  <th>Status</th>
                  <th>Created Date</th>
                  <th class="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="category in categories" :key="category.id">
                  <td>
                    <div class="category-cell">
                      <div class="category-icon" :style="categoryStyle(category.name)">
                        <i :class="categoryStyle(category.name).icon"></i>
                      </div>
                      <div>
                        <strong>{{ category.name }}</strong>
                        <small class="d-block text-muted">{{ category.slug || 'No slug' }}</small>
                      </div>
                    </div>
                  </td>
                  <td><span class="description-text">{{ category.description || '—' }}</span></td>
                  <td><span class="text-muted">—</span><small class="d-block text-muted">Products module pending</small></td>
                  <td>
                    <span class="status-badge" :class="category.status ? 'active' : 'inactive'">
                      <span class="status-dot"></span>
                      {{ category.status ? 'Active' : 'Inactive' }}
                    </span>
                  </td>
                  <td>{{ formatDate(category.created_at) }}</td>
                  <td>
                    <div class="action-buttons">
                      <button class="action-btn view" title="View" @click="openViewModal(category)">
                        <i class="bi bi-eye"></i>
                      </button>
                      <button class="action-btn edit" title="Edit" @click="openEditModal(category)">
                        <i class="bi bi-pencil-square"></i>
                      </button>
                      <button class="action-btn toggle" title="Toggle status"
                        :disabled="busyId === category.id" @click="toggleStatus(category)">
                        <i :class="category.status ? 'bi bi-toggle-on' : 'bi bi-toggle-off'"></i>
                      </button>
                      <button class="action-btn delete" title="Delete" @click="askDelete(category)">
                        <i class="bi bi-trash"></i>
                      </button>
                    </div>
                  </td>
                </tr>
                <tr v-if="!categories.length">
                  <td colspan="6">
                    <div class="empty-state">
                      <i class="bi bi-folder2-open"></i>
                      <h6>No categories found</h6>
                      <p>Add a category or change your search filters.</p>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div v-if="!loading && pagination.lastPage > 1" class="pagination-footer">
            <span>Showing {{ pagination.from }}–{{ pagination.to }} of {{ pagination.total }}</span>
            <div class="pagination-controls">
              <button class="btn btn-sm btn-light" :disabled="pagination.currentPage <= 1"
                @click="changePage(pagination.currentPage - 1)">
                <i class="bi bi-chevron-left"></i>
              </button>
              <span>{{ pagination.currentPage }} / {{ pagination.lastPage }}</span>
              <button class="btn btn-sm btn-light" :disabled="pagination.currentPage >= pagination.lastPage"
                @click="changePage(pagination.currentPage + 1)">
                <i class="bi bi-chevron-right"></i>
              </button>
            </div>
          </div>
        </div>
      </section>
    </main>

    <!-- Add / Edit Modal -->
    <div v-if="showFormModal" class="modal-backdrop-custom" @click.self="closeFormModal">
      <div class="custom-modal">
        <div class="modal-header-custom">
          <div>
            <h5>{{ editingCategory ? 'Edit Category' : 'Add New Category' }}</h5>
            <p>{{ editingCategory ? 'Update category information.' : 'Enter your new category details.' }}</p>
          </div>
          <button class="close-btn" @click="closeFormModal"><i class="bi bi-x-lg"></i></button>
        </div>

        <form @submit.prevent="saveCategory">
          <div class="modal-body-custom">
            <div class="mb-3">
              <label class="form-label">Category Name <span class="text-danger">*</span></label>
              <input v-model.trim="form.name" class="form-control" maxlength="100"
                placeholder="e.g. Cosmetics" required />
              <small v-if="fieldErrors.name" class="text-danger">{{ fieldErrors.name[0] }}</small>
            </div>

            <div class="mb-3">
              <label class="form-label">Slug</label>
              <input v-model.trim="form.slug" class="form-control" maxlength="120"
                placeholder="e.g. cosmetics" />
              <small v-if="fieldErrors.slug" class="text-danger d-block">{{ fieldErrors.slug[0] }}</small>
            </div>

            <div class="mb-3">
              <label class="form-label">Description</label>
              <textarea v-model.trim="form.description" class="form-control" rows="3" maxlength="1000"></textarea>
              <small v-if="fieldErrors.description" class="text-danger">{{ fieldErrors.description[0] }}</small>
            </div>

            <div class="mb-3">
              <label class="form-label d-block">Category Icon Preview</label>
              <div class="icon-picker">
                <button v-for="item in iconOptions" :key="item.icon" type="button"
                  class="icon-option" :class="{ selected: selectedIcon === item.icon }"
                  :title="item.label" @click="selectedIcon = item.icon">
                  <i :class="item.icon"></i>
                </button>
              </div>
              <div class="selected-preview mt-3">
                <div class="category-icon" :style="selectedStyle"><i :class="selectedIcon"></i></div>
                <span>{{ form.name || 'Category preview' }}</span>
              </div>
              <small class="text-muted">Icon is a visual setting and is not saved in the current database schema.</small>
            </div>

            <div class="status-form-row">
              <div>
                <strong>Category Status</strong>
                <small class="d-block text-muted">Inactive categories remain in your records.</small>
              </div>
              <div class="form-check form-switch">
                <input id="categoryStatus" v-model="form.status" class="form-check-input" type="checkbox" />
                <label class="form-check-label" for="categoryStatus">
                  {{ form.status ? 'Active' : 'Inactive' }}
                </label>
              </div>
            </div>

            <div v-if="formError" class="alert alert-danger mt-3 mb-0">{{ formError }}</div>
          </div>

          <div class="modal-footer-custom">
            <button type="button" class="btn btn-light" :disabled="saving" @click="closeFormModal">Cancel</button>
            <button type="submit" class="btn btn-primary" :disabled="saving">
              <span v-if="saving" class="spinner-border spinner-border-sm me-2"></span>
              {{ saving ? 'Saving...' : editingCategory ? 'Update Category' : 'Save Category' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- View Modal -->
    <div v-if="showViewModal" class="modal-backdrop-custom" @click.self="showViewModal = false">
      <div class="custom-modal view-modal">
        <div class="modal-header-custom">
          <div><h5>Category Details</h5><p>View category information</p></div>
          <button class="close-btn" @click="showViewModal = false"><i class="bi bi-x-lg"></i></button>
        </div>
        <div v-if="selectedCategory" class="modal-body-custom">
          <div class="view-category-heading">
            <div class="category-icon large" :style="categoryStyle(selectedCategory.name)">
              <i :class="categoryStyle(selectedCategory.name).icon"></i>
            </div>
            <div>
              <h5>{{ selectedCategory.name }}</h5>
              <span class="status-badge" :class="selectedCategory.status ? 'active' : 'inactive'">
                <span class="status-dot"></span>{{ selectedCategory.status ? 'Active' : 'Inactive' }}
              </span>
            </div>
          </div>
          <div class="detail-row"><span>Slug</span><strong>{{ selectedCategory.slug || '—' }}</strong></div>
          <div class="detail-row"><span>Description</span><strong>{{ selectedCategory.description || '—' }}</strong></div>
          <div class="detail-row"><span>Created</span><strong>{{ formatDate(selectedCategory.created_at) }}</strong></div>
          <div class="detail-row"><span>Updated</span><strong>{{ formatDate(selectedCategory.updated_at) }}</strong></div>
        </div>
        <div class="modal-footer-custom">
          <button class="btn btn-light" @click="showViewModal = false">Close</button>
          <button v-if="selectedCategory" class="btn btn-primary" @click="openEditModal(selectedCategory)">
            <i class="bi bi-pencil-square me-1"></i>Edit Category
          </button>
        </div>
      </div>
    </div>

    <!-- Delete Confirmation -->
    <div v-if="showDeleteModal" class="modal-backdrop-custom" @click.self="showDeleteModal = false">
      <div class="custom-modal delete-modal">
        <div class="delete-icon"><i class="bi bi-trash"></i></div>
        <h5 class="text-center">Delete Category?</h5>
        <p class="text-muted text-center">
          Are you sure you want to delete <strong>{{ selectedCategory?.name }}</strong>?
        </p>
        <div v-if="deleteError" class="alert alert-danger">{{ deleteError }}</div>
        <div class="delete-actions">
          <button class="btn btn-light" :disabled="deleting" @click="showDeleteModal = false">Cancel</button>
          <button class="btn btn-danger" :disabled="deleting" @click="confirmDelete">
            <span v-if="deleting" class="spinner-border spinner-border-sm me-2"></span>
            {{ deleting ? 'Deleting...' : 'Yes, Delete' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Toast -->
    <div v-if="toast.message" class="toast-message" :class="toast.type">
      <i :class="toast.type === 'success' ? 'bi bi-check-circle-fill' : 'bi bi-exclamation-circle-fill'"></i>
      {{ toast.message }}
      <button @click="toast.message = ''"><i class="bi bi-x"></i></button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import api from '@/services/api'
import SidebarMenuView from './SidebarMenuView.vue'
import ShopTopbar from './ShopTopbar.vue'

const categories = ref([])
const loading = ref(false)
const saving = ref(false)
const deleting = ref(false)
const busyId = ref(null)

const searchInput = ref('')
const appliedSearch = ref('')
const statusFilter = ref('')
const currentPage = ref(1)

const pagination = ref({
  currentPage: 1,
  lastPage: 1,
  total: 0,
  from: 0,
  to: 0
})

const errorMessage = ref('')
const formError = ref('')
const deleteError = ref('')
const fieldErrors = ref({})
const toast = ref({ message: '', type: 'success' })

const showFormModal = ref(false)
const showViewModal = ref(false)
const showDeleteModal = ref(false)

const editingCategory = ref(null)
const selectedCategory = ref(null)
const selectedIcon = ref('bi bi-grid')

const defaultForm = () => ({
  name: '',
  slug: '',
  description: '',
  status: true
})

const form = ref(defaultForm())

const iconOptions = [
  { label: 'General', icon: 'bi bi-grid' },
  { label: 'Cosmetics', icon: 'bi bi-droplet-half' },
  { label: 'Clothing', icon: 'bi bi-bag' },
  { label: 'Sari', icon: 'bi bi-stars' },
  { label: 'Shampoo', icon: 'bi bi-moisture' },
  { label: 'Accessories', icon: 'bi bi-gem' },
  { label: 'Fabric', icon: 'bi bi-scissors' },
  { label: 'Other', icon: 'bi bi-box-seam' }
]

const iconStyles = [
  { icon: 'bi bi-droplet-half', color: '#087f8c', background: '#dff7f7' },
  { icon: 'bi bi-bag', color: '#7c3aed', background: '#f0e8ff' },
  { icon: 'bi bi-stars', color: '#b7791f', background: '#fff3d5' },
  { icon: 'bi bi-moisture', color: '#2563eb', background: '#e3efff' },
  { icon: 'bi bi-gem', color: '#db2777', background: '#ffe5f0' },
  { icon: 'bi bi-scissors', color: '#0f766e', background: '#d9f7ee' },
  { icon: 'bi bi-grid', color: '#6d28d9', background: '#eee7ff' },
  { icon: 'bi bi-box-seam', color: '#b45309', background: '#fff0dd' }
]

const selectedStyle = computed(() => {
  return iconStyles.find(item => item.icon === selectedIcon.value) || iconStyles[6]
})

const activeCount = computed(() =>
  categories.value.filter(category => Boolean(category.status)).length
)

const inactiveCount = computed(() =>
  categories.value.filter(category => !category.status).length
)

function categoryStyle(name = '') {
  const value = name.toLowerCase()

  if (/cosmetic|makeup|beauty|cream|skin/.test(value)) return iconStyles[0]
  if (/sari|sharee/.test(value)) return iconStyles[2]
  if (/cloth|dress|panjabi|lungi|shirt|garment/.test(value)) return iconStyles[1]
  if (/shampoo|hair|soap|body|wash/.test(value)) return iconStyles[3]
  if (/jewel|accessor|ornament|gem/.test(value)) return iconStyles[4]
  if (/fabric|kapor|meter|tailor/.test(value)) return iconStyles[5]
  if (/other|general|misc/.test(value)) return iconStyles[7]

  return iconStyles[6]
}

function formatDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'

  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  }).format(date)
}

function showToast(message, type = 'success') {
  toast.value = { message, type }
}

function getErrorMessage(error, fallback) {
  if (error.response?.status === 401) {
    return 'Login session expired or token missing. Please log in again.'
  }
  if (error.response?.status === 403) {
    return 'You do not have permission to perform this action.'
  }
  if (error.response?.status === 422) {
    return error.response?.data?.message || 'Please check the information entered.'
  }
  if (error.response?.status === 409) {
    return error.response?.data?.message || 'A duplicate value already exists.'
  }
  if (!error.response) {
    return 'Cannot connect to the API. Check the Laravel server and API URL.'
  }
  return error.response?.data?.message || fallback
}

function extractValidationErrors(error) {
  fieldErrors.value = error.response?.data?.errors || {}
}

async function loadCategories() {
  loading.value = true
  errorMessage.value = ''

  try {
    const params = { page: currentPage.value, per_page: 10 }

    if (appliedSearch.value.trim()) params.search = appliedSearch.value.trim()
    if (statusFilter.value !== '') params.status = statusFilter.value

    const response = await api.get('/product-categories', { params })
    const result = response.data

    categories.value = Array.isArray(result.data) ? result.data : []

    pagination.value = {
      currentPage: result.current_page || 1,
      lastPage: result.last_page || 1,
      total: result.total || 0,
      from: result.from || 0,
      to: result.to || 0
    }
  } catch (error) {
    errorMessage.value = getErrorMessage(error, 'Failed to load product categories.')
    categories.value = []
  } finally {
    loading.value = false
  }
}

function applyFilters() {
  appliedSearch.value = searchInput.value
  currentPage.value = 1
  loadCategories()
}

function resetFilters() {
  searchInput.value = ''
  appliedSearch.value = ''
  statusFilter.value = ''
  currentPage.value = 1
  loadCategories()
}

function changePage(page) {
  if (page < 1 || page > pagination.value.lastPage) return
  currentPage.value = page
  loadCategories()
}

function openAddModal() {
  editingCategory.value = null
  form.value = defaultForm()
  selectedIcon.value = 'bi bi-grid'
  fieldErrors.value = {}
  formError.value = ''
  showFormModal.value = true
}

function openEditModal(category) {
  editingCategory.value = category
  form.value = {
    name: category.name || '',
    slug: category.slug || '',
    description: category.description || '',
    status: Boolean(category.status)
  }
  selectedIcon.value = categoryStyle(category.name).icon
  fieldErrors.value = {}
  formError.value = ''
  showViewModal.value = false
  showFormModal.value = true
}

function closeFormModal() {
  if (saving.value) return
  showFormModal.value = false
}

async function saveCategory() {
  fieldErrors.value = {}
  formError.value = ''

  if (!form.value.name.trim()) {
    fieldErrors.value = { name: ['Category name is required.'] }
    return
  }

  saving.value = true

  const payload = {
    name: form.value.name.trim(),
    slug: form.value.slug.trim() || null,
    description: form.value.description.trim() || null,
    status: Boolean(form.value.status)
  }

  try {
    if (editingCategory.value) {
      await api.put(`/product-categories/${editingCategory.value.id}`, payload)
      showToast('Category updated successfully.')
    } else {
      await api.post('/product-categories', payload)
      showToast('Category created successfully.')
    }

    showFormModal.value = false
    await loadCategories()
  } catch (error) {
    extractValidationErrors(error)
    formError.value = getErrorMessage(error, 'Unable to save category.')
  } finally {
    saving.value = false
  }
}

async function toggleStatus(category) {
  if (busyId.value !== null) return
  busyId.value = category.id

  try {
    await api.put(`/product-categories/${category.id}`, {
      name: category.name,
      slug: category.slug || null,
      description: category.description || null,
      status: !Boolean(category.status)
    })

    showToast(`Category ${category.status ? 'deactivated' : 'activated'} successfully.`)
    await loadCategories()
  } catch (error) {
    showToast(getErrorMessage(error, 'Unable to update category status.'), 'error')
  } finally {
    busyId.value = null
  }
}

function openViewModal(category) {
  selectedCategory.value = category
  showViewModal.value = true
}

function askDelete(category) {
  selectedCategory.value = category
  deleteError.value = ''
  showDeleteModal.value = true
}

async function confirmDelete() {
  if (!selectedCategory.value || deleting.value) return

  deleting.value = true
  deleteError.value = ''

  try {
    await api.delete(`/product-categories/${selectedCategory.value.id}`)
    showDeleteModal.value = false
    showToast('Category deleted successfully.')

    if (categories.value.length === 1 && currentPage.value > 1) {
      currentPage.value--
    }

    await loadCategories()
  } catch (error) {
    deleteError.value = getErrorMessage(
      error,
      'Unable to delete category. It may be linked to products.'
    )
  } finally {
    deleting.value = false
  }
}

onMounted(loadCategories)
</script>

<style scoped>
.app-layout {
  min-height: 100vh;
  background: #f7f8fc;
  color: #202938;
}

.main-content {
  min-width: 0;
  
}

.page-body {
  padding: 28px 30px;
}

.page-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  margin-bottom: 25px;
}

.page-heading h4 {
  font-size: 21px;
  font-weight: 700;
  margin-bottom: 5px;
}

.page-heading p,
.table-heading p,
.modal-header-custom p {
  font-size: 13px;
  color: #778195;
  margin-bottom: 0;
}

.page-heading .btn {
  border-radius: 9px;
  padding: 10px 16px;
  white-space: nowrap;
}

.summary-card {
  min-height: 112px;
  padding: 22px;
  background: #fff;
  border: 1px solid #edf0f5;
  border-radius: 14px;
  display: flex;
  align-items: center;
  gap: 16px;
}

.summary-icon {
  width: 50px;
  height: 50px;
  flex-shrink: 0;
  border-radius: 13px;
  display: grid;
  place-items: center;
  font-size: 23px;
}

.summary-icon.purple { color: #6d4aff; background: #f0ebff; }
.summary-icon.green { color: #11966c; background: #e2f8ef; }
.summary-icon.orange { color: #d97706; background: #fff0d8; }

.summary-card span {
  font-size: 13px;
  color: #778195;
}

.summary-card h3 {
  margin: 4px 0 0;
  font-size: 26px;
  font-weight: 750;
}

.content-card {
  background: #fff;
  border: 1px solid #edf0f5;
  border-radius: 14px;
  overflow: hidden;
}

.table-heading {
  padding: 23px 24px;
}

.table-heading h5 {
  font-size: 17px;
  font-weight: 700;
  margin-bottom: 5px;
}

.filters {
  padding: 0 24px 22px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.search-box {
  position: relative;
  flex: 1;
  min-width: 180px;
}

.search-box > i {
  position: absolute;
  left: 13px;
  top: 50%;
  transform: translateY(-50%);
  color: #8b95a7;
}

.search-box input { padding-left: 38px; }

.form-control,
.form-select {
  min-height: 42px;
  border-color: #e4e8f0;
  border-radius: 8px;
  font-size: 13px;
}

.form-control:focus,
.form-select:focus {
  border-color: #8ba5ff;
  box-shadow: 0 0 0 3px #365fe814;
}

.status-filter { max-width: 160px; }

.filter-btn {
  min-height: 42px;
  border: 1px solid #e4e8f0;
  color: #445066;
  background: #fff;
}

.categories-table thead th {
  padding: 15px 18px;
  background: #f8f9fc;
  color: #7b8495;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: .35px;
  white-space: nowrap;
  border-bottom: 1px solid #edf0f5;
}

.categories-table tbody td {
  padding: 16px 18px;
  border-color: #f0f2f6;
  font-size: 13px;
}

.category-cell {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 170px;
}

.category-cell strong { font-size: 13px; font-weight: 650; }
.category-cell small { font-size: 11px; margin-top: 4px; }

.category-icon {
  width: 43px;
  height: 43px;
  flex-shrink: 0;
  border-radius: 11px;
  display: grid;
  place-items: center;
  font-size: 19px;
}

.category-icon.large { width: 58px; height: 58px; font-size: 25px; }

.description-text {
  display: inline-block;
  max-width: 210px;
  color: #667085;
  overflow-wrap: anywhere;
}

.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 6px 10px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 650;
  white-space: nowrap;
}

.status-badge.active { color: #12815b; background: #e4f8ef; }
.status-badge.inactive { color: #737d8e; background: #eef0f4; }

.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
}

.action-buttons {
  display: flex;
  justify-content: flex-end;
  gap: 6px;
  white-space: nowrap;
}

.action-btn {
  width: 31px;
  height: 31px;
  border: 0;
  border-radius: 7px;
  display: grid;
  place-items: center;
  background: #f3f5f9;
  color: #667085;
}

.action-btn:disabled { opacity: .5; cursor: wait; }
.action-btn.view { color: #2563eb; background: #eaf1ff; }
.action-btn.edit { color: #8b5cf6; background: #f0eaff; }
.action-btn.toggle { color: #0f9270; background: #e4f8f1; }
.action-btn.delete { color: #dc4545; background: #fff0f0; }

.empty-state,
.loading-state {
  min-height: 230px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  color: #667085;
}

.empty-state > i { font-size: 36px; color: #aab2c1; margin-bottom: 12px; }
.empty-state h6 { color: #344054; font-weight: 700; }
.empty-state p { font-size: 13px; }

.pagination-footer {
  padding: 17px 24px;
  border-top: 1px solid #edf0f5;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
  font-size: 12px;
  color: #667085;
}

.pagination-controls { display: flex; align-items: center; gap: 12px; }

.modal-backdrop-custom {
  position: fixed;
  inset: 0;
  z-index: 2000;
  padding: 20px;
  background: rgba(18, 25, 42, .48);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow-y: auto;
}

.custom-modal {
  width: 100%;
  max-width: 570px;
  max-height: calc(100vh - 40px);
  overflow-y: auto;
  background: #fff;
  border-radius: 15px;
  box-shadow: 0 24px 80px #10182830;
}

.modal-header-custom {
  padding: 22px 24px;
  border-bottom: 1px solid #edf0f5;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
}

.modal-header-custom h5 { font-size: 18px; font-weight: 750; margin-bottom: 6px; }

.close-btn {
  border: 0;
  background: #f2f4f7;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  color: #667085;
}

.modal-body-custom { padding: 23px 24px; }
.modal-body-custom .form-label { font-size: 13px; font-weight: 650; color: #344054; }
.modal-body-custom textarea { resize: vertical; }

.icon-picker { display: flex; flex-wrap: wrap; gap: 9px; }

.icon-option {
  width: 41px;
  height: 41px;
  border: 1px solid #e4e8f0;
  background: #fff;
  color: #596579;
  border-radius: 9px;
  font-size: 18px;
}

.icon-option.selected { border: 2px solid #365fe8; background: #edf2ff; color: #365fe8; }

.selected-preview { display: flex; align-items: center; gap: 10px; font-size: 13px; font-weight: 600; }

.status-form-row {
  padding: 15px;
  border: 1px solid #edf0f5;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
}

.status-form-row strong { font-size: 13px; }
.status-form-row small { font-size: 11px; margin-top: 5px; }

.status-form-row .form-check {
  display: flex;
  align-items: center;
  gap: 8px;
  padding-left: 0;
  margin: 0;
  white-space: nowrap;
}

.status-form-row .form-check-input {
  float: none;
  margin: 0;
  width: 35px;
  height: 19px;
  cursor: pointer;
}

.status-form-row .form-check-label { font-size: 12px; }

.modal-footer-custom {
  padding: 17px 24px;
  border-top: 1px solid #edf0f5;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.modal-footer-custom .btn { min-height: 39px; border-radius: 8px; font-size: 13px; }
.view-modal { max-width: 500px; }

.view-category-heading {
  display: flex;
  align-items: center;
  gap: 15px;
  padding-bottom: 20px;
  border-bottom: 1px solid #edf0f5;
  margin-bottom: 8px;
}

.view-category-heading h5 { font-size: 17px; font-weight: 750; margin-bottom: 8px; }

.detail-row {
  padding: 13px 0;
  border-bottom: 1px solid #f0f2f6;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20px;
  font-size: 12px;
}

.detail-row:last-child { border-bottom: 0; }
.detail-row span { color: #778195; flex-shrink: 0; }
.detail-row strong { text-align: right; overflow-wrap: anywhere; font-weight: 600; }

.delete-modal { max-width: 410px; padding: 30px; }
.delete-icon {
  width: 54px;
  height: 54px;
  margin: 0 auto 17px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  color: #dc4545;
  background: #fff0f0;
  font-size: 24px;
}
.delete-modal h5 { font-size: 18px; font-weight: 750; }
.delete-modal p { font-size: 13px; line-height: 1.7; margin: 12px 0 22px; }
.delete-actions { display: flex; justify-content: center; gap: 10px; }
.delete-actions .btn { min-width: 115px; }

.toast-message {
  position: fixed;
  z-index: 3000;
  right: 24px;
  bottom: 24px;
  max-width: min(420px, calc(100vw - 32px));
  padding: 14px 16px;
  border-radius: 10px;
  background: #fff;
  box-shadow: 0 8px 35px #10182820;
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 13px;
}

.toast-message.success > i { color: #11966c; }
.toast-message.error > i { color: #dc4545; }
.toast-message button { border: 0; background: transparent; margin-left: auto; color: #667085; font-size: 18px; }

@media (max-width: 991px) {
  .main-content { margin-left: 0; }
  .page-body { padding: 20px 16px; }
}

@media (max-width: 600px) {
  .page-heading { align-items: flex-start; flex-direction: column; }
  .filters { padding: 0 15px 18px; flex-wrap: wrap; }
  .search-box { flex-basis: 100%; }
  .status-filter { flex: 1; max-width: none; }
  .categories-table thead th,
  .categories-table tbody td { padding: 13px 12px; }
  .pagination-footer { padding: 15px; align-items: flex-start; flex-direction: column; }
  .modal-backdrop-custom { padding: 10px; }
  .custom-modal { max-height: calc(100vh - 20px); }
  .modal-body-custom,
  .modal-header-custom,
  .modal-footer-custom { padding-left: 17px; padding-right: 17px; }
  .status-form-row { align-items: flex-start; flex-direction: column; }
  .delete-modal { padding: 24px 18px; }
}
.app-layout {
  display: flex;
  align-items: flex-start;
  
  background: #f7f8fc;
  color: #202938;
}

.main-content {
  flex: 1;
  min-width: 0;
  width: calc(100% - 260px);
}
@media (max-width: 950px) {
  .main-content {
    margin-left: 0;
    width: 100%;
  }
}
.app-layout {
  display: flex;
  min-height: 100vh;
  background: #f7f8fc;
  color: #202938;
  overflow-x: hidden; /* ডান দিকে স্ক্রিন বেড়ে যাওয়া রোধ করবে */
}

.main-content {
  flex: 1;
  min-width: 0;
  width: 100%; /* ফিক্সড উইথ বাদ দিয়ে ১০০% দেওয়া হলো */
}

@media (max-width: 991px) {
  .app-layout {
    flex-direction: column; /* মোবাইল স্ক্রিনে সাইডবার উপরে এবং মেইন কন্টেন্ট নিচে থাকবে */
  }
  .main-content {
    width: 100%;
  }
}
@media (max-width: 950px) {
  .sidebar-wrapper {
    width: 0;
    min-width: 0;
    flex: 0 0 0;
  }
}
</style>
