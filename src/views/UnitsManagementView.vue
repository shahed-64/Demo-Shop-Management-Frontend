<template>
  <div class="shop-layout">
    <SidebarMenuView />

    <main class="main-content">
      <!-- PAGE HEADER -->
      <div class="page-header">
        <div>
          <div class="breadcrumb-text">Dashboard / Products / Units Management</div>
          <h2>Units Management</h2>
          <p class="text-muted mb-0">
            Manage product measurement units for your shop.
          </p>
        </div>

        <button class="btn btn-primary add-btn" @click="openAddModal">
          <i class="bi bi-plus-lg me-2"></i>
          Add New Unit
        </button>
      </div>

      <!-- SUMMARY CARDS -->
      <div class="row g-3 summary-row">
        <div class="col-12 col-sm-6 col-xl-3">
          <div class="summary-card">
            <div class="summary-icon blue">
              <i class="bi bi-rulers"></i>
            </div>
            <div>
              <p>Total Units</p>
              <h3>{{ units.length }}</h3>
              <small>All measurement units</small>
            </div>
          </div>
        </div>

        <div class="col-12 col-sm-6 col-xl-3">
          <div class="summary-card">
            <div class="summary-icon green">
              <i class="bi bi-check-circle"></i>
            </div>
            <div>
              <p>Active Units</p>
              <h3>{{ activeUnits }}</h3>
              <small>Available for products</small>
            </div>
          </div>
        </div>

        <div class="col-12 col-sm-6 col-xl-3">
          <div class="summary-card">
            <div class="summary-icon orange">
              <i class="bi bi-box-seam"></i>
            </div>
            <div>
              <p>Products Assigned</p>
              <h3>{{ totalAssignedProducts }}</h3>
              <small>Products using these units</small>
            </div>
          </div>
        </div>

        <div class="col-12 col-sm-6 col-xl-3">
          <div class="summary-card">
            <div class="summary-icon purple">
              <i class="bi bi-pause-circle"></i>
            </div>
            <div>
              <p>Inactive Units</p>
              <h3>{{ inactiveUnits }}</h3>
              <small>Currently disabled</small>
            </div>
          </div>
        </div>
      </div>

      <!-- API ERROR -->
      <div v-if="errorMessage" class="alert alert-danger d-flex align-items-center justify-content-between gap-3">
        <span>
          <i class="bi bi-exclamation-triangle me-2"></i>
          {{ errorMessage }}
        </span>
        <button class="btn btn-sm btn-outline-danger" @click="fetchUnits">
          Retry
        </button>
      </div>

      <!-- MAIN TABLE CARD -->
      <div class="content-card">
        <div class="table-heading">
          <div>
            <h5>All Units</h5>
            <p class="text-muted mb-0">View and manage measurement units</p>
          </div>

          <button class="btn btn-outline-secondary btn-sm" @click="resetFilters">
            <i class="bi bi-arrow-counterclockwise me-1"></i>
            Reset
          </button>
        </div>

        <!-- SEARCH AND FILTERS -->
        <div class="filter-bar">
          <div class="search-box">
            <i class="bi bi-search"></i>
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Search unit name, symbol or description..."
            />
          </div>

          <select v-model="categoryFilter" class="form-select filter-select">
            <option value="">All Categories</option>
            <option value="Weight">Weight</option>
            <option value="Volume">Volume</option>
            <option value="Length">Length</option>
            <option value="Quantity">Quantity</option>
            <option value="Packaging">Packaging</option>
          </select>

          <select v-model="statusFilter" class="form-select filter-select">
            <option value="">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>

        <!-- LOADING -->
        <div v-if="loading" class="loading-state">
          <div class="spinner-border text-primary" role="status">
            <span class="visually-hidden">Loading...</span>
          </div>
          <p>Loading units...</p>
        </div>

        <!-- TABLE -->
        <div v-else class="table-responsive">
          <table class="table units-table align-middle mb-0">
            <thead>
              <tr>
                <th>UNIT NAME</th>
                <th>SYMBOL</th>
                <th>CATEGORY</th>
                <th>PRODUCTS</th>
                <th>DESCRIPTION</th>
                <th>STATUS</th>
                <th class="text-end">ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              <tr v-for="unit in filteredUnits" :key="unit.id">
                <td>
                  <div class="unit-name-cell">
                    <div class="unit-avatar">
                      {{ unit.name.charAt(0).toUpperCase() }}
                    </div>
                    <div>
                      <strong>{{ unit.name }}</strong>
                      <small>UNIT-{{ String(unit.id).padStart(3, '0') }}</small>
                    </div>
                  </div>
                </td>

                <td>
                  <span class="symbol-badge">{{ unit.symbol }}</span>
                </td>

                <td>
                  <span class="category-badge">{{ unit.category }}</span>
                </td>

                <td>
                  <span class="product-count">{{ unit.products }}</span>
                </td>

                <td class="description-cell">
                  {{ unit.description || '—' }}
                </td>

                <td>
                  <span
                    class="status-badge"
                    :class="unit.status === 'Active' ? 'status-active' : 'status-inactive'"
                  >
                    <span class="status-dot"></span>
                    {{ unit.status }}
                  </span>
                </td>

                <td>
                  <div class="action-buttons">
                    <button
                      class="action-btn view"
                      title="View Details"
                      @click="viewUnit(unit)"
                    >
                      <i class="bi bi-eye"></i>
                    </button>

                    <button
                      class="action-btn edit"
                      title="Edit Unit"
                      @click="openEditModal(unit)"
                    >
                      <i class="bi bi-pencil-square"></i>
                    </button>

                    <button
                      class="action-btn toggle"
                      :title="unit.status === 'Active' ? 'Deactivate' : 'Activate'"
                      @click="toggleStatus(unit)"
                    >
                      <i
                        class="bi"
                        :class="unit.status === 'Active' ? 'bi-toggle-on' : 'bi-toggle-off'"
                      ></i>
                    </button>

                    <button
                      class="action-btn delete"
                      title="Delete Unit"
                      @click="confirmDelete(unit)"
                    >
                      <i class="bi bi-trash3"></i>
                    </button>
                  </div>
                </td>
              </tr>

              <tr v-if="!loading && filteredUnits.length === 0">
                <td colspan="7" class="empty-state">
                  <i class="bi bi-rulers"></i>
                  <h6>No units found</h6>
                  <p>Try changing your search or filter criteria.</p>
                  <button class="btn btn-primary btn-sm" @click="resetFilters">
                    Clear Filters
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="table-footer">
          <span>
            Showing <strong>{{ filteredUnits.length }}</strong> of
            <strong>{{ units.length }}</strong> units
          </span>
          <span class="footer-note">
            <i class="bi bi-info-circle me-1"></i>
            Units are used for product quantity and stock tracking.
          </span>
        </div>
      </div>

      <!-- ADD / EDIT MODAL -->
      <div
        v-if="showFormModal"
        class="modal-backdrop-custom"
        @click.self="closeFormModal"
      >
        <div class="custom-modal">
          <div class="modal-header-custom">
            <div>
              <h5>{{ isEditing ? 'Edit Unit' : 'Add New Unit' }}</h5>
              <p>
                {{ isEditing
                  ? 'Update the measurement unit details.'
                  : 'Create a new measurement unit.' }}
              </p>
            </div>

            <button class="modal-close-btn" @click="closeFormModal">
              <i class="bi bi-x-lg"></i>
            </button>
          </div>

          <form @submit.prevent="saveUnit">
            <div class="modal-body-custom">
              <div
                v-if="formError"
                class="alert alert-danger py-2"
                role="alert"
              >
                {{ formError }}
              </div>

              <div class="row g-3">
                <div class="col-md-7">
                  <label class="form-label">
                    Unit Name <span class="required">*</span>
                  </label>
                  <input
                    v-model.trim="form.name"
                    type="text"
                    class="form-control"
                    placeholder="e.g. Kilogram"
                    maxlength="100"
                    required
                  />
                </div>

                <div class="col-md-5">
                  <label class="form-label">
                    Unit Symbol <span class="required">*</span>
                  </label>
                  <input
                    v-model.trim="form.symbol"
                    type="text"
                    class="form-control"
                    placeholder="e.g. kg"
                    maxlength="30"
                    required
                  />
                </div>

                <div class="col-12">
                  <label class="form-label">
                    Category <span class="required">*</span>
                  </label>
                  <select v-model="form.category" class="form-select" required>
                    <option value="" disabled>Select category</option>
                    <option value="Weight">Weight</option>
                    <option value="Volume">Volume</option>
                    <option value="Length">Length</option>
                    <option value="Quantity">Quantity</option>
                    <option value="Packaging">Packaging</option>
                  </select>
                </div>

                <div class="col-12">
                  <label class="form-label">Description</label>
                  <textarea
                    v-model.trim="form.description"
                    class="form-control"
                    rows="3"
                    maxlength="2000"
                    placeholder="Optional details about this unit..."
                  ></textarea>
                </div>

                <div class="col-12">
                  <div class="status-form-row">
                    <div>
                      <strong>Unit Status</strong>
                      <small>
                        Inactive units should not be selected for new products.
                      </small>
                    </div>

                    <div class="form-check form-switch">
                      <input
                        id="unitStatus"
                        v-model="form.status"
                        class="form-check-input"
                        type="checkbox"
                        role="switch"
                      />
                      <label class="form-check-label" for="unitStatus">
                        {{ form.status ? 'Active' : 'Inactive' }}
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div class="modal-footer-custom">
              <button
                type="button"
                class="btn btn-light"
                :disabled="saving"
                @click="closeFormModal"
              >
                Cancel
              </button>

              <button
                type="submit"
                class="btn btn-primary"
                :disabled="saving"
              >
                <span
                  v-if="saving"
                  class="spinner-border spinner-border-sm me-2"
                ></span>
                <i v-else class="bi bi-check-lg me-1"></i>
                {{ saving
                  ? 'Saving...'
                  : isEditing
                    ? 'Update Unit'
                    : 'Save Unit' }}
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- VIEW DETAILS MODAL -->
      <div
        v-if="showDetailsModal && selectedUnit"
        class="modal-backdrop-custom"
        @click.self="showDetailsModal = false"
      >
        <div class="custom-modal details-modal">
          <div class="modal-header-custom">
            <div>
              <h5>Unit Details</h5>
              <p>View measurement unit information.</p>
            </div>

            <button
              class="modal-close-btn"
              @click="showDetailsModal = false"
            >
              <i class="bi bi-x-lg"></i>
            </button>
          </div>

          <div class="modal-body-custom">
            <div class="details-profile">
              <div class="details-avatar">
                {{ selectedUnit.name.charAt(0).toUpperCase() }}
              </div>
              <div>
                <h5>{{ selectedUnit.name }}</h5>
                <span class="symbol-badge">{{ selectedUnit.symbol }}</span>
              </div>
            </div>

            <div class="details-grid">
              <div class="detail-item">
                <span>Unit ID</span>
                <strong>UNIT-{{ String(selectedUnit.id).padStart(3, '0') }}</strong>
              </div>

              <div class="detail-item">
                <span>Category</span>
                <strong>{{ selectedUnit.category }}</strong>
              </div>

              <div class="detail-item">
                <span>Assigned Products</span>
                <strong>{{ selectedUnit.products }}</strong>
              </div>

              <div class="detail-item">
                <span>Status</span>
                <strong
                  :class="selectedUnit.status === 'Active'
                    ? 'text-success'
                    : 'text-secondary'"
                >
                  {{ selectedUnit.status }}
                </strong>
              </div>

              <div class="detail-item full-width">
                <span>Description</span>
                <strong>
                  {{ selectedUnit.description || 'No description provided.' }}
                </strong>
              </div>

              <div class="detail-item full-width">
                <span>Created Date</span>
                <strong>{{ selectedUnit.createdAt || '—' }}</strong>
              </div>
            </div>
          </div>

          <div class="modal-footer-custom">
            <button
              class="btn btn-light"
              @click="showDetailsModal = false"
            >
              Close
            </button>

            <button
              class="btn btn-primary"
              @click="openEditModal(selectedUnit)"
            >
              <i class="bi bi-pencil-square me-1"></i>
              Edit Unit
            </button>
          </div>
        </div>
      </div>

      <!-- DELETE CONFIRMATION -->
      <div
        v-if="showDeleteModal && selectedUnit"
        class="modal-backdrop-custom"
        @click.self="showDeleteModal = false"
      >
        <div class="custom-modal delete-modal">
          <div class="delete-icon">
            <i class="bi bi-trash3"></i>
          </div>

          <h5>Delete Unit?</h5>
          <p>
            Are you sure you want to delete
            <strong>{{ selectedUnit.name }}</strong>
            ({{ selectedUnit.symbol }})?
          </p>

          <div v-if="selectedUnit.products > 0" class="delete-warning">
            <i class="bi bi-exclamation-triangle me-2"></i>
            This unit has {{ selectedUnit.products }} assigned product(s).
            Reassign those products before deleting this unit.
          </div>

          <div class="delete-actions">
            <button
              class="btn btn-light"
              :disabled="deleting"
              @click="showDeleteModal = false"
            >
              Cancel
            </button>

            <button
              class="btn btn-danger"
              :disabled="deleting || selectedUnit.products > 0"
              @click="deleteUnit"
            >
              <span
                v-if="deleting"
                class="spinner-border spinner-border-sm me-2"
              ></span>
              {{ deleting ? 'Deleting...' : 'Delete Unit' }}
            </button>
          </div>
        </div>
      </div>

      <!-- TOAST -->
      <transition name="toast">
        <div v-if="toastMessage" class="success-toast">
          <i class="bi bi-check-circle-fill"></i>
          {{ toastMessage }}
        </div>
      </transition>
    </main>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import SidebarMenuView from './SidebarMenuView.vue'
import api from '@/services/api'

const units = ref([])

const loading = ref(false)
const saving = ref(false)
const deleting = ref(false)

const errorMessage = ref('')
const formError = ref('')
const toastMessage = ref('')

const searchQuery = ref('')
const categoryFilter = ref('')
const statusFilter = ref('')

const showFormModal = ref(false)
const showDetailsModal = ref(false)
const showDeleteModal = ref(false)
const isEditing = ref(false)

const selectedUnit = ref(null)

let toastTimer = null

const emptyForm = () => ({
  name: '',
  symbol: '',
  category: '',
  description: '',
  status: true,
})

const form = ref(emptyForm())

const activeUnits = computed(
  () => units.value.filter(unit => unit.status === 'Active').length
)

const inactiveUnits = computed(
  () => units.value.filter(unit => unit.status === 'Inactive').length
)

const totalAssignedProducts = computed(
  () => units.value.reduce((total, unit) => total + unit.products, 0)
)

const filteredUnits = computed(() => {
  const query = searchQuery.value.toLowerCase().trim()

  return units.value.filter(unit => {
    const matchesSearch =
      !query ||
      unit.name.toLowerCase().includes(query) ||
      unit.symbol.toLowerCase().includes(query) ||
      (unit.description || '').toLowerCase().includes(query)

    const matchesCategory =
      !categoryFilter.value || unit.category === categoryFilter.value

    const matchesStatus =
      !statusFilter.value || unit.status === statusFilter.value

    return matchesSearch && matchesCategory && matchesStatus
  })
})

function normalizeUnit(item) {
  return {
    id: Number(item.id),
    name: String(item.name ?? ''),
    symbol: String(item.symbol ?? ''),
    category: String(item.category ?? ''),
    description: String(item.description ?? ''),
    status: item.status === 'Inactive' ? 'Inactive' : 'Active',
    products: Math.max(0, Number(item.products ?? 0) || 0),
    createdAt: String(item.createdAt ?? item.created_at ?? ''),
  }
}

function extractList(response) {
  const payload = response?.data?.data ?? response?.data

  if (!Array.isArray(payload)) {
    throw new Error('Invalid units response from server.')
  }

  return payload.map(normalizeUnit)
}

function getErrorMessage(error, fallback) {
  const response = error?.response
  const errors = response?.data?.errors

  if (errors && typeof errors === 'object') {
    const firstError = Object.values(errors).flat().find(
      message => typeof message === 'string'
    )

    if (firstError) return firstError
  }

  if (response?.status === 401) {
    return 'Your session has expired. Please log in again.'
  }

  if (response?.status === 403) {
    return 'You are not authorized to perform this action.'
  }

  if (response?.status === 404) {
    return 'The requested unit was not found.'
  }

  if (response?.status === 409) {
    return response?.data?.message || 'A unit with these details already exists.'
  }

  if (response?.status === 422) {
    return response?.data?.message || 'Please check the information you entered.'
  }

  return response?.data?.message || fallback
}

async function fetchUnits() {
  loading.value = true
  errorMessage.value = ''

  try {
    const response = await api.get('/units')
    units.value = extractList(response)
  } catch (error) {
    errorMessage.value = getErrorMessage(
      error,
      'Unable to load units. Please try again.'
    )
  } finally {
    loading.value = false
  }
}

function openAddModal() {
  isEditing.value = false
  selectedUnit.value = null
  form.value = emptyForm()
  formError.value = ''
  showFormModal.value = true
}

function openEditModal(unit) {
  selectedUnit.value = { ...unit }
  isEditing.value = true

  form.value = {
    name: unit.name,
    symbol: unit.symbol,
    category: unit.category,
    description: unit.description || '',
    status: unit.status === 'Active',
  }

  formError.value = ''
  showDetailsModal.value = false
  showDeleteModal.value = false
  showFormModal.value = true
}

function closeFormModal() {
  if (saving.value) return

  showFormModal.value = false
  form.value = emptyForm()
  formError.value = ''
}

async function saveUnit() {
  if (saving.value) return

  const name = form.value.name.trim()
  const symbol = form.value.symbol.trim()
  const description = form.value.description.trim()

  if (!name || !symbol || !form.value.category) {
    formError.value = 'Please complete all required fields.'
    return
  }

  const duplicate = units.value.some(unit =>
    unit.id !== (isEditing.value ? selectedUnit.value?.id : null) &&
    (
      unit.name.toLowerCase() === name.toLowerCase() ||
      unit.symbol.toLowerCase() === symbol.toLowerCase()
    )
  )

  if (duplicate) {
    formError.value = 'Unit name or symbol already exists.'
    return
  }

  const payload = {
    name,
    symbol,
    category: form.value.category,
    description: description || null,
    status: form.value.status ? 'Active' : 'Inactive',
  }

  saving.value = true
  formError.value = ''

  try {
    if (isEditing.value && selectedUnit.value) {
      await api.put(`/units/${selectedUnit.value.id}`, payload)
    } else {
      await api.post('/units', payload)
    }

    showFormModal.value = false
    form.value = emptyForm()

    await fetchUnits()

    if (errorMessage.value) {
      showToast('Saved successfully, but the list could not refresh.')
    } else {
      showToast(
        isEditing.value
          ? 'Unit updated successfully.'
          : 'New unit added successfully.'
      )
    }
  } catch (error) {
    formError.value = getErrorMessage(
      error,
      'Unable to save the unit. Please try again.'
    )
  } finally {
    saving.value = false
  }
}

function viewUnit(unit) {
  selectedUnit.value = { ...unit }
  showDetailsModal.value = true
}

async function toggleStatus(unit) {
  const newStatus = unit.status === 'Active' ? 'Inactive' : 'Active'

  try {
    await api.put(`/units/${unit.id}`, {
      name: unit.name,
      symbol: unit.symbol,
      category: unit.category,
      description: unit.description || null,
      status: newStatus,
    })

    await fetchUnits()

    if (!errorMessage.value) {
      showToast(
        newStatus === 'Active'
          ? `${unit.name} activated.`
          : `${unit.name} deactivated.`
      )
    }
  } catch (error) {
    showToast(getErrorMessage(error, 'Unable to change unit status.'))
  }
}

function confirmDelete(unit) {
  selectedUnit.value = { ...unit }
  showDeleteModal.value = true
}

async function deleteUnit() {
  if (!selectedUnit.value || deleting.value) return

  if (selectedUnit.value.products > 0) {
    showToast('Reassign the assigned products before deleting this unit.')
    return
  }

  deleting.value = true

  try {
    await api.delete(`/units/${selectedUnit.value.id}`)

    const deletedName = selectedUnit.value.name

    showDeleteModal.value = false
    selectedUnit.value = null

    await fetchUnits()

    if (!errorMessage.value) {
      showToast(`${deletedName} deleted successfully.`)
    }
  } catch (error) {
    showToast(getErrorMessage(error, 'Unable to delete the unit.'))
  } finally {
    deleting.value = false
  }
}

function resetFilters() {
  searchQuery.value = ''
  categoryFilter.value = ''
  statusFilter.value = ''
}

function showToast(message) {
  toastMessage.value = message

  if (toastTimer) {
    clearTimeout(toastTimer)
  }

  toastTimer = setTimeout(() => {
    toastMessage.value = ''
    toastTimer = null
  }, 2800)
}

onMounted(fetchUnits)
</script>

<style scoped>
.shop-layout {
  display: flex;
  align-items: flex-start;
  min-height: 100vh;
  background: #f5f7fb;
}

.main-content {
  flex: 1;
  min-width: 0;
  margin-left: 0;
  padding: 30px;
  color: #243047;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  margin-bottom: 26px;
}

.breadcrumb-text {
  color: #8792a5;
  font-size: 12px;
  margin-bottom: 8px;
}

.page-header h2 {
  font-size: 25px;
  font-weight: 750;
  margin-bottom: 7px;
  color: #17243b;
}

.page-header p {
  font-size: 13px;
}

.add-btn {
  white-space: nowrap;
  padding: 11px 17px;
  border-radius: 9px;
  font-size: 13px;
  font-weight: 600;
}

.btn-primary {
  background: #3867e8;
  border-color: #3867e8;
}

.btn-primary:hover {
  background: #2854d5;
  border-color: #2854d5;
}

.summary-row {
  margin-bottom: 25px;
}

.summary-card {
  display: flex;
  align-items: center;
  gap: 15px;
  height: 100%;
  min-height: 122px;
  background: #fff;
  border: 1px solid #e9edf4;
  border-radius: 13px;
  padding: 20px;
  box-shadow: 0 3px 12px rgb(28 43 74 / 3%);
}

.summary-icon {
  width: 48px;
  height: 48px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border-radius: 12px;
  font-size: 22px;
}

.summary-icon.blue {
  color: #3867e8;
  background: #edf2ff;
}

.summary-icon.green {
  color: #159b69;
  background: #e8f8f0;
}

.summary-icon.orange {
  color: #e58a22;
  background: #fff3e5;
}

.summary-icon.purple {
  color: #8b5bd6;
  background: #f2ebff;
}

.summary-card p {
  font-size: 12px;
  color: #7d899d;
  margin-bottom: 5px;
}

.summary-card h3 {
  font-size: 25px;
  font-weight: 750;
  margin-bottom: 3px;
  color: #202d43;
}

.summary-card small {
  color: #a0a9b8;
  font-size: 10px;
}

.content-card {
  background: #fff;
  border: 1px solid #e9edf4;
  border-radius: 13px;
  box-shadow: 0 3px 12px rgb(28 43 74 / 3%);
  overflow: hidden;
}

.table-heading {
  padding: 22px 23px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
}

.table-heading h5 {
  color: #202d43;
  font-weight: 700;
  font-size: 16px;
  margin-bottom: 5px;
}

.table-heading p {
  font-size: 12px;
}

.table-heading .btn {
  border-radius: 7px;
  padding: 7px 11px;
}

.filter-bar {
  padding: 0 23px 20px;
  display: flex;
  align-items: center;
  gap: 12px;
}

.search-box {
  display: flex;
  align-items: center;
  flex: 1;
  min-width: 200px;
  gap: 9px;
  height: 42px;
  padding: 0 13px;
  border: 1px solid #e4e9f1;
  border-radius: 8px;
  color: #8995a9;
}

.search-box:focus-within {
  border-color: #7796f5;
  box-shadow: 0 0 0 3px rgb(56 103 232 / 8%);
}

.search-box input {
  border: 0;
  outline: 0;
  background: transparent;
  width: 100%;
  min-width: 0;
  color: #344158;
  font-size: 12px;
}

.search-box input::placeholder {
  color: #a3adbd;
}

.filter-select {
  width: 165px;
  height: 42px;
  font-size: 12px;
  border-color: #e4e9f1;
  border-radius: 8px;
  color: #56647a;
}

.units-table {
  min-width: 940px;
}

.units-table thead th {
  padding: 14px 18px;
  background: #f8f9fc;
  border-top: 1px solid #edf0f5;
  border-bottom: 1px solid #edf0f5;
  color: #8a95a8;
  font-size: 10px;
  font-weight: 750;
  white-space: nowrap;
  letter-spacing: .45px;
}

.units-table tbody td {
  padding: 15px 18px;
  border-bottom: 1px solid #f0f2f6;
  font-size: 12px;
  color: #59667b;
}

.units-table tbody tr:last-child td {
  border-bottom: 0;
}

.units-table tbody tr:hover {
  background: #fbfcff;
}

.unit-name-cell {
  display: flex;
  align-items: center;
  gap: 11px;
  min-width: 125px;
}

.unit-avatar {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  flex-shrink: 0;
  border-radius: 10px;
  background: #edf2ff;
  color: #3867e8;
  font-size: 15px;
  font-weight: 750;
}

.unit-name-cell strong {
  display: block;
  color: #27344a;
  font-size: 12px;
  margin-bottom: 4px;
}

.unit-name-cell small {
  color: #9aa4b4;
  font-size: 10px;
}

.symbol-badge {
  display: inline-block;
  padding: 5px 9px;
  background: #f1f4fa;
  color: #3d5274;
  border-radius: 6px;
  font-weight: 700;
  font-size: 11px;
}

.category-badge {
  display: inline-block;
  background: #f4f0ff;
  color: #7952b9;
  padding: 5px 8px;
  border-radius: 6px;
  font-size: 10px;
  font-weight: 650;
}

.product-count {
  display: inline-grid;
  place-items: center;
  min-width: 29px;
  height: 27px;
  border-radius: 7px;
  background: #eef3ff;
  color: #3867e8;
  font-weight: 750;
}

.description-cell {
  min-width: 170px;
  max-width: 230px;
  line-height: 1.5;
}

.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 9px;
  border-radius: 20px;
  font-size: 10px;
  font-weight: 650;
  white-space: nowrap;
}

.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
}

.status-active {
  background: #e9f8f0;
  color: #16865c;
}

.status-active .status-dot {
  background: #20ad76;
}

.status-inactive {
  background: #f0f1f4;
  color: #788293;
}

.status-inactive .status-dot {
  background: #9aa3b1;
}

.action-buttons {
  display: flex;
  justify-content: flex-end;
  gap: 6px;
  white-space: nowrap;
}

.action-btn {
  width: 30px;
  height: 30px;
  display: grid;
  place-items: center;
  border: 1px solid transparent;
  border-radius: 7px;
  background: transparent;
  font-size: 13px;
  transition: .15s ease;
}

.action-btn.view {
  color: #3867e8;
  background: #edf2ff;
}

.action-btn.edit {
  color: #d58a20;
  background: #fff5e6;
}

.action-btn.toggle {
  color: #159b69;
  background: #e8f8f0;
}

.action-btn.delete {
  color: #dc5360;
  background: #fff0f1;
}

.action-btn:hover {
  filter: brightness(.95);
  transform: translateY(-1px);
}

.empty-state {
  text-align: center;
  padding: 55px 15px !important;
}

.empty-state > i {
  display: block;
  color: #a7b5cc;
  font-size: 35px;
  margin-bottom: 12px;
}

.empty-state h6 {
  color: #35445d;
  font-weight: 700;
}

.empty-state p {
  color: #8b96a8;
  font-size: 12px;
}

.loading-state {
  min-height: 220px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 12px;
  color: #8b96a8;
  font-size: 12px;
}

.loading-state p {
  margin: 0;
}

.table-footer {
  padding: 16px 23px;
  border-top: 1px solid #edf0f5;
  display: flex;
  justify-content: space-between;
  gap: 15px;
  color: #8a95a8;
  font-size: 11px;
}

.table-footer strong {
  color: #344158;
}

.footer-note {
  text-align: right;
}

.modal-backdrop-custom {
  position: fixed;
  inset: 0;
  z-index: 1055;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: rgb(19 29 48 / 48%);
  backdrop-filter: blur(3px);
}

.custom-modal {
  width: 100%;
  max-width: 570px;
  max-height: calc(100vh - 40px);
  overflow-y: auto;
  background: #fff;
  border-radius: 15px;
  box-shadow: 0 18px 65px rgb(15 25 45 / 20%);
  animation: modal-enter .18s ease-out;
}

.details-modal {
  max-width: 520px;
}

.modal-header-custom {
  padding: 22px 24px;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 15px;
  border-bottom: 1px solid #edf0f5;
}

.modal-header-custom h5 {
  font-size: 17px;
  font-weight: 750;
  color: #202d43;
  margin-bottom: 5px;
}

.modal-header-custom p {
  color: #8b96a8;
  font-size: 12px;
  margin-bottom: 0;
}

.modal-close-btn {
  width: 32px;
  height: 32px;
  display: grid;
  place-items: center;
  background: #f3f5f9;
  color: #6d788a;
  border: 0;
  border-radius: 8px;
}

.modal-body-custom {
  padding: 24px;
}

.modal-body-custom .form-label {
  color: #45536a;
  font-size: 12px;
  font-weight: 650;
  margin-bottom: 8px;
}

.required {
  color: #e05260;
}

.modal-body-custom .form-control,
.modal-body-custom .form-select {
  min-height: 42px;
  border-color: #e1e7f0;
  border-radius: 8px;
  font-size: 12px;
  color: #344158;
}

.modal-body-custom textarea.form-control {
  min-height: auto;
}

.modal-body-custom .form-control:focus,
.modal-body-custom .form-select:focus {
  border-color: #7796f5;
  box-shadow: 0 0 0 3px rgb(56 103 232 / 9%);
}

.status-form-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
  padding: 14px;
  background: #f8f9fc;
  border: 1px solid #edf0f5;
  border-radius: 9px;
}

.status-form-row strong {
  display: block;
  color: #344158;
  font-size: 12px;
  margin-bottom: 4px;
}

.status-form-row small {
  display: block;
  color: #8b96a8;
  font-size: 10px;
}

.status-form-row .form-check {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  white-space: nowrap;
}

.status-form-row .form-check-input {
  width: 34px;
  height: 18px;
  margin: 0;
  cursor: pointer;
}

.status-form-row .form-check-input:checked {
  background-color: #3867e8;
  border-color: #3867e8;
}

.status-form-row .form-check-label {
  color: #56647a;
  font-size: 11px;
}

.modal-footer-custom {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 17px 24px;
  border-top: 1px solid #edf0f5;
}

.modal-footer-custom .btn,
.delete-actions .btn {
  padding: 9px 15px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 650;
}

.details-profile {
  display: flex;
  align-items: center;
  gap: 15px;
  padding-bottom: 22px;
  border-bottom: 1px solid #edf0f5;
  margin-bottom: 20px;
}

.details-avatar {
  width: 55px;
  height: 55px;
  display: grid;
  place-items: center;
  border-radius: 14px;
  background: #edf2ff;
  color: #3867e8;
  font-size: 22px;
  font-weight: 750;
}

.details-profile h5 {
  font-size: 17px;
  color: #243149;
  font-weight: 750;
  margin-bottom: 8px;
}

.details-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 19px 15px;
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.detail-item span {
  color: #8a95a8;
  font-size: 11px;
}

.detail-item strong {
  color: #344158;
  font-size: 12px;
  font-weight: 650;
  overflow-wrap: anywhere;
}

.detail-item.full-width {
  grid-column: 1 / -1;
}

.delete-modal {
  max-width: 420px;
  padding: 30px;
  text-align: center;
}

.delete-icon {
  display: grid;
  place-items: center;
  width: 58px;
  height: 58px;
  margin: 0 auto 17px;
  border-radius: 50%;
  background: #fff0f1;
  color: #dc5360;
  font-size: 23px;
}

.delete-modal h5 {
  color: #26344a;
  font-size: 18px;
  font-weight: 750;
  margin-bottom: 10px;
}

.delete-modal > p {
  color: #7d899d;
  font-size: 12px;
  line-height: 1.7;
}

.delete-modal > p strong {
  color: #344158;
}

.delete-warning {
  padding: 11px;
  margin: 14px 0;
  text-align: left;
  color: #9a6818;
  background: #fff7e8;
  border: 1px solid #ffebc4;
  border-radius: 8px;
  font-size: 11px;
  line-height: 1.6;
}

.delete-actions {
  display: flex;
  justify-content: center;
  gap: 10px;
  margin-top: 23px;
}

.success-toast {
  position: fixed;
  z-index: 1100;
  right: 25px;
  bottom: 25px;
  display: flex;
  align-items: center;
  gap: 10px;
  max-width: calc(100vw - 40px);
  padding: 14px 18px;
  border: 1px solid #d6f0e3;
  border-radius: 10px;
  background: #fff;
  color: #2d684e;
  box-shadow: 0 8px 30px rgb(25 45 75 / 12%);
  font-size: 12px;
}

.success-toast i {
  color: #20ad76;
  font-size: 17px;
}

.toast-enter-active,
.toast-leave-active {
  transition: all .2s ease;
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(10px);
}

@keyframes modal-enter {
  from {
    opacity: 0;
    transform: translateY(8px) scale(.99);
  }

  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@media (max-width: 1200px) {
  .main-content {
    padding: 24px;
  }

  .summary-card {
    padding: 16px;
    gap: 11px;
  }

  .summary-icon {
    width: 42px;
    height: 42px;
    font-size: 19px;
  }
}

@media (max-width: 768px) {
  .main-content {
    margin-left: 0;
    padding: 18px 13px;
  }

  .page-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .page-header h2 {
    font-size: 22px;
  }

  .add-btn {
    width: 100%;
  }

  .table-heading {
    padding: 18px 15px;
  }

  .filter-bar {
    padding: 0 15px 17px;
    flex-direction: column;
    align-items: stretch;
  }

  .search-box,
  .filter-select {
    width: 100%;
  }

  .table-footer {
    padding: 14px 15px;
    flex-direction: column;
  }

  .footer-note {
    text-align: left;
  }

  .modal-backdrop-custom {
    padding: 12px;
  }

  .modal-header-custom,
  .modal-body-custom {
    padding: 19px;
  }

  .modal-footer-custom {
    padding: 15px 19px;
  }

  .status-form-row {
    align-items: flex-start;
    flex-direction: column;
  }

  .details-grid {
    gap: 17px 12px;
  }
}
</style>