<template>
  <div class="app-layout">
    <SidebarMenuView />

    <main class="all-purchases-page">
      <div class="container-fluid py-4 px-3 px-lg-4">

        <!-- Header -->
        <div class="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
          <div>
            <h3 class="fw-bold mb-1">All Purchases</h3>
            <p class="text-muted mb-0">Manage and monitor all purchase records.</p>
          </div>

          <router-link to="/purchases/create" class="btn btn-primary">
            <i class="bi bi-plus-lg me-2"></i>
            New Purchase
          </router-link>
        </div>

        <!-- Error -->
        <div v-if="error" class="alert alert-danger alert-dismissible">
          {{ error }}
          <button type="button" class="btn-close" @click="error = ''"></button>
        </div>

        <!-- Summary Cards -->
        <div class="row g-3 mb-4">
          <div class="col-12 col-sm-6 col-xl-3">
            <div class="summary-card">
              <div class="summary-icon bg-primary-subtle text-primary">
                <i class="bi bi-cart-check"></i>
              </div>
              <div>
                <p>Total Purchases</p>
                <h4>{{ summary.totalPurchases }}</h4>
              </div>
            </div>
          </div>

          <div class="col-12 col-sm-6 col-xl-3">
            <div class="summary-card">
              <div class="summary-icon bg-success-subtle text-success">
                <i class="bi bi-currency-dollar"></i>
              </div>
              <div>
                <p>Total Purchase Amount</p>
                <h4>৳{{ money(summary.totalAmount) }}</h4>
              </div>
            </div>
          </div>

          <div class="col-12 col-sm-6 col-xl-3">
            <div class="summary-card">
              <div class="summary-icon bg-warning-subtle text-warning">
                <i class="bi bi-wallet2"></i>
              </div>
              <div>
                <p>Total Due Amount</p>
                <h4>৳{{ money(summary.totalDue) }}</h4>
              </div>
            </div>
          </div>

          <div class="col-12 col-sm-6 col-xl-3">
            <div class="summary-card">
              <div class="summary-icon bg-info-subtle text-info">
                <i class="bi bi-cash-stack"></i>
              </div>
              <div>
                <p>Total Paid Amount</p>
                <h4>৳{{ money(summary.totalPaid) }}</h4>
              </div>
            </div>
          </div>
        </div>

        <!-- Filters -->
        <div class="filter-card mb-4">
          <div class="row g-3 align-items-end">
            <div class="col-12 col-md-5">
              <label class="form-label">Search Purchase</label>
              <div class="input-group">
                <span class="input-group-text">
                  <i class="bi bi-search"></i>
                </span>
                <input
                  v-model="search"
                  type="text"
                  class="form-control"
                  placeholder="Invoice number or supplier..."
                />
              </div>
            </div>

            <div class="col-12 col-md-3">
              <label class="form-label">Payment Status</label>
              <select v-model="statusFilter" class="form-select">
                <option value="">All Status</option>
                <option value="paid">Paid</option>
                <option value="partial">Partial</option>
                <option value="unpaid">Due</option>
              </select>
            </div>

            <div class="col-12 col-md-3">
              <label class="form-label">Purchase Date</label>
              <input
                v-model="dateFilter"
                type="date"
                class="form-control"
              />
            </div>

            <div class="col-12 col-md-1">
              <button
                class="btn btn-outline-secondary w-100"
                @click="resetFilters"
                title="Reset filters"
              >
                <i class="bi bi-arrow-counterclockwise"></i>
              </button>
            </div>
          </div>
        </div>

        <!-- Purchase Table -->
        <div class="table-card">
          <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
            <div>
              <h5 class="fw-bold mb-1">Purchase Records</h5>
              <small class="text-muted">
                Showing {{ purchases.length }} of {{ pagination.total }} purchases
              </small>
            </div>

            <button
              class="btn btn-outline-success btn-sm"
              @click="exportCSV"
              :disabled="purchases.length === 0"
            >
              <i class="bi bi-file-earmark-spreadsheet me-1"></i>
              Export CSV
            </button>
          </div>

          <div class="table-responsive">
            <table class="table align-middle">
              <thead>
                <tr>
                  <th>Invoice</th>
                  <th>Date</th>
                  <th>Supplier</th>
                  <th>Total</th>
                  <th>Paid</th>
                  <th>Due</th>
                  <th>Status</th>
                  <th class="text-center">Action</th>
                </tr>
              </thead>

              <tbody>
                <tr v-if="loading">
                  <td colspan="8" class="text-center py-5">
                    <div class="spinner-border spinner-border-sm text-primary me-2"></div>
                    Loading purchases...
                  </td>
                </tr>

                <tr v-else-if="purchases.length === 0">
                  <td colspan="8" class="text-center py-5 text-muted">
                    <i class="bi bi-inbox fs-2 d-block mb-2"></i>
                    No purchase records found.
                  </td>
                </tr>

                <tr v-for="purchase in purchases" :key="purchase.id">
                  <td>
                    <span class="fw-semibold text-primary">
                      {{ purchase.invoice }}
                    </span>
                  </td>

                  <td>{{ formatDate(purchase.date) }}</td>

                  <td>
                    <div class="fw-semibold">{{ purchase.supplier }}</div>
                    <small class="text-muted">{{ purchase.supplierPhone || '' }}</small>
                  </td>

                  <td class="fw-semibold">৳{{ money(purchase.total) }}</td>
                  <td class="text-success">৳{{ money(purchase.paid) }}</td>
                  <td class="text-danger">৳{{ money(purchase.due) }}</td>

                  <td>
                    <span :class="statusClass(purchase.status)">
                      {{ purchase.statusLabel }}
                    </span>
                  </td>

                  <td>
                    <div class="d-flex justify-content-center gap-1">
                      <button
                        class="btn btn-sm btn-light text-primary"
                        title="View Details"
                        @click="viewPurchase(purchase)"
                      >
                        <i class="bi bi-eye"></i>
                      </button>

                      <button
                        class="btn btn-sm btn-light text-secondary"
                        title="Edit API not available yet"
                        disabled
                      >
                        <i class="bi bi-pencil"></i>
                      </button>

                      <button
                        class="btn btn-sm btn-light text-secondary"
                        title="Delete API not available yet"
                        disabled
                      >
                        <i class="bi bi-trash"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Pagination -->
          <div
            v-if="pagination.lastPage > 1"
            class="d-flex flex-wrap align-items-center justify-content-between gap-3 mt-3"
          >
            <small class="text-muted">
              Page {{ pagination.currentPage }} of {{ pagination.lastPage }}
            </small>

            <div class="d-flex gap-2">
              <button
                class="btn btn-outline-secondary btn-sm"
                :disabled="pagination.currentPage <= 1 || loading"
                @click="changePage(pagination.currentPage - 1)"
              >
                <i class="bi bi-chevron-left"></i>
                Previous
              </button>

              <button
                class="btn btn-outline-secondary btn-sm"
                :disabled="pagination.currentPage >= pagination.lastPage || loading"
                @click="changePage(pagination.currentPage + 1)"
              >
                Next
                <i class="bi bi-chevron-right"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>

    <!-- View Purchase Modal -->
    <div
      v-if="showViewModal"
      class="custom-modal-backdrop"
      @click.self="closeViewModal"
    >
      <div class="custom-modal">
        <div class="modal-header-custom">
          <div>
            <h5 class="fw-bold mb-1">Purchase Details</h5>
            <small class="text-muted">
              {{ selectedPurchase?.invoice }}
            </small>
          </div>

          <button class="btn-close" @click="closeViewModal"></button>
        </div>

        <div v-if="detailsLoading" class="text-center py-5">
          <div class="spinner-border text-primary"></div>
          <p class="text-muted mt-2 mb-0">Loading purchase details...</p>
        </div>

        <div v-else-if="selectedPurchase" class="modal-body-custom">
          <div class="row g-3 mb-4">
            <div class="col-6">
              <small class="text-muted">Invoice Number</small>
              <div class="fw-semibold">{{ selectedPurchase.invoice }}</div>
            </div>

            <div class="col-6">
              <small class="text-muted">Purchase Date</small>
              <div class="fw-semibold">{{ formatDate(selectedPurchase.date) }}</div>
            </div>

            <div class="col-6">
              <small class="text-muted">Supplier</small>
              <div class="fw-semibold">{{ selectedPurchase.supplier }}</div>
            </div>

            <div class="col-6">
              <small class="text-muted">Supplier Phone</small>
              <div class="fw-semibold">{{ selectedPurchase.supplierPhone || '—' }}</div>
            </div>
          </div>

          <h6 class="fw-bold mb-3">Purchased Items</h6>

          <div class="table-responsive mb-4">
            <table class="table table-sm align-middle">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Qty</th>
                  <th>Price</th>
                  <th class="text-end">Total</th>
                </tr>
              </thead>

              <tbody>
                <tr v-if="!selectedPurchase.items?.length">
                  <td colspan="4" class="text-center text-muted py-3">
                    No item details available.
                  </td>
                </tr>

                <tr
                  v-for="item in selectedPurchase.items"
                  :key="item.id"
                >
                  <td>
                    {{ item.product }}
                    <small v-if="item.variant" class="d-block text-muted">
                      {{ item.variant }}
                    </small>
                  </td>
                  <td>{{ item.quantity }}</td>
                  <td>৳{{ money(item.purchasePrice) }}</td>
                  <td class="text-end">৳{{ money(item.total) }}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="purchase-detail-summary">
            <div>
              <span>Subtotal</span>
              <strong>৳{{ money(selectedPurchase.subtotal) }}</strong>
            </div>

            <div>
              <span>Discount</span>
              <strong>৳{{ money(selectedPurchase.discount) }}</strong>
            </div>

            <div>
              <span>Shipping Cost</span>
              <strong>৳{{ money(selectedPurchase.shippingCost) }}</strong>
            </div>

            <div>
              <span>Grand Total</span>
              <strong>৳{{ money(selectedPurchase.total) }}</strong>
            </div>

            <div>
              <span>Paid Amount</span>
              <strong class="text-success">৳{{ money(selectedPurchase.paid) }}</strong>
            </div>

            <div>
              <span>Due Amount</span>
              <strong class="text-danger">৳{{ money(selectedPurchase.due) }}</strong>
            </div>
          </div>

          <div v-if="selectedPurchase.notes" class="mt-3">
            <small class="text-muted">Notes</small>
            <p class="mb-0">{{ selectedPurchase.notes }}</p>
          </div>
        </div>

        <div class="modal-footer-custom">
          <button class="btn btn-secondary" @click="closeViewModal">
            Close
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue'
import SidebarMenuView from './SidebarMenuView.vue'
import api from '../services/api'

const purchases = ref([])
const loading = ref(false)
const detailsLoading = ref(false)
const error = ref('')

const search = ref('')
const statusFilter = ref('')
const dateFilter = ref('')

const showViewModal = ref(false)
const selectedPurchase = ref(null)

const summary = ref({
  totalPurchases: 0,
  totalAmount: 0,
  totalPaid: 0,
  totalDue: 0,
})

const pagination = ref({
  currentPage: 1,
  lastPage: 1,
  perPage: 10,
  total: 0,
})

let searchTimeout = null

const money = value => {
  return Number(value || 0).toLocaleString('en-BD', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

const formatDate = value => {
  if (!value) return '—'

  const date = new Date(`${value}`.substring(0, 10) + 'T00:00:00')

  if (Number.isNaN(date.getTime())) return value

  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

const normalizeStatus = status => {
  const value = String(status || '').toLowerCase()

  if (value === 'paid') return 'paid'
  if (value === 'partial') return 'partial'

  return 'unpaid'
}

const statusLabel = status => {
  const value = normalizeStatus(status)

  if (value === 'paid') return 'Paid'
  if (value === 'partial') return 'Partial'

  return 'Due'
}

const statusClass = status => {
  const value = normalizeStatus(status)

  if (value === 'paid') return 'status-badge status-paid'
  if (value === 'partial') return 'status-badge status-partial'

  return 'status-badge status-due'
}

const mapPurchase = purchase => ({
  id: purchase.id,
  invoice: purchase.purchase_no || `PUR-${purchase.id}`,
  date: purchase.purchase_date || '',
  supplier: purchase.supplier?.name || 'Unknown Supplier',
  supplierPhone: purchase.supplier?.phone || '',
  subtotal: Number(purchase.subtotal || 0),
  discount: Number(purchase.discount || 0),
  shippingCost: Number(purchase.shipping_cost || 0),
  total: Number(purchase.grand_total || 0),
  paid: Number(purchase.paid_amount || 0),
  due: Number(purchase.due_amount || 0),
  status: normalizeStatus(purchase.payment_status),
  statusLabel: statusLabel(purchase.payment_status),
  notes: purchase.notes || '',
  items: (purchase.items || []).map(item => ({
    id: item.id,
    product: item.product?.name || 'Unknown Product',
    variant: item.variant
      ? [item.variant.size, item.variant.color].filter(Boolean).join(' / ')
      : '',
    quantity: Number(item.quantity || 0),
    purchasePrice: Number(item.purchase_price || 0),
    total: Number(item.total || 0),
  })),
})

const loadPurchases = async (page = 1) => {
  loading.value = true
  error.value = ''

  try {
    const params = {
      page,
      per_page: pagination.value.perPage,
    }

    if (search.value.trim()) {
      params.search = search.value.trim()
    }

    if (statusFilter.value) {
      params.payment_status = statusFilter.value
    }

    if (dateFilter.value) {
      params.date_from = dateFilter.value
      params.date_to = dateFilter.value
    }

    const response = await api.get('/purchases', { params })

    const data = response.data || {}

    const records = Array.isArray(data.data)
      ? data.data
      : Array.isArray(data.purchases)
        ? data.purchases
        : []

    purchases.value = records.map(mapPurchase)

    const meta = data.meta || data

    pagination.value = {
      currentPage: Number(meta.current_page || meta.currentPage || page),
      lastPage: Number(meta.last_page || meta.lastPage || 1),
      perPage: Number(meta.per_page || meta.perPage || pagination.value.perPage),
      total: Number(meta.total || records.length),
    }

    const serverSummary = data.summary || {}

    summary.value = {
      totalPurchases: Number(
        serverSummary.total_purchases ??
        serverSummary.totalPurchases ??
        pagination.value.total
      ),
      totalAmount: Number(
        serverSummary.total_amount ??
        serverSummary.totalAmount ??
        0
      ),
      totalPaid: Number(
        serverSummary.total_paid ??
        serverSummary.totalPaid ??
        0
      ),
      totalDue: Number(
        serverSummary.total_due ??
        serverSummary.totalDue ??
        0
      ),
    }
  } catch (err) {
    console.error('Purchase loading error:', err)

    error.value =
      err.response?.data?.message ||
      'Unable to load purchase records. Please try again.'

    purchases.value = []
  } finally {
    loading.value = false
  }
}

const changePage = page => {
  if (page < 1 || page > pagination.value.lastPage) return

  loadPurchases(page)
}

const resetFilters = () => {
  search.value = ''
  statusFilter.value = ''
  dateFilter.value = ''
  loadPurchases(1)
}

const viewPurchase = async purchase => {
  selectedPurchase.value = purchase
  showViewModal.value = true
  detailsLoading.value = true

  try {
    const response = await api.get(`/purchases/${purchase.id}`)
    const data = response.data?.data || response.data?.purchase || response.data

    selectedPurchase.value = mapPurchase(data)
  } catch (err) {
    console.error('Purchase details error:', err)

    error.value =
      err.response?.data?.message ||
      'Unable to load purchase details.'
  } finally {
    detailsLoading.value = false
  }
}

const closeViewModal = () => {
  showViewModal.value = false
  selectedPurchase.value = null
}

const exportCSV = () => {
  if (!purchases.value.length) return

  const headers = [
    'Invoice',
    'Date',
    'Supplier',
    'Total',
    'Paid',
    'Due',
    'Status',
  ]

  const rows = purchases.value.map(item => [
    item.invoice,
    item.date,
    item.supplier,
    item.total,
    item.paid,
    item.due,
    item.statusLabel,
  ])

  const escapeCSV = value =>
    `"${String(value ?? '').replace(/"/g, '""')}"`

  const csv = [
    headers.map(escapeCSV).join(','),
    ...rows.map(row => row.map(escapeCSV).join(',')),
  ].join('\n')

  const blob = new Blob(['\uFEFF' + csv], {
    type: 'text/csv;charset=utf-8;',
  })

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = `purchases-${new Date().toISOString().slice(0, 10)}.csv`
  link.click()

  URL.revokeObjectURL(url)
}

watch([search, statusFilter, dateFilter], () => {
  clearTimeout(searchTimeout)

  searchTimeout = setTimeout(() => {
    loadPurchases(1)
  }, 400)
})

onMounted(() => {
  loadPurchases(1)
})
</script>

<style scoped>
.app-layout {
  display: flex;
  min-height: 100vh;
  background: #f5f7fb;
}

.all-purchases-page {
  flex: 1;
  min-width: 0;
  padding: 0;
  overflow-x: hidden;
}

.summary-card {
  background: #fff;
  border: 1px solid #edf0f5;
  border-radius: 14px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 15px;
  height: 100%;
  box-shadow: 0 3px 12px rgba(20, 35, 60, 0.035);
}

.summary-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 21px;
  flex-shrink: 0;
}

.summary-card p {
  margin: 0 0 5px;
  color: #7b8494;
  font-size: 13px;
}

.summary-card h4 {
  margin: 0;
  font-size: 21px;
  font-weight: 700;
  color: #202a3a;
}

.filter-card,
.table-card {
  background: #fff;
  border: 1px solid #edf0f5;
  border-radius: 14px;
  padding: 22px;
  box-shadow: 0 3px 12px rgba(20, 35, 60, 0.035);
}

.form-label {
  font-size: 13px;
  font-weight: 600;
  color: #4c5668;
}

.form-control,
.form-select,
.input-group-text {
  min-height: 42px;
  border-color: #e4e8ef;
  font-size: 13px;
}

.table {
  font-size: 13px;
  margin-bottom: 0;
}

.table thead th {
  background: #f8f9fc;
  color: #667085;
  font-weight: 600;
  white-space: nowrap;
  border-bottom: 1px solid #e9edf3;
  padding: 14px 12px;
}

.table tbody td {
  padding: 14px 12px;
  border-color: #eef0f4;
  color: #414b5d;
  white-space: nowrap;
}

.status-badge {
  display: inline-flex;
  align-items: center;
  padding: 5px 10px;
  border-radius: 30px;
  font-size: 11px;
  font-weight: 600;
}

.status-paid {
  background: #e7f8ef;
  color: #16834a;
}

.status-partial {
  background: #fff5df;
  color: #b77912;
}

.status-due {
  background: #fdecec;
  color: #d04444;
}

.custom-modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.5);
  z-index: 1055;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 15px;
}

.custom-modal {
  background: #fff;
  width: 100%;
  max-width: 650px;
  max-height: 90vh;
  overflow-y: auto;
  border-radius: 16px;
  box-shadow: 0 15px 50px rgba(0, 0, 0, 0.15);
}

.modal-header-custom,
.modal-footer-custom {
  padding: 18px 22px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid #edf0f5;
}

.modal-footer-custom {
  justify-content: flex-end;
  border-top: 1px solid #edf0f5;
  border-bottom: 0;
}

.modal-body-custom {
  padding: 22px;
}

.purchase-detail-summary {
  background: #f8f9fc;
  border-radius: 10px;
  padding: 15px;
}

.purchase-detail-summary > div {
  display: flex;
  justify-content: space-between;
  gap: 15px;
  padding: 7px 0;
  font-size: 13px;
}

.purchase-detail-summary > div span {
  color: #737d8e;
}

@media (max-width: 768px) {
  .filter-card,
  .table-card {
    padding: 15px;
  }

  .summary-card {
    padding: 15px;
  }

  .summary-card h4 {
    font-size: 18px;
  }
}
</style>