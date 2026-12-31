
<template>
  <div class="app-layout">
    <SidebarMenuView />

    <main class="main-content">
      <div class="suppliers-page container-fluid py-4">

        <!-- PAGE HEADER -->
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
          <div>
            <h3 class="fw-bold mb-1">Suppliers</h3>
            <p class="text-muted mb-0">
              Manage suppliers, purchase history and outstanding payments.
            </p>
          </div>

          <button class="btn btn-primary px-4 py-2" @click="openAddModal">
            <i class="bi bi-person-plus me-2"></i>
            Add New Supplier
          </button>
        </div>

        <!-- SUMMARY CARDS -->
        <div class="row g-3 mb-4">
          <div class="col-12 col-sm-6 col-xl-3">
            <div class="card summary-card border-0 shadow-sm h-100">
              <div class="card-body d-flex align-items-center gap-3">
                <div class="summary-icon bg-primary bg-opacity-10 text-primary">
                  <i class="bi bi-people fs-3"></i>
                </div>
                <div>
                  <div class="text-muted small">Total Suppliers</div>
                  <h4 class="fw-bold mb-0">{{ summary.total_suppliers }}</h4>
                </div>
              </div>
            </div>
          </div>

          <div class="col-12 col-sm-6 col-xl-3">
            <div class="card summary-card border-0 shadow-sm h-100">
              <div class="card-body d-flex align-items-center gap-3">
                <div class="summary-icon bg-success bg-opacity-10 text-success">
                  <i class="bi bi-cart-check fs-3"></i>
                </div>
                <div>
                  <div class="text-muted small">Total Purchases</div>
                  <h4 class="fw-bold mb-0">৳{{ formatMoney(summary.total_purchases) }}</h4>
                </div>
              </div>
            </div>
          </div>

          <div class="col-12 col-sm-6 col-xl-3">
            <div class="card summary-card border-0 shadow-sm h-100">
              <div class="card-body d-flex align-items-center gap-3">
                <div class="summary-icon bg-danger bg-opacity-10 text-danger">
                  <i class="bi bi-wallet2 fs-3"></i>
                </div>
                <div>
                  <div class="text-muted small">Outstanding Due</div>
                  <h4 class="fw-bold mb-0">৳{{ formatMoney(summary.total_due) }}</h4>
                </div>
              </div>
            </div>
          </div>

          <div class="col-12 col-sm-6 col-xl-3">
            <div class="card summary-card border-0 shadow-sm h-100">
              <div class="card-body d-flex align-items-center gap-3">
                <div class="summary-icon bg-warning bg-opacity-10 text-warning">
                  <i class="bi bi-exclamation-circle fs-3"></i>
                </div>
                <div>
                  <div class="text-muted small">Suppliers With Due</div>
                  <h4 class="fw-bold mb-0">{{ summary.suppliers_with_due }}</h4>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- SUPPLIER TABLE -->
        <div class="card border-0 shadow-sm">
          <div class="card-header bg-white border-0 p-4">
            <div class="d-flex flex-column flex-lg-row justify-content-between gap-3">
              <div>
                <h5 class="fw-bold mb-1">All Suppliers</h5>
                <p class="text-muted small mb-0">
                  View and manage your supplier records.
                </p>
              </div>

              <div class="d-flex flex-column flex-sm-row gap-2">
                <div class="input-group search-box">
                  <span class="input-group-text bg-white">
                    <i class="bi bi-search"></i>
                  </span>
                  <input
                    v-model="searchQuery"
                    type="search"
                    class="form-control"
                    placeholder="Search name, phone..."
                  />
                </div>

                <select v-model="dueFilter" class="form-select filter-select">
                  <option value="all">All Suppliers</option>
                  <option value="due">With Due</option>
                  <option value="paid">No Due</option>
                </select>
              </div>
            </div>
          </div>

          <div class="table-responsive">
            <table class="table align-middle mb-0">
              <thead class="table-light">
                <tr>
                  <th class="ps-4">Supplier</th>
                  <th>Phone</th>
                  <th>Company</th>
                  <th>Total Purchases</th>
                  <th>Total Paid</th>
                  <th>Due Amount</th>
                  <th>Status</th>
                  <th class="text-center pe-4">Actions</th>
                </tr>
              </thead>

              <tbody>
                <tr v-if="loading">
                  <td colspan="8" class="text-center py-5">
                    <div class="spinner-border text-primary"></div>
                    <p class="text-muted small mt-2 mb-0">Loading suppliers...</p>
                  </td>
                </tr>

                <tr v-else-if="filteredSuppliers.length === 0">
                  <td colspan="8" class="text-center py-5">
                    <i class="bi bi-people text-muted empty-icon"></i>
                    <h6 class="fw-semibold mt-3">No suppliers found</h6>
                    <p class="text-muted small mb-3">
                      Try another search or add a new supplier.
                    </p>
                    <button class="btn btn-primary btn-sm" @click="openAddModal">
                      <i class="bi bi-plus-lg me-1"></i>
                      Add Supplier
                    </button>
                  </td>
                </tr>

                <template v-else>
                  <tr v-for="supplier in filteredSuppliers" :key="supplier.id">
                    <td class="ps-4">
                      <div class="d-flex align-items-center gap-3">
                        <div class="supplier-avatar">
                          <i class="bi bi-person-badge"></i>
                        </div>
                        <div>
                          <div class="fw-semibold">{{ supplier.name }}</div>
                          <small class="text-muted">
                            {{ supplier.email || 'No email provided' }}
                          </small>
                        </div>
                      </div>
                    </td>

                    <td>{{ supplier.phone || '—' }}</td>
                    <td>{{ supplier.company || '—' }}</td>
                    <td>৳{{ formatMoney(supplier.totalPurchases) }}</td>
                    <td class="text-success">৳{{ formatMoney(supplier.totalPaid) }}</td>

                    <td>
                      <span :class="Number(supplier.due) > 0
                        ? 'text-danger fw-semibold'
                        : 'text-success fw-semibold'">
                        ৳{{ formatMoney(supplier.due) }}
                      </span>
                    </td>

                    <td>
                      <span
                        class="badge"
                        :class="Number(supplier.due) > 0
                          ? 'bg-danger-subtle text-danger'
                          : 'bg-success-subtle text-success'"
                      >
                        {{ Number(supplier.due) > 0 ? 'Due' : 'Clear' }}
                      </span>
                    </td>

                    <td class="text-center pe-4">
                      <div class="d-inline-flex gap-1">
                        <button
                          class="btn btn-sm btn-light"
                          title="View"
                          @click="viewSupplier(supplier)"
                        >
                          <i class="bi bi-eye text-primary"></i>
                        </button>

                        <button
                          class="btn btn-sm btn-light"
                          title="Edit"
                          @click="editSupplier(supplier)"
                        >
                          <i class="bi bi-pencil-square text-success"></i>
                        </button>

                        <button
                          class="btn btn-sm btn-light"
                          title="Delete"
                          :disabled="deletingId === supplier.id"
                          @click="deleteSupplier(supplier)"
                        >
                          <span
                            v-if="deletingId === supplier.id"
                            class="spinner-border spinner-border-sm"
                          ></span>
                          <i v-else class="bi bi-trash text-danger"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                </template>
              </tbody>
            </table>
          </div>

          <div class="card-footer bg-white border-0 px-4 py-3 text-muted small">
            Showing {{ filteredSuppliers.length }} supplier(s)
          </div>
        </div>

        <!-- ADD / EDIT MODAL -->
        <div
          v-if="showFormModal"
          class="supplier-modal-backdrop"
          @click.self="closeFormModal"
        >
          <div class="supplier-modal supplier-modal-lg">
            <div class="supplier-modal-header">
              <div>
                <h5 class="fw-bold mb-1">
                  {{ isEditMode ? 'Edit Supplier' : 'Add New Supplier' }}
                </h5>
                <p class="text-muted small mb-0">
                  Enter supplier contact and business information.
                </p>
              </div>

              <button
                class="btn-close"
                type="button"
                @click="closeFormModal"
                :disabled="saving"
              ></button>
            </div>

            <form @submit.prevent="saveSupplier">
              <div class="supplier-modal-body">
                <div v-if="formError" class="alert alert-danger py-2">
                  {{ formError }}
                </div>

                <div class="row g-3">
                  <div class="col-md-6">
                    <label class="form-label fw-semibold">
                      Supplier Name <span class="text-danger">*</span>
                    </label>
                    <input
                      v-model.trim="form.name"
                      type="text"
                      class="form-control"
                      placeholder="Enter supplier name"
                      maxlength="255"
                      required
                    />
                  </div>

                  <div class="col-md-6">
                    <label class="form-label fw-semibold">
                      Mobile Number <span class="text-danger">*</span>
                    </label>
                    <input
                      v-model.trim="form.phone"
                      type="tel"
                      class="form-control"
                      placeholder="01XXXXXXXXX"
                      maxlength="20"
                      required
                    />
                  </div>

                  <div class="col-md-6">
                    <label class="form-label fw-semibold">
                      Company / Business Name
                    </label>
                    <input
                      v-model.trim="form.company"
                      type="text"
                      class="form-control"
                      placeholder="Enter company name"
                    />
                  </div>

                  <div class="col-md-6">
                    <label class="form-label fw-semibold">Email Address</label>
                    <input
                      v-model.trim="form.email"
                      type="email"
                      class="form-control"
                      placeholder="supplier@example.com"
                    />
                  </div>

                  <div class="col-md-6">
                    <label class="form-label fw-semibold">Contact Person</label>
                    <input
                      v-model.trim="form.contactPerson"
                      type="text"
                      class="form-control"
                      placeholder="Contact person name"
                    />
                  </div>

                  <div class="col-md-6">
                    <label class="form-label fw-semibold">Opening Due (৳)</label>
                    <input
                      v-model.number="form.openingDue"
                      type="number"
                      min="0"
                      step="0.01"
                      class="form-control"
                      placeholder="0.00"
                    />
                    <small class="text-muted">
                      Previous payable amount, if any.
                    </small>
                  </div>

                  <div class="col-12">
                    <label class="form-label fw-semibold">Address</label>
                    <textarea
                      v-model.trim="form.address"
                      class="form-control"
                      rows="2"
                      placeholder="Supplier's full address"
                    ></textarea>
                  </div>

                  <div class="col-12">
                    <label class="form-label fw-semibold">Notes</label>
                    <textarea
                      v-model.trim="form.notes"
                      class="form-control"
                      rows="2"
                      placeholder="Additional information (optional)"
                    ></textarea>
                  </div>
                </div>
              </div>

              <div class="supplier-modal-footer">
                <button
                  type="button"
                  class="btn btn-light border px-4"
                  @click="closeFormModal"
                  :disabled="saving"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  class="btn btn-primary px-4"
                  :disabled="saving"
                >
                  <span
                    v-if="saving"
                    class="spinner-border spinner-border-sm me-2"
                  ></span>
                  <i
                    v-else
                    :class="isEditMode
                      ? 'bi bi-check-lg me-2'
                      : 'bi bi-person-plus me-2'"
                  ></i>
                  {{ saving
                    ? 'Please wait...'
                    : isEditMode
                      ? 'Update Supplier'
                      : 'Save Supplier'
                  }}
                </button>
              </div>
            </form>
          </div>
        </div>

        <!-- VIEW MODAL -->
        <div
          v-if="showViewModal && selectedSupplier"
          class="supplier-modal-backdrop"
          @click.self="showViewModal = false"
        >
          <div class="supplier-modal supplier-view-modal">
            <div class="supplier-modal-header">
              <h5 class="fw-bold mb-0">Supplier Details</h5>
              <button
                class="btn-close"
                type="button"
                @click="showViewModal = false"
              ></button>
            </div>

            <div class="supplier-modal-body">
              <div class="text-center mb-4">
                <div class="supplier-avatar supplier-avatar-lg mx-auto mb-3">
                  <i class="bi bi-person-badge"></i>
                </div>
                <h5 class="fw-bold mb-1">{{ selectedSupplier.name }}</h5>
                <small class="text-muted">
                  Supplier ID: {{ selectedSupplier.id }}
                </small>
              </div>

              <div class="detail-row">
                <span>Phone</span>
                <strong>{{ selectedSupplier.phone || '—' }}</strong>
              </div>

              <div class="detail-row">
                <span>Company</span>
                <strong>{{ selectedSupplier.company || '—' }}</strong>
              </div>

              <div class="detail-row">
                <span>Email</span>
                <strong>{{ selectedSupplier.email || '—' }}</strong>
              </div>

              <div class="detail-row">
                <span>Contact Person</span>
                <strong>{{ selectedSupplier.contactPerson || '—' }}</strong>
              </div>

              <div class="detail-row">
                <span>Address</span>
                <strong>{{ selectedSupplier.address || '—' }}</strong>
              </div>

              <div class="detail-row">
                <span>Opening Due</span>
                <strong class="text-danger">
                  ৳{{ formatMoney(selectedSupplier.openingDue) }}
                </strong>
              </div>

              <div class="detail-row">
                <span>Total Purchases</span>
                <strong>
                  ৳{{ formatMoney(selectedSupplier.totalPurchases) }}
                </strong>
              </div>

              <div class="detail-row">
                <span>Total Paid</span>
                <strong class="text-success">
                  ৳{{ formatMoney(selectedSupplier.totalPaid) }}
                </strong>
              </div>

              <div class="detail-row">
                <span>Outstanding Due</span>
                <strong class="text-danger">
                  ৳{{ formatMoney(selectedSupplier.due) }}
                </strong>
              </div>

              <div v-if="selectedSupplier.notes" class="mt-3">
                <div class="text-muted small mb-1">Notes</div>
                <p class="mb-0">{{ selectedSupplier.notes }}</p>
              </div>
            </div>

            <div class="supplier-modal-footer">
              <button
                class="btn btn-secondary px-4"
                @click="showViewModal = false"
              >
                Close
              </button>
            </div>
          </div>
        </div>

        <!-- TOAST -->
        <div
          v-if="toastMessage"
          class="supplier-toast alert shadow-sm"
          :class="toastType"
        >
          <i class="bi bi-info-circle-fill me-2"></i>
          {{ toastMessage }}
        </div>

      </div>
    </main>
  </div>
</template>

<script setup>
import {
  ref,
  computed,
  watch,
  onMounted,
  onBeforeUnmount
} from 'vue'

import { useRoute, useRouter } from 'vue-router'
import SidebarMenuView from './SidebarMenuView.vue'
import api from '../services/api'

const route = useRoute()
const router = useRouter()

const suppliers = ref([])

const summary = ref({
  total_suppliers: 0,
  total_purchases: 0,
  total_paid: 0,
  total_due: 0,
  suppliers_with_due: 0,
})

const searchQuery = ref('')
const dueFilter = ref('all')

const loading = ref(false)
const saving = ref(false)
const deletingId = ref(null)

const showFormModal = ref(false)
const showViewModal = ref(false)

const selectedSupplier = ref(null)

const isEditMode = ref(false)
const editingId = ref(null)

const toastMessage = ref('')
const toastType = ref('alert-success')
const formError = ref('')

let toastTimer = null
let searchTimer = null
let requestNumber = 0

const emptyForm = () => ({
  name: '',
  phone: '',
  company: '',
  email: '',
  contactPerson: '',
  openingDue: 0,
  address: '',
  notes: '',
})

const form = ref(emptyForm())

const filteredSuppliers = computed(() => suppliers.value)

function formatMoney(value) {
  return Number(value || 0).toLocaleString('en-BD', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })
}

function getErrorMessage(error) {
  const errors = error.response?.data?.errors

  if (errors) {
    const firstError = Object.values(errors)[0]
    if (Array.isArray(firstError)) return firstError[0]
  }

  return error.response?.data?.message ||
    error.message ||
    'Something went wrong.'
}

function notify(message, type = 'alert-success') {
  toastMessage.value = message
  toastType.value = type

  if (toastTimer) clearTimeout(toastTimer)

  toastTimer = setTimeout(() => {
    toastMessage.value = ''
  }, 3000)
}

async function loadSuppliers() {
  const currentRequest = ++requestNumber
  loading.value = true

  try {
    const response = await api.get('/suppliers', {
      params: {
        search: searchQuery.value.trim() || undefined,
        due_filter: dueFilter.value,
      },
    })

    if (currentRequest !== requestNumber) return

    if (response.data.success) {
      suppliers.value = Array.isArray(response.data.data)
        ? response.data.data
        : []

      summary.value = {
        total_suppliers: Number(response.data.summary?.total_suppliers || 0),
        total_purchases: Number(response.data.summary?.total_purchases || 0),
        total_paid: Number(response.data.summary?.total_paid || 0),
        total_due: Number(response.data.summary?.total_due || 0),
        suppliers_with_due: Number(response.data.summary?.suppliers_with_due || 0),
      }
    }
  } catch (error) {
    if (currentRequest === requestNumber) {
      notify(getErrorMessage(error), 'alert-danger')
    }
  } finally {
    if (currentRequest === requestNumber) {
      loading.value = false
    }
  }
}

function openAddModal() {
  isEditMode.value = false
  editingId.value = null
  form.value = emptyForm()
  formError.value = ''
  showFormModal.value = true
}

function closeFormModal() {
  if (saving.value) return
  showFormModal.value = false
  formError.value = ''
}

function editSupplier(supplier) {
  isEditMode.value = true
  editingId.value = supplier.id

  form.value = {
    name: supplier.name || '',
    phone: supplier.phone || '',
    company: supplier.company || '',
    email: supplier.email || '',
    contactPerson: supplier.contactPerson || '',
    openingDue: Number(supplier.openingDue || 0),
    address: supplier.address || '',
    notes: supplier.notes || '',
  }

  formError.value = ''
  showFormModal.value = true
}

async function saveSupplier() {
  if (saving.value) return

  if (!form.value.name.trim() || !form.value.phone.trim()) {
    formError.value = 'Supplier name and mobile number are required.'
    return
  }

  if (
    !Number.isFinite(Number(form.value.openingDue)) ||
    Number(form.value.openingDue) < 0
  ) {
    formError.value = 'Please enter a valid Opening Due amount.'
    return
  }

  saving.value = true
  formError.value = ''

  const payload = {
    name: form.value.name.trim(),
    phone: form.value.phone.trim(),
    company: form.value.company.trim() || null,
    email: form.value.email.trim() || null,
    contact_person: form.value.contactPerson.trim() || null,
    opening_due: Number(form.value.openingDue || 0),
    address: form.value.address.trim() || null,
    notes: form.value.notes.trim() || null,
  }

  try {
    if (isEditMode.value) {
      await api.put(`/suppliers/${editingId.value}`, payload)
      notify('Supplier updated successfully.')
    } else {
      await api.post('/suppliers', payload)
      notify('Supplier added successfully.')
    }

    showFormModal.value = false
    form.value = emptyForm()

    await loadSuppliers()
  } catch (error) {
    formError.value = getErrorMessage(error)
  } finally {
    saving.value = false
  }
}

async function viewSupplier(supplier) {
  try {
    const response = await api.get(`/suppliers/${supplier.id}`)
    selectedSupplier.value = response.data.data
    showViewModal.value = true
  } catch (error) {
    notify(getErrorMessage(error), 'alert-danger')
  }
}

async function deleteSupplier(supplier) {
  const confirmed = window.confirm(`Delete supplier "${supplier.name}"?`)
  if (!confirmed) return

  deletingId.value = supplier.id

  try {
    await api.delete(`/suppliers/${supplier.id}`)
    notify('Supplier deleted successfully.')
    await loadSuppliers()
  } catch (error) {
    notify(getErrorMessage(error), 'alert-danger')
  } finally {
    deletingId.value = null
  }
}

watch(
  [searchQuery, dueFilter],
  () => {
    if (searchTimer) clearTimeout(searchTimer)

    searchTimer = setTimeout(() => {
      loadSuppliers()
    }, 350)
  }
)

function handleSupplierRoute() {
  if (
    route.path === '/suppliers/create' ||
    route.query.action === 'add'
  ) {
    openAddModal()

    if (route.path === '/suppliers/create') {
      router.replace({
        path: '/suppliers',
        query: { action: 'add' },
      })
    }
  }
}

watch(
  () => [route.path, route.query.action],
  () => handleSupplierRoute(),
  { immediate: true }
)

function handleEscape(event) {
  if (event.key === 'Escape') {
    if (!saving.value) showFormModal.value = false
    showViewModal.value = false
  }
}

onMounted(() => {
  loadSuppliers()
  window.addEventListener('keydown', handleEscape)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleEscape)

  if (toastTimer) clearTimeout(toastTimer)
  if (searchTimer) clearTimeout(searchTimer)
})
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

.suppliers-page {
  color: #1e293b;
}

.summary-card,
.card {
  border-radius: 13px;
}

.summary-icon {
  width: 54px;
  height: 54px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.search-box {
  min-width: 240px;
}

.filter-select {
  min-width: 150px;
}

.table th {
  white-space: nowrap;
  font-size: 12px;
  font-weight: 650;
  color: #475569;
  padding-top: 14px;
  padding-bottom: 14px;
}

.table td {
  font-size: 13px;
  padding-top: 14px;
  padding-bottom: 14px;
}

.supplier-avatar {
  width: 42px;
  height: 42px;
  flex-shrink: 0;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #1674ef;
  background: #eaf2ff;
  font-size: 20px;
}

.supplier-avatar-lg {
  width: 64px;
  height: 64px;
  font-size: 28px;
}

.empty-icon {
  font-size: 42px;
}

/* CUSTOM MODAL BACKDROP */
.supplier-modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 2000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  overflow-y: auto;
  background: rgba(15, 23, 42, 0.58);
  backdrop-filter: blur(3px);
}

/* CUSTOM MODAL CONTAINER */
.supplier-modal {
  position: relative;
  width: 100%;
  max-width: 560px;
  margin: auto;
  background: #ffffff;
  border-radius: 14px;
  box-shadow: 0 20px 60px rgba(15, 23, 42, 0.22);
  overflow: hidden;
  animation: supplierModalIn 0.2s ease-out;
}

.supplier-modal-lg {
  max-width: 800px;
}

.supplier-view-modal {
  max-width: 560px;
}

.supplier-modal-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  padding: 20px 24px;
  border-bottom: 1px solid #edf0f4;
  background: #ffffff;
}

.supplier-modal-header h5 {
  color: #172033;
}

.supplier-modal-body {
  padding: 24px;
  max-height: calc(100vh - 220px);
  overflow-y: auto;
}

.supplier-modal-body .form-label {
  color: #334155;
  font-size: 13px;
  margin-bottom: 7px;
}

.supplier-modal-body .form-control {
  min-height: 42px;
  border-color: #dce2ea;
  border-radius: 7px;
  font-size: 13px;
  box-shadow: none;
}

.supplier-modal-body textarea.form-control {
  min-height: auto;
  resize: vertical;
}

.supplier-modal-body .form-control:focus {
  border-color: #86b7fe;
  box-shadow: 0 0 0 3px rgba(13, 110, 253, 0.10);
}

.supplier-modal-footer {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 10px;
  padding: 16px 24px;
  border-top: 1px solid #edf0f4;
  background: #f8fafc;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  padding: 11px 0;
  border-bottom: 1px solid #edf0f4;
  font-size: 13px;
}

.detail-row span {
  color: #64748b;
  flex-shrink: 0;
}

.detail-row strong {
  text-align: right;
  overflow-wrap: anywhere;
  color: #1e293b;
}

.supplier-toast {
  position: fixed;
  right: 24px;
  bottom: 24px;
  z-index: 2100;
  margin: 0;
  max-width: calc(100vw - 48px);
}

@keyframes supplierModalIn {
  from {
    opacity: 0;
    transform: translateY(12px) scale(0.98);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@media (max-width: 576px) {
  .search-box {
    min-width: 0;
  }

  .supplier-modal-backdrop {
    padding: 10px;
    align-items: flex-start;
  }

  .supplier-modal {
    margin: auto 0;
    border-radius: 11px;
  }

  .supplier-modal-header,
  .supplier-modal-body {
    padding: 18px;
  }

  .supplier-modal-footer {
    padding: 14px 18px;
  }

  .supplier-modal-body {
    max-height: calc(100vh - 180px);
  }
}
</style>
