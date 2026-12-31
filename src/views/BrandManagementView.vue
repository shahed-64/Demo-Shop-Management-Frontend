<template>
  <div class="app-layout">
    <SidebarMenuView />
    <main class="brands-main">
      <!-- Page Header -->
      <div class="page-header">
        <div>
          <div class="breadcrumb">
            <span>Products</span>
            <i class="bi bi-chevron-right"></i>
            <span class="breadcrumb-active">Brands Management</span>
          </div>

          <h1>Brands Management</h1>
          <p class="page-subtitle">
            Manage your product brands and organize them by category.
          </p>
        </div>

        <button class="btn-primary" @click="openAddModal">
          <i class="bi bi-plus-lg"></i>
          Add New Brand
        </button>
      </div>

      <!-- Error Message -->
      <div v-if="errorMessage" class="alert alert-error">
        <i class="bi bi-exclamation-circle"></i>
        <span>{{ errorMessage }}</span>
        <button class="alert-close" @click="errorMessage = ''">
          <i class="bi bi-x-lg"></i>
        </button>
      </div>

      <!-- Success Message -->
      <div v-if="successMessage" class="alert alert-success">
        <i class="bi bi-check-circle"></i>
        <span>{{ successMessage }}</span>
        <button class="alert-close" @click="successMessage = ''">
          <i class="bi bi-x-lg"></i>
        </button>
      </div>

      <!-- Summary Cards -->
      <div class="summary-grid">
        <div class="summary-card">
          <div class="summary-icon icon-blue">
            <i class="bi bi-tags"></i>
          </div>
          <div class="summary-info">
            <span class="summary-label">Total Brands</span>
            <h2>{{ brands.length }}</h2>
            <span class="summary-note">All registered brands</span>
          </div>
        </div>

        <div class="summary-card">
          <div class="summary-icon icon-green">
            <i class="bi bi-check-circle"></i>
          </div>
          <div class="summary-info">
            <span class="summary-label">Active Brands</span>
            <h2>{{ activeBrands }}</h2>
            <span class="summary-note">Currently active</span>
          </div>
        </div>

        <div class="summary-card">
          <div class="summary-icon icon-purple">
            <i class="bi bi-box-seam"></i>
          </div>
          <div class="summary-info">
            <span class="summary-label">Total Products</span>
            <h2>{{ totalProducts }}</h2>
            <span class="summary-note">Products linked to brands</span>
          </div>
        </div>

        <div class="summary-card">
          <div class="summary-icon icon-orange">
            <i class="bi bi-pause-circle"></i>
          </div>
          <div class="summary-info">
            <span class="summary-label">Inactive Brands</span>
            <h2>{{ inactiveBrands }}</h2>
            <span class="summary-note">Currently inactive</span>
          </div>
        </div>
      </div>

      <!-- Brands Table Card -->
      <section class="content-card">
        <div class="content-card-header">
          <div>
            <h3>All Brands</h3>
            <p>View and manage your registered product brands.</p>
          </div>

          <button
            class="btn-outline"
            :disabled="loading"
            @click="fetchData"
          >
            <i class="bi bi-arrow-clockwise"></i>
            Refresh
          </button>
        </div>

        <!-- Filters -->
        <div class="filter-toolbar">
          <div class="search-box">
            <i class="bi bi-search"></i>
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Search brand name or code..."
            />
            <button
              v-if="searchQuery"
              class="search-clear"
              @click="searchQuery = ''"
            >
              <i class="bi bi-x"></i>
            </button>
          </div>

          <select v-model="filterCategory" class="filter-select">
            <option value="">All Categories</option>
            <option
              v-for="category in categories"
              :key="category.id"
              :value="String(category.id)"
            >
              {{ category.name }}
            </option>
          </select>

          <select v-model="filterStatus" class="filter-select">
            <option value="">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>

          <button class="btn-reset" @click="resetFilters">
            <i class="bi bi-arrow-counterclockwise"></i>
            Reset
          </button>
        </div>

        <!-- Loading -->
        <div v-if="loading" class="loading-state">
          <div class="spinner"></div>
          <p>Loading brands...</p>
        </div>

        <!-- Table -->
        <div v-else class="table-wrapper">
          <table class="brands-table">
            <thead>
              <tr>
                <th>BRAND</th>
                <th>BRAND CODE</th>
                <th>CATEGORY</th>
                <th>PRODUCTS</th>
                <th>STATUS</th>
                <th>CREATED DATE</th>
                <th class="text-right">ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              <tr v-for="brand in filteredBrands" :key="brand.id">
                <td>
                  <div class="brand-cell">
                    <div
                      class="brand-avatar"
                      :style="{
                        color: brand.color,
                        backgroundColor: brand.bg
                      }"
                    >
                      <i :class="brand.icon || 'bi bi-award'"></i>
                    </div>

                    <div class="brand-details">
                      <span class="brand-name">{{ brand.name }}</span>
                      <span class="brand-description">
                        {{ brand.description || 'No description' }}
                      </span>
                    </div>
                  </div>
                </td>

                <td>
                  <span class="brand-code">{{ brand.code }}</span>
                </td>

                <td>
                  <span class="category-badge">
                    {{ brand.category || 'Uncategorized' }}
                  </span>
                </td>

                <td>
                  <span class="product-count">
                    {{ brand.productCount }}
                  </span>
                </td>

                <td>
                  <button
                    class="status-badge"
                    :class="isActive(brand.status) ? 'status-active' : 'status-inactive'"
                    :disabled="busyBrandId === brand.id"
                    :title="isActive(brand.status) ? 'Deactivate brand' : 'Activate brand'"
                    @click="toggleStatus(brand)"
                  >
                    <span class="status-dot"></span>
                    {{ isActive(brand.status) ? 'Active' : 'Inactive' }}
                  </button>
                </td>

                <td class="date-cell">
                  {{ formatDate(brand.createdAt) }}
                </td>

                <td>
                  <div class="action-buttons">
                    <button
                      class="action-btn view-btn"
                      title="View brand"
                      @click="openViewModal(brand)"
                    >
                      <i class="bi bi-eye"></i>
                    </button>

                    <button
                      class="action-btn edit-btn"
                      title="Edit brand"
                      @click="openEditModal(brand)"
                    >
                      <i class="bi bi-pencil-square"></i>
                    </button>

                    <button
                      class="action-btn delete-btn"
                      title="Delete brand"
                      :disabled="busyBrandId === brand.id"
                      @click="confirmDelete(brand)"
                    >
                      <i class="bi bi-trash3"></i>
                    </button>
                  </div>
                </td>
              </tr>

              <tr v-if="filteredBrands.length === 0">
                <td colspan="7">
                  <div class="empty-state">
                    <div class="empty-icon">
                      <i class="bi bi-tags"></i>
                    </div>
                    <h4>No brands found</h4>
                    <p>
                      {{
                        brands.length
                          ? 'Try changing your search or filters.'
                          : 'Add your first brand to get started.'
                      }}
                    </p>

                    <button
                      v-if="brands.length === 0"
                      class="btn-primary"
                      @click="openAddModal"
                    >
                      <i class="bi bi-plus-lg"></i>
                      Add New Brand
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="table-footer">
          <span>
            Showing <strong>{{ filteredBrands.length }}</strong>
            of <strong>{{ brands.length }}</strong> brands
          </span>
        </div>
      </section>
    </main>

    <!-- Add/Edit Modal -->
    <div
      v-if="showFormModal"
      class="modal-overlay"
      @click.self="closeFormModal"
      @keydown.esc="closeFormModal"
    >
      <div class="modal-box">
        <div class="modal-header">
          <div class="modal-heading">
            <div class="modal-icon">
              <i :class="editingBrand ? 'bi bi-pencil-square' : 'bi bi-plus-lg'"></i>
            </div>
            <div>
              <h3>{{ editingBrand ? 'Edit Brand' : 'Add New Brand' }}</h3>
              <p>
                {{
                  editingBrand
                    ? 'Update the brand information below.'
                    : 'Enter the details to register a new brand.'
                }}
              </p>
            </div>
          </div>

          <button class="modal-close" @click="closeFormModal">
            <i class="bi bi-x-lg"></i>
          </button>
        </div>

        <form @submit.prevent="saveBrand">
          <div class="modal-body">
            <div v-if="formError" class="form-error">
              <i class="bi bi-exclamation-circle"></i>
              {{ formError }}
            </div>

            <div class="form-grid">
              <div class="form-group">
                <label for="brandName">
                  Brand Name <span class="required">*</span>
                </label>
                <input
                  id="brandName"
                  v-model.trim="form.name"
                  type="text"
                  maxlength="60"
                  placeholder="e.g. L'Oréal"
                  required
                />
              </div>

              <div class="form-group">
                <label for="brandCode">
                  Brand Code <span class="required">*</span>
                </label>
                <input
                  id="brandCode"
                  v-model.trim="form.code"
                  type="text"
                  maxlength="20"
                  placeholder="e.g. BRD-001"
                  required
                />
              </div>

              <div class="form-group full-width">
                <label for="brandCategory">
                  Product Category <span class="required">*</span>
                </label>
                <select
                  id="brandCategory"
                  v-model="form.category_id"
                  required
                >
                  <option value="" disabled>Select a category</option>
                  <option
                    v-for="category in categories"
                    :key="category.id"
                    :value="String(category.id)"
                  >
                    {{ category.name }}
                  </option>
                </select>

                <small v-if="categories.length === 0" class="field-help">
                  No categories available. Add a product category first.
                </small>
              </div>

              <div class="form-group full-width">
                <label for="brandDescription">Description</label>
                <textarea
                  id="brandDescription"
                  v-model.trim="form.description"
                  rows="3"
                  placeholder="Write a short description about this brand..."
                ></textarea>
              </div>

              <div class="form-group">
                <label for="brandIcon">Brand Icon</label>
                <select id="brandIcon" v-model="form.icon">
                  <option value="bi bi-award">Award</option>
                  <option value="bi bi-tags">Tags</option>
                  <option value="bi bi-gem">Gem</option>
                  <option value="bi bi-stars">Stars</option>
                  <option value="bi bi-bag">Bag</option>
                  <option value="bi bi-heart">Heart</option>
                  <option value="bi bi-flower1">Flower</option>
                  <option value="bi bi-box-seam">Box</option>
                  <option value="bi bi-shop">Shop</option>
                  <option value="bi bi-lightning">Lightning</option>
                </select>
              </div>

              <div class="form-group">
                <label for="brandStatus">Status</label>
                <select id="brandStatus" v-model="form.status">
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              <div class="form-group">
                <label for="brandColor">Icon Color</label>
                <div class="color-input">
                  <input
                    id="brandColor"
                    v-model="form.color"
                    type="color"
                  />
                  <span>{{ form.color }}</span>
                </div>
              </div>

              <div class="form-group">
                <label for="brandBg">Icon Background</label>
                <div class="color-input">
                  <input
                    id="brandBg"
                    v-model="form.bg"
                    type="color"
                  />
                  <span>{{ form.bg }}</span>
                </div>
              </div>

              <div class="form-group full-width">
                <label>Preview</label>
                <div class="brand-preview">
                  <div
                    class="brand-avatar preview-avatar"
                    :style="{
                      color: form.color,
                      backgroundColor: form.bg
                    }"
                  >
                    <i :class="form.icon || 'bi bi-award'"></i>
                  </div>
                  <div>
                    <strong>{{ form.name || 'Brand Name' }}</strong>
                    <span>{{ form.code || 'BRD-001' }}</span>
                  </div>
                  <span
                    class="status-badge"
                    :class="form.status === 'Active' ? 'status-active' : 'status-inactive'"
                  >
                    <span class="status-dot"></span>
                    {{ form.status }}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div class="modal-footer">
            <button
              type="button"
              class="btn-outline"
              :disabled="saving"
              @click="closeFormModal"
            >
              Cancel
            </button>

            <button
              type="submit"
              class="btn-primary"
              :disabled="saving || categories.length === 0"
            >
              <span v-if="saving" class="button-spinner"></span>
              <i v-else :class="editingBrand ? 'bi bi-check-lg' : 'bi bi-plus-lg'"></i>
              {{ saving ? 'Saving...' : editingBrand ? 'Update Brand' : 'Create Brand' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- View Modal -->
    <div
      v-if="showViewModal && selectedBrand"
      class="modal-overlay"
      @click.self="closeViewModal"
    >
      <div class="modal-box view-modal">
        <div class="modal-header">
          <div class="modal-heading">
            <div class="modal-icon">
              <i class="bi bi-eye"></i>
            </div>
            <div>
              <h3>Brand Details</h3>
              <p>View the complete brand information.</p>
            </div>
          </div>

          <button class="modal-close" @click="closeViewModal">
            <i class="bi bi-x-lg"></i>
          </button>
        </div>

        <div class="modal-body">
          <div class="view-brand-header">
            <div
              class="brand-avatar view-avatar"
              :style="{
                color: selectedBrand.color,
                backgroundColor: selectedBrand.bg
              }"
            >
              <i :class="selectedBrand.icon || 'bi bi-award'"></i>
            </div>

            <div>
              <h2>{{ selectedBrand.name }}</h2>
              <span class="brand-code">{{ selectedBrand.code }}</span>
            </div>

            <span
              class="status-badge"
              :class="isActive(selectedBrand.status) ? 'status-active' : 'status-inactive'"
            >
              <span class="status-dot"></span>
              {{ isActive(selectedBrand.status) ? 'Active' : 'Inactive' }}
            </span>
          </div>

          <div class="detail-grid">
            <div class="detail-item">
              <span>Brand Name</span>
              <strong>{{ selectedBrand.name }}</strong>
            </div>

            <div class="detail-item">
              <span>Brand Code</span>
              <strong>{{ selectedBrand.code }}</strong>
            </div>

            <div class="detail-item">
              <span>Category</span>
              <strong>{{ selectedBrand.category || 'Uncategorized' }}</strong>
            </div>

            <div class="detail-item">
              <span>Products</span>
              <strong>{{ selectedBrand.productCount }}</strong>
            </div>

            <div class="detail-item">
              <span>Created Date</span>
              <strong>{{ formatDate(selectedBrand.createdAt) }}</strong>
            </div>

            <div class="detail-item">
              <span>Status</span>
              <strong>{{ isActive(selectedBrand.status) ? 'Active' : 'Inactive' }}</strong>
            </div>

            <div class="detail-item full-width">
              <span>Description</span>
              <p>{{ selectedBrand.description || 'No description provided.' }}</p>
            </div>
          </div>
        </div>

        <div class="modal-footer">
          <button class="btn-outline" @click="closeViewModal">
            Close
          </button>
          <button
            class="btn-primary"
            @click="editFromView"
          >
            <i class="bi bi-pencil-square"></i>
            Edit Brand
          </button>
        </div>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <div
      v-if="showDeleteModal && selectedBrand"
      class="modal-overlay"
      @click.self="closeDeleteModal"
    >
      <div class="modal-box delete-modal">
        <div class="delete-icon">
          <i class="bi bi-trash3"></i>
        </div>

        <h3>Delete Brand?</h3>

        <p>
          Are you sure you want to delete
          <strong>{{ selectedBrand.name }}</strong>?
          This action cannot be undone.
        </p>

        <div v-if="deleteError" class="form-error">
          <i class="bi bi-exclamation-circle"></i>
          {{ deleteError }}
        </div>

        <div class="modal-footer delete-footer">
          <button
            class="btn-outline"
            :disabled="deleting"
            @click="closeDeleteModal"
          >
            Cancel
          </button>

          <button
            class="btn-danger"
            :disabled="deleting"
            @click="deleteBrand"
          >
            <span v-if="deleting" class="button-spinner"></span>
            <i v-else class="bi bi-trash3"></i>
            {{ deleting ? 'Deleting...' : 'Yes, Delete' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import SidebarMenuView from './SidebarMenuView.vue'
import api from '@/services/api'

const brands = ref([])
const categories = ref([])

const loading = ref(false)
const saving = ref(false)
const deleting = ref(false)
const busyBrandId = ref(null)

const searchQuery = ref('')
const filterCategory = ref('')
const filterStatus = ref('')

const showFormModal = ref(false)
const showViewModal = ref(false)
const showDeleteModal = ref(false)

const editingBrand = ref(null)
const selectedBrand = ref(null)

const errorMessage = ref('')
const successMessage = ref('')
const formError = ref('')
const deleteError = ref('')

const defaultForm = () => ({
  name: '',
  code: '',
  category_id: '',
  description: '',
  icon: 'bi bi-award',
  color: '#2563eb',
  bg: '#eaf1ff',
  status: 'Active'
})

const form = ref(defaultForm())

const activeBrands = computed(() =>
  brands.value.filter(brand => isActive(brand.status)).length
)

const inactiveBrands = computed(() =>
  brands.value.filter(brand => !isActive(brand.status)).length
)

const totalProducts = computed(() =>
  brands.value.reduce((total, brand) => total + Number(brand.productCount || 0), 0)
)

const filteredBrands = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()

  return brands.value.filter(brand => {
    const matchesSearch =
      !query ||
      String(brand.name || '').toLowerCase().includes(query) ||
      String(brand.code || '').toLowerCase().includes(query) ||
      String(brand.category || '').toLowerCase().includes(query)

    const matchesCategory =
      !filterCategory.value ||
      String(brand.category_id) === String(filterCategory.value)

    const matchesStatus =
      !filterStatus.value ||
      (isActive(brand.status) ? 'Active' : 'Inactive') === filterStatus.value

    return matchesSearch && matchesCategory && matchesStatus
  })
})

function isActive(status) {
  return status === true || status === 1 || status === '1' || status === 'Active'
}

function normalizeBrand(item) {
  const category = item.category

  return {
    id: item.id,
    name: item.name || '',
    code: item.code || '',
    category_id: item.category_id ?? category?.id ?? '',
    category: category?.name || item.category_name || '',
    description: item.description || '',
    icon: item.icon || 'bi bi-award',
    color: item.color || '#2563eb',
    bg: item.bg || '#eaf1ff',
    productCount: Number(item.product_count ?? item.productCount ?? 0),
    status: item.status ?? 'Active',
    createdAt: item.created_at || item.createdAt || null
  }
}

function extractList(response) {
  const payload = response?.data

  if (Array.isArray(payload)) return payload
  if (Array.isArray(payload?.data)) return payload.data
  if (Array.isArray(payload?.data?.data)) return payload.data.data

  return []
}

function extractRecord(response) {
  const payload = response?.data

  if (payload?.data && !Array.isArray(payload.data)) {
    return payload.data
  }

  return payload
}

function getErrorMessage(error, fallback) {
  const responseData = error?.response?.data

  if (responseData?.errors) {
    const firstError = Object.values(responseData.errors).flat()[0]
    if (firstError) return firstError
  }

  return responseData?.message || error?.message || fallback
}

function clearMessages() {
  errorMessage.value = ''
  successMessage.value = ''
}

async function fetchData() {
  loading.value = true
  errorMessage.value = ''

  try {
    const [brandResponse, categoryResponse] = await Promise.all([
      api.get('/brands'),
      api.get('/product-categories')
    ])

    brands.value = extractList(brandResponse).map(normalizeBrand)

    categories.value = extractList(categoryResponse)
      .filter(category =>
        category.status === undefined ||
        category.status === null ||
        category.status === true ||
        category.status === 1 ||
        category.status === '1'
      )
      .map(category => ({
        id: category.id,
        name: category.name,
        status: category.status
      }))
  } catch (error) {
    errorMessage.value = getErrorMessage(
      error,
      'Failed to load brands or product categories. Please check the API connection.'
    )
  } finally {
    loading.value = false
  }
}

function resetFilters() {
  searchQuery.value = ''
  filterCategory.value = ''
  filterStatus.value = ''
}

function openAddModal() {
  clearMessages()
  editingBrand.value = null
  form.value = defaultForm()
  formError.value = ''
  showFormModal.value = true
}

function openEditModal(brand) {
  clearMessages()
  editingBrand.value = brand
  formError.value = ''

  form.value = {
    name: brand.name,
    code: brand.code,
    category_id: String(brand.category_id ?? ''),
    description: brand.description || '',
    icon: brand.icon || 'bi bi-award',
    color: brand.color || '#2563eb',
    bg: brand.bg || '#eaf1ff',
    status: isActive(brand.status) ? 'Active' : 'Inactive'
  }

  showFormModal.value = true
}

function closeFormModal() {
  if (saving.value) return

  showFormModal.value = false
  editingBrand.value = null
  formError.value = ''
}

async function saveBrand() {
  formError.value = ''

  if (!form.value.name.trim()) {
    formError.value = 'Please enter a brand name.'
    return
  }

  if (!form.value.code.trim()) {
    formError.value = 'Please enter a brand code.'
    return
  }

  if (!form.value.category_id) {
    formError.value = 'Please select a product category.'
    return
  }

  const payload = {
    name: form.value.name.trim(),
    code: form.value.code.trim(),
    category_id: Number(form.value.category_id),
    description: form.value.description || null,
    icon: form.value.icon || 'bi bi-award',
    color: form.value.color || '#2563eb',
    bg: form.value.bg || '#eaf1ff',
    status: form.value.status
  }

  saving.value = true

  try {
    if (editingBrand.value) {
      const response = await api.put(
        `/brands/${editingBrand.value.id}`,
        payload
      )

      const updated = extractRecord(response)

      if (updated?.id) {
        const index = brands.value.findIndex(
          brand => brand.id === editingBrand.value.id
        )

        if (index !== -1) {
          brands.value[index] = normalizeBrand(updated)
        }
      }

      successMessage.value = 'Brand updated successfully.'
    } else {
      const response = await api.post('/brands', payload)
      const created = extractRecord(response)

      if (created?.id) {
        brands.value.unshift(normalizeBrand(created))
      } else {
        await fetchData()
      }

      successMessage.value = 'Brand created successfully.'
    }

    showFormModal.value = false
    editingBrand.value = null

    await fetchData()
  } catch (error) {
    formError.value = getErrorMessage(
      error,
      'Unable to save brand. Please try again.'
    )
  } finally {
    saving.value = false
  }
}

function openViewModal(brand) {
  selectedBrand.value = brand
  showViewModal.value = true
}

function closeViewModal() {
  showViewModal.value = false
  selectedBrand.value = null
}

function editFromView() {
  if (!selectedBrand.value) return

  const brand = selectedBrand.value
  showViewModal.value = false
  selectedBrand.value = null
  openEditModal(brand)
}

async function toggleStatus(brand) {
  clearMessages()
  busyBrandId.value = brand.id

  const nextStatus = isActive(brand.status) ? 'Inactive' : 'Active'

  try {
    const response = await api.put(`/brands/${brand.id}`, {
      name: brand.name,
      code: brand.code,
      category_id: Number(brand.category_id),
      description: brand.description || null,
      icon: brand.icon || 'bi bi-award',
      color: brand.color || '#2563eb',
      bg: brand.bg || '#eaf1ff',
      status: nextStatus
    })

    const updated = extractRecord(response)
    const index = brands.value.findIndex(item => item.id === brand.id)

    if (index !== -1) {
      if (updated?.id) {
        brands.value[index] = normalizeBrand(updated)
      } else {
        brands.value[index] = {
          ...brands.value[index],
          status: nextStatus
        }
      }
    }

    successMessage.value = `Brand ${nextStatus.toLowerCase()} successfully.`
    await fetchData()
  } catch (error) {
    errorMessage.value = getErrorMessage(
      error,
      'Failed to update brand status.'
    )
  } finally {
    busyBrandId.value = null
  }
}

function confirmDelete(brand) {
  selectedBrand.value = brand
  deleteError.value = ''
  showDeleteModal.value = true
}

function closeDeleteModal() {
  if (deleting.value) return

  showDeleteModal.value = false
  selectedBrand.value = null
  deleteError.value = ''
}

async function deleteBrand() {
  if (!selectedBrand.value) return

  deleting.value = true
  deleteError.value = ''

  const brandId = selectedBrand.value.id

  try {
    await api.delete(`/brands/${brandId}`)

    brands.value = brands.value.filter(brand => brand.id !== brandId)

    showDeleteModal.value = false
    selectedBrand.value = null
    successMessage.value = 'Brand deleted successfully.'
  } catch (error) {
    deleteError.value = getErrorMessage(
      error,
      'Failed to delete brand. It may be linked to existing products.'
    )
  } finally {
    deleting.value = false
  }
}

function formatDate(date) {
  if (!date) return '—'

  const parsedDate = new Date(date)

  if (Number.isNaN(parsedDate.getTime())) return '—'

  return parsedDate.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })
}

onMounted(fetchData)
</script>

<style scoped>

.app-layout {
  display: flex;
  min-height: 100vh;
  width: 100%;
  background: #f5f7fb;
  color: #172033;
  font-family: Inter, "Segoe UI", Arial, sans-serif;
}

.main-content {
  flex: 1;
  min-width: 0;
  width: 0;
}

* {
  box-sizing: border-box;
}

.brands-page {
  min-height: 100vh;
  background: #f5f7fb;
  color: #172033;
  font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
}

.brands-main {
  min-width: 0;
  padding: 30px;
  margin-left: 260px;
  width:100%;
  margin-left: 10px;
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 28px;
}

.breadcrumb {
  display: flex;
  align-items: center;
  gap: 9px;
  margin-bottom: 11px;
  color: #8791a5;
  font-size: 12px;
}

.breadcrumb i {
  font-size: 10px;
}

.breadcrumb-active {
  color: #475569;
}

.page-header h1 {
  margin: 0;
  color: #172033;
  font-size: 27px;
  font-weight: 750;
  letter-spacing: -0.6px;
}

.page-subtitle {
  margin: 8px 0 0;
  color: #7a8498;
  font-size: 13px;
}

.btn-primary,
.btn-outline,
.btn-reset,
.btn-danger {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 40px;
  padding: 10px 16px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 650;
  cursor: pointer;
  transition: 0.2s ease;
  white-space: nowrap;
}

.btn-primary {
  border: 1px solid #2563eb;
  background: #2563eb;
  color: #fff;
  box-shadow: 0 3px 8px rgb(37 99 235 / 12%);
}

.btn-primary:hover:not(:disabled) {
  background: #1d4ed8;
}

.btn-outline {
  border: 1px solid #dce2ec;
  background: #fff;
  color: #475569;
}

.btn-outline:hover:not(:disabled) {
  border-color: #aebbd0;
  background: #f8fafc;
}

.btn-reset {
  min-height: 38px;
  padding: 8px 11px;
  border: 1px solid transparent;
  background: transparent;
  color: #64748b;
}

.btn-reset:hover {
  background: #f1f5f9;
  color: #2563eb;
}

.btn-danger {
  border: 1px solid #dc2626;
  background: #dc2626;
  color: white;
}

.btn-danger:hover:not(:disabled) {
  background: #b91c1c;
}

button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 18px;
  margin-bottom: 25px;
}

.summary-card {
  display: flex;
  align-items: flex-start;
  gap: 15px;
  min-width: 0;
  padding: 22px 19px;
  border: 1px solid #e9edf4;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 2px 8px rgb(15 23 42 / 2%);
}

.summary-icon {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 46px;
  height: 46px;
  border-radius: 11px;
  font-size: 21px;
}

.icon-blue {
  background: #eaf1ff;
  color: #2563eb;
}

.icon-green {
  background: #e5f8ee;
  color: #16a34a;
}

.icon-purple {
  background: #f0eaff;
  color: #7c3aed;
}

.icon-orange {
  background: #fff1df;
  color: #ea580c;
}

.summary-info {
  min-width: 0;
}

.summary-label {
  display: block;
  margin-bottom: 7px;
  color: #7a8498;
  font-size: 12px;
  font-weight: 550;
}

.summary-info h2 {
  margin: 0 0 6px;
  color: #172033;
  font-size: 26px;
  font-weight: 750;
}

.summary-note {
  color: #9aa3b4;
  font-size: 11px;
}

.content-card {
  overflow: hidden;
  border: 1px solid #e7ebf2;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 2px 8px rgb(15 23 42 / 2%);
}

.content-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
  padding: 23px 24px;
  border-bottom: 1px solid #edf0f5;
}

.content-card-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 750;
}

.content-card-header p {
  margin: 6px 0 0;
  color: #8992a4;
  font-size: 12px;
}

.filter-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  padding: 19px 24px;
  border-bottom: 1px solid #edf0f5;
}

.search-box {
  display: flex;
  align-items: center;
  flex: 1 1 240px;
  min-width: 180px;
  height: 39px;
  padding: 0 12px;
  border: 1px solid #e0e5ed;
  border-radius: 8px;
  background: #fff;
  color: #8b95a7;
}

.search-box:focus-within {
  border-color: #8bb1ff;
  box-shadow: 0 0 0 3px rgb(37 99 235 / 7%);
}

.search-box > i {
  flex-shrink: 0;
  font-size: 14px;
}

.search-box input {
  width: 100%;
  min-width: 0;
  height: 100%;
  padding: 0 10px;
  border: 0;
  outline: none;
  background: transparent;
  color: #334155;
  font-size: 12px;
}

.search-box input::placeholder {
  color: #a1a9b8;
}

.search-clear {
  display: flex;
  align-items: center;
  justify-content: center;
  border: 0;
  background: transparent;
  color: #94a3b8;
  cursor: pointer;
}

.filter-select {
  min-width: 145px;
  height: 39px;
  padding: 0 30px 0 12px;
  border: 1px solid #e0e5ed;
  border-radius: 8px;
  outline: none;
  background: #fff;
  color: #596579;
  font-size: 12px;
  cursor: pointer;
}

.filter-select:focus {
  border-color: #8bb1ff;
}

.table-wrapper {
  width: 100%;
  overflow-x: auto;
}

.brands-table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
  white-space: nowrap;
}

.brands-table thead {
  background: #f9fafc;
}

.brands-table th {
  padding: 14px 18px;
  color: #8b95a7;
  font-size: 10px;
  font-weight: 750;
  letter-spacing: 0.55px;
}

.brands-table td {
  padding: 16px 18px;
  border-top: 1px solid #f0f2f6;
  color: #475569;
  font-size: 12px;
}

.brands-table tbody tr {
  transition: background 0.15s ease;
}

.brands-table tbody tr:hover {
  background: #fbfcff;
}

.brand-cell {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 205px;
}

.brand-avatar {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 43px;
  height: 43px;
  border-radius: 10px;
  font-size: 19px;
}

.brand-details {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
}

.brand-name {
  color: #263247;
  font-size: 13px;
  font-weight: 700;
}

.brand-description {
  display: block;
  max-width: 210px;
  overflow: hidden;
  color: #98a1b1;
  font-size: 11px;
  text-overflow: ellipsis;
}

.brand-code {
  display: inline-block;
  padding: 5px 8px;
  border: 1px solid #e9edf4;
  border-radius: 5px;
  background: #f8fafc;
  color: #64748b;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11px;
}

.category-badge {
  display: inline-block;
  padding: 5px 9px;
  border-radius: 5px;
  background: #f0f5ff;
  color: #4169b2;
  font-size: 11px;
}

.product-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 30px;
  min-height: 25px;
  padding: 4px 8px;
  border-radius: 6px;
  background: #f1f5f9;
  color: #475569;
  font-weight: 650;
}

.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  width: fit-content;
  padding: 6px 9px;
  border: 0;
  border-radius: 20px;
  font-size: 10px;
  font-weight: 700;
  cursor: pointer;
}

.status-active {
  background: #e7f8ee;
  color: #15803d;
}

.status-inactive {
  background: #fff0f0;
  color: #dc2626;
}

.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
}

.date-cell {
  color: #8791a5 !important;
  font-size: 11px !important;
}

.text-right {
  text-align: right;
}

.action-buttons {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 6px;
}

.action-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 31px;
  height: 31px;
  border: 1px solid #e8edf4;
  border-radius: 7px;
  background: #fff;
  font-size: 13px;
  cursor: pointer;
  transition: 0.15s ease;
}

.view-btn {
  color: #64748b;
}

.view-btn:hover {
  border-color: #bfdbfe;
  background: #eff6ff;
  color: #2563eb;
}

.edit-btn {
  color: #2563eb;
}

.edit-btn:hover {
  border-color: #bfdbfe;
  background: #eff6ff;
}

.delete-btn {
  color: #ef4444;
}

.delete-btn:hover {
  border-color: #fecaca;
  background: #fef2f2;
}

.table-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 17px 24px;
  border-top: 1px solid #edf0f5;
  color: #8992a4;
  font-size: 11px;
}

.table-footer strong {
  color: #475569;
}

.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 250px;
  color: #8791a5;
  font-size: 13px;
}

.spinner {
  width: 30px;
  height: 30px;
  margin-bottom: 12px;
  border: 3px solid #e5edff;
  border-top-color: #2563eb;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 65px 20px;
  text-align: center;
}

.empty-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 58px;
  height: 58px;
  margin-bottom: 15px;
  border-radius: 16px;
  background: #f0f5ff;
  color: #6488d8;
  font-size: 25px;
}

.empty-state h4 {
  margin: 0 0 8px;
  color: #334155;
  font-size: 15px;
}

.empty-state p {
  margin: 0 0 18px;
  color: #929bad;
  font-size: 12px;
}

.alert {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 18px;
  padding: 12px 15px;
  border: 1px solid;
  border-radius: 8px;
  font-size: 12px;
}

.alert-error {
  border-color: #fecaca;
  background: #fef2f2;
  color: #b91c1c;
}

.alert-success {
  border-color: #bbf7d0;
  background: #f0fdf4;
  color: #15803d;
}

.alert-close {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-left: auto;
  padding: 4px;
  border: 0;
  background: transparent;
  color: inherit;
  cursor: pointer;
}

/* Modal */
.modal-overlay {
  position: fixed;
  z-index: 2000;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow-y: auto;
  padding: 24px;
  background: rgb(15 23 42 / 52%);
  backdrop-filter: blur(3px);
}

.modal-box {
  width: 100%;
  max-width: 650px;
  max-height: calc(100vh - 48px);
  overflow-y: auto;
  border: 1px solid rgb(255 255 255 / 50%);
  border-radius: 14px;
  background: #fff;
  box-shadow: 0 25px 70px rgb(15 23 42 / 20%);
  animation: modal-in 0.18s ease-out;
}

.modal-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding: 23px 25px;
  border-bottom: 1px solid #edf0f5;
}

.modal-heading {
  display: flex;
  align-items: center;
  gap: 13px;
}

.modal-icon {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 43px;
  height: 43px;
  border-radius: 11px;
  background: #eaf1ff;
  color: #2563eb;
  font-size: 19px;
}

.modal-heading h3 {
  margin: 0;
  color: #172033;
  font-size: 17px;
  font-weight: 750;
}

.modal-heading p {
  margin: 6px 0 0;
  color: #8992a4;
  font-size: 11px;
}

.modal-close {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 33px;
  height: 33px;
  flex-shrink: 0;
  border: 1px solid #e7ebf2;
  border-radius: 8px;
  background: #fff;
  color: #64748b;
  cursor: pointer;
}

.modal-close:hover {
  background: #f8fafc;
  color: #dc2626;
}

.modal-body {
  padding: 24px 25px;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 19px 17px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.full-width {
  grid-column: 1 / -1;
}

.form-group label {
  color: #39465a;
  font-size: 12px;
  font-weight: 650;
}

.required {
  color: #dc2626;
}

.form-group input:not([type="color"]),
.form-group select,
.form-group textarea {
  width: 100%;
  min-height: 41px;
  padding: 10px 12px;
  border: 1px solid #dfe5ee;
  border-radius: 7px;
  outline: none;
  background: #fff;
  color: #334155;
  font-family: inherit;
  font-size: 12px;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.form-group textarea {
  min-height: 85px;
  resize: vertical;
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  border-color: #7ba6ff;
  box-shadow: 0 0 0 3px rgb(37 99 235 / 8%);
}

.form-group input::placeholder,
.form-group textarea::placeholder {
  color: #a3abba;
}

.field-help {
  color: #dc2626;
  font-size: 11px;
}

.color-input {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 41px;
  padding: 5px 10px;
  border: 1px solid #dfe5ee;
  border-radius: 7px;
}

.color-input input[type="color"] {
  width: 27px;
  height: 27px;
  padding: 0;
  overflow: hidden;
  border: 0;
  border-radius: 5px;
  background: transparent;
  cursor: pointer;
}

.color-input span {
  color: #64748b;
  font-family: ui-monospace, monospace;
  font-size: 11px;
  text-transform: uppercase;
}

.brand-preview {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 13px;
  border: 1px solid #e9edf4;
  border-radius: 9px;
  background: #fafbfd;
}

.preview-avatar {
  width: 42px;
  height: 42px;
}

.brand-preview > div:nth-child(2) {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
}

.brand-preview strong {
  overflow: hidden;
  color: #263247;
  font-size: 12px;
  text-overflow: ellipsis;
}

.brand-preview > div:nth-child(2) span {
  color: #8992a4;
  font-size: 11px;
}

.form-error {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin-bottom: 18px;
  padding: 11px 12px;
  border: 1px solid #fecaca;
  border-radius: 7px;
  background: #fef2f2;
  color: #b91c1c;
  font-size: 12px;
  line-height: 1.5;
}

.form-error i {
  flex-shrink: 0;
  margin-top: 1px;
}

.modal-footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  padding: 17px 25px;
  border-top: 1px solid #edf0f5;
  background: #fcfcfd;
}

.button-spinner {
  display: inline-block;
  width: 13px;
  height: 13px;
  border: 2px solid rgb(255 255 255 / 40%);
  border-top-color: #fff;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}

/* View Modal */
.view-modal {
  max-width: 590px;
}

.view-brand-header {
  display: flex;
  align-items: center;
  gap: 13px;
  margin-bottom: 25px;
  padding-bottom: 22px;
  border-bottom: 1px solid #edf0f5;
}

.view-avatar {
  width: 56px;
  height: 56px;
  border-radius: 13px;
  font-size: 24px;
}

.view-brand-header > div:nth-child(2) {
  flex: 1;
  min-width: 0;
}

.view-brand-header h2 {
  margin: 0 0 9px;
  color: #172033;
  font-size: 19px;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px 18px;
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.detail-item > span {
  color: #8992a4;
  font-size: 11px;
}

.detail-item > strong {
  overflow-wrap: anywhere;
  color: #334155;
  font-size: 13px;
  font-weight: 650;
}

.detail-item > p {
  margin: 0;
  color: #64748b;
  font-size: 12px;
  line-height: 1.7;
  white-space: pre-wrap;
}

/* Delete Modal */
.delete-modal {
  max-width: 420px;
  padding: 30px;
  text-align: center;
}

.delete-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 58px;
  height: 58px;
  margin: 0 auto 18px;
  border-radius: 50%;
  background: #fff0f0;
  color: #dc2626;
  font-size: 24px;
}

.delete-modal h3 {
  margin: 0 0 12px;
  color: #172033;
  font-size: 19px;
}

.delete-modal > p {
  margin: 0;
  color: #7a8498;
  font-size: 12px;
  line-height: 1.8;
}

.delete-modal > p strong {
  color: #334155;
}

.delete-modal .form-error {
  margin-top: 17px;
  text-align: left;
}

.delete-footer {
  margin: 22px -30px -30px;
  padding: 17px 30px;
  border-radius: 0 0 14px 14px;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

@keyframes modal-in {
  from {
    opacity: 0;
    transform: translateY(8px) scale(0.99);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

/* Responsive */
@media (max-width: 1200px) {
  .brands-main {
    padding: 24px;

  }

  .summary-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .brands-table th,
  .brands-table td {
    padding-right: 14px;
    padding-left: 14px;
  }
}

@media (max-width: 768px) {
  .brands-main {
    margin-left: 0;
    padding: 18px 14px;
  }

  .page-header {
    align-items: flex-start;
    flex-direction: column;
    gap: 16px;
  }

  .page-header h1 {
    font-size: 23px;
  }

  .page-header > .btn-primary {
    width: 100%;
  }

  .summary-grid {
    gap: 11px;
  }

  .summary-card {
    gap: 10px;
    padding: 15px 12px;
  }

  .summary-icon {
    width: 37px;
    height: 37px;
    font-size: 17px;
  }

  .summary-info h2 {
    font-size: 22px;
  }

  .summary-label {
    font-size: 11px;
  }

  .summary-note {
    font-size: 10px;
  }

  .content-card-header {
    padding: 18px 15px;
  }

  .filter-toolbar {
    padding: 15px;
  }

  .search-box {
    flex-basis: 100%;
  }

  .filter-select {
    flex: 1;
    min-width: 0;
  }

  .table-footer {
    padding: 15px;
  }

  .modal-overlay {
    align-items: flex-start;
    padding: 12px;
  }

  .modal-box {
    max-height: calc(100vh - 24px);
    margin: auto 0;
  }

  .modal-header,
  .modal-body {
    padding: 18px;
  }

  .modal-footer {
    padding: 15px 18px;
  }

  .form-grid {
    gap: 16px 12px;
  }

  .view-brand-header {
    flex-wrap: wrap;
  }

  .delete-modal {
    padding: 24px;
  }

  .delete-footer {
    margin: 22px -24px -24px;
    padding: 15px 24px;
  }
}

@media (max-width: 480px) {
  .summary-grid {
    grid-template-columns: 1fr 1fr;
  }

  .summary-card {
    align-items: flex-start;
  }

  .form-grid,
  .detail-grid {
    grid-template-columns: 1fr;
  }

  .form-group.full-width,
  .detail-item.full-width {
    grid-column: auto;
  }

  .modal-heading p {
    max-width: 220px;
    line-height: 1.5;
  }

  .view-brand-header .status-badge {
    margin-left: auto;
  }
}
</style>