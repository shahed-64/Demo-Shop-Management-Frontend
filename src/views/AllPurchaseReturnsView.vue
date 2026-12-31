
<template>
  <div class="app-layout">
    <SidebarMenuView />

    <main class="return-list-main">
      <div class="container-fluid py-4 px-3 px-lg-4">

        <!-- Header -->
        <div class="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
          <div>
            <h4 class="fw-bold mb-1">All Purchase Returns</h4>
            <p class="text-muted mb-0">
              View and manage all returned purchases and product details.
            </p>
          </div>

          <button class="btn btn-primary" @click="goToNewReturn">
            <i class="bi bi-plus-lg me-2"></i>
            New Purchase Return
          </button>
        </div>

        <!-- Summary Cards -->
        <div class="row g-3 mb-4">
          <div class="col-12 col-sm-6 col-xl-3">
            <div class="summary-card">
              <div class="summary-icon purple">
                <i class="bi bi-arrow-return-left"></i>
              </div>
              <div>
                <p>Total Returns</p>
                <h4>{{ summary.total_returns }}</h4>
              </div>
            </div>
          </div>

          <div class="col-12 col-sm-6 col-xl-3">
            <div class="summary-card">
              <div class="summary-icon blue">
                <i class="bi bi-box-seam"></i>
              </div>
              <div>
                <p>Total Products Returned</p>
                <h4>{{ summary.total_products }}</h4>
              </div>
            </div>
          </div>

          <div class="col-12 col-sm-6 col-xl-3">
            <div class="summary-card">
              <div class="summary-icon green">
                <i class="bi bi-currency-dollar"></i>
              </div>
              <div>
                <p>Total Return Amount</p>
                <h4>৳{{ money(summary.total_amount) }}</h4>
              </div>
            </div>
          </div>

          <div class="col-12 col-sm-6 col-xl-3">
            <div class="summary-card">
              <div class="summary-icon orange">
                <i class="bi bi-calendar-check"></i>
              </div>
              <div>
                <p>This Month Returns</p>
                <h4>{{ summary.this_month_returns }}</h4>
              </div>
            </div>
          </div>
        </div>

        <!-- Filters -->
        <div class="filter-card mb-4">
          <div class="row g-3 align-items-end">

            <div class="col-12 col-md-4">
              <label class="form-label">Search Returns</label>
              <div class="input-group">
                <span class="input-group-text">
                  <i class="bi bi-search"></i>
                </span>
                <input
                  v-model="filters.search"
                  type="text"
                  class="form-control"
                  placeholder="Return no, purchase no, supplier..."
                  @keyup.enter="fetchReturns"
                />
              </div>
            </div>

            <div class="col-6 col-md-2">
              <label class="form-label">From Date</label>
              <input
                v-model="filters.date_from"
                type="date"
                class="form-control"
              />
            </div>

            <div class="col-6 col-md-2">
              <label class="form-label">To Date</label>
              <input
                v-model="filters.date_to"
                type="date"
                class="form-control"
              />
            </div>

            <div class="col-6 col-md-2">
              <label class="form-label">Settlement</label>
              <select v-model="filters.settlement_method" class="form-select">
                <option value="">All Methods</option>
                <option value="cash">Cash Refund</option>
                <option value="adjust_due">Adjust Due</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div class="col-6 col-md-2">
              <label class="form-label">Status</label>
              <select v-model="filters.status" class="form-select">
                <option value="">All Status</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            <div class="col-12 d-flex justify-content-end gap-2">
              <button class="btn btn-light border" @click="resetFilters">
                <i class="bi bi-arrow-counterclockwise me-1"></i>
                Reset
              </button>

              <button
                class="btn btn-primary"
                @click="fetchReturns"
                :disabled="loading"
              >
                <i class="bi bi-funnel me-1"></i>
                Apply Filters
              </button>
            </div>

          </div>
        </div>

        <!-- Table -->
        <div class="table-card">

          <div class="table-header">
            <div>
              <h6 class="fw-bold mb-1">Purchase Return History</h6>
              <p class="text-muted small mb-0">
                {{ pagination.total }} return records found
              </p>
            </div>

            <button
              class="btn btn-sm btn-outline-secondary"
              @click="fetchReturns"
              :disabled="loading"
            >
              <i class="bi bi-arrow-clockwise me-1"></i>
              Refresh
            </button>
          </div>

          <div v-if="errorMessage" class="alert alert-danger m-3">
            {{ errorMessage }}
          </div>

          <div class="table-responsive">
            <table class="table align-middle mb-0">
              <thead>
                <tr>
                  <th>Return Information</th>
                  <th>Original Purchase</th>
                  <th>Supplier</th>
                  <th>Return Date</th>
                  <th>Products</th>
                  <th>Return Amount</th>
                  <th>Settlement</th>
                  <th>Status</th>
                  <th class="text-end">Action</th>
                </tr>
              </thead>

              <tbody>
                <tr v-if="loading">
                  <td colspan="9" class="text-center py-5">
                    <div class="spinner-border spinner-border-sm text-primary"></div>
                    <span class="ms-2 text-muted">Loading returns...</span>
                  </td>
                </tr>

                <tr v-else-if="returns.length === 0">
                  <td colspan="9" class="text-center py-5">
                    <div class="empty-icon mb-2">
                      <i class="bi bi-arrow-return-left"></i>
                    </div>
                    <h6 class="fw-semibold">No Purchase Returns Found</h6>
                    <p class="text-muted small mb-0">
                      Purchase return records will appear here.
                    </p>
                  </td>
                </tr>

                <tr v-for="item in returns" :key="item.id">
                  <td>
                    <div class="fw-semibold text-primary">
                      {{ item.return_no || `RET-${item.id}` }}
                    </div>
                    <small class="text-muted">
                      ID: #{{ item.id }}
                    </small>
                  </td>

                  <td>
                    <span class="fw-semibold">
                      {{ item.purchase?.purchase_no || item.purchase_no || '—' }}
                    </span>
                  </td>

                  <td>
                    <div class="fw-semibold">
                      {{ item.supplier?.name || item.supplier_name || '—' }}
                    </div>
                    <small class="text-muted">
                      {{ item.supplier?.phone || '' }}
                    </small>
                  </td>

                  <td>{{ formatDate(item.return_date) }}</td>

                  <td>
                    <span class="product-count">
                      {{ item.items_count ?? item.items?.length ?? 0 }} Items
                    </span>
                  </td>

                  <td>
                    <strong>৳{{ money(item.grand_total) }}</strong>
                  </td>

                  <td>
                    <span
                      class="settlement-badge"
                      :class="settlementClass(item.settlement_method)"
                    >
                      {{ settlementLabel(item.settlement_method) }}
                    </span>
                  </td>

                  <td>
                    <span
                      class="status-badge"
                      :class="item.status === 'completed' ? 'status-success' : 'status-danger'"
                    >
                      {{ item.status || '—' }}
                    </span>
                  </td>

                  <td class="text-end">
                    <button
                      class="btn btn-sm btn-outline-primary"
                      @click="viewDetails(item)"
                      :disabled="detailsLoading && selectedReturn?.id === item.id"
                    >
                      <i class="bi bi-eye me-1"></i>
                      View
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Pagination -->
          <div
            v-if="!loading && pagination.last_page > 1"
            class="pagination-area"
          >
            <div class="text-muted small">
              Showing {{ pagination.from || 0 }} to
              {{ pagination.to || 0 }} of {{ pagination.total }} records
            </div>

            <div class="d-flex align-items-center gap-2">
              <button
                class="btn btn-sm btn-outline-secondary"
                :disabled="pagination.current_page <= 1"
                @click="changePage(pagination.current_page - 1)"
              >
                <i class="bi bi-chevron-left"></i>
              </button>

              <span class="small fw-semibold">
                {{ pagination.current_page }} / {{ pagination.last_page }}
              </span>

              <button
                class="btn btn-sm btn-outline-secondary"
                :disabled="pagination.current_page >= pagination.last_page"
                @click="changePage(pagination.current_page + 1)"
              >
                <i class="bi bi-chevron-right"></i>
              </button>
            </div>
          </div>

        </div>
      </div>
    </main>

    <!-- Details Modal -->
    <div
      v-if="showDetails"
      class="modal-backdrop-custom"
      @click.self="closeDetails"
    >
      <div class="details-modal">

        <div class="details-header">
          <div>
            <h5 class="fw-bold mb-1">Purchase Return Details</h5>
            <p class="text-muted small mb-0">
              {{ selectedReturn?.return_no || 'Return Information' }}
            </p>
          </div>

          <button class="btn-close" @click="closeDetails"></button>
        </div>

        <div v-if="detailsLoading" class="text-center py-5">
          <div class="spinner-border text-primary"></div>
          <p class="text-muted mt-2 mb-0">Loading return details...</p>
        </div>

        <div v-else-if="selectedReturn" class="details-body">

          <!-- Return Information -->
          <div class="detail-info-grid">
            <div class="detail-info-item">
              <small>Return Number</small>
              <strong>{{ selectedReturn.return_no || '—' }}</strong>
            </div>

            <div class="detail-info-item">
              <small>Return Date</small>
              <strong>{{ formatDate(selectedReturn.return_date) }}</strong>
            </div>

            <div class="detail-info-item">
              <small>Original Purchase</small>
              <strong>
                {{ selectedReturn.purchase?.purchase_no || selectedReturn.purchase_no || '—' }}
              </strong>
            </div>

            <div class="detail-info-item">
              <small>Supplier</small>
              <strong>
                {{ selectedReturn.supplier?.name || selectedReturn.supplier_name || '—' }}
              </strong>
            </div>

            <div class="detail-info-item">
              <small>Settlement Method</small>
              <strong>
                {{ settlementLabel(selectedReturn.settlement_method) }}
              </strong>
            </div>

            <div class="detail-info-item">
              <small>Status</small>
              <strong class="text-success text-capitalize">
                {{ selectedReturn.status || '—' }}
              </strong>
            </div>
          </div>

          <!-- Returned Products -->
          <div class="d-flex align-items-center justify-content-between mt-4 mb-3">
            <h6 class="fw-bold mb-0">Returned Products</h6>
            <span class="product-count">
              {{ detailItems.length }} Products
            </span>
          </div>

          <div class="table-responsive detail-table">
            <table class="table table-sm align-middle mb-0">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Variant</th>
                  <th>Quantity</th>
                  <th>Unit Price</th>
                  <th class="text-end">Total</th>
                </tr>
              </thead>

              <tbody>
                <tr v-if="detailItems.length === 0">
                  <td colspan="5" class="text-center text-muted py-4">
                    No product details available.
                  </td>
                </tr>

                <tr
                  v-for="(product, index) in detailItems"
                  :key="product.id || index"
                >
                  <td>
                    <div class="fw-semibold">
                      {{ product.product?.name || product.product_name || 'Product' }}
                    </div>
                    <small class="text-muted">
                      {{ product.product?.sku || product.product_sku || '' }}
                    </small>
                  </td>

                  <td>
                    <span v-if="product.variant">
                      {{ variantText(product.variant) }}
                    </span>
                    <span v-else-if="product.product_variant">
                      {{ variantText(product.product_variant) }}
                    </span>
                    <span v-else class="text-muted">—</span>
                  </td>

                  <td>
                    <strong>{{ quantity(product.quantity) }}</strong>
                  </td>

                  <td>৳{{ money(product.purchase_price) }}</td>

                  <td class="text-end fw-semibold">
                    ৳{{ money(product.total) }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Total -->
          <div class="return-total-box">
            <div class="d-flex justify-content-between mb-2">
              <span>Subtotal</span>
              <strong>৳{{ money(selectedReturn.subtotal) }}</strong>
            </div>

            <div class="d-flex justify-content-between mb-2">
              <span>Discount</span>
              <strong>৳{{ money(selectedReturn.discount) }}</strong>
            </div>

            <div class="d-flex justify-content-between total-line">
              <span>Grand Total</span>
              <h5 class="fw-bold text-primary mb-0">
                ৳{{ money(selectedReturn.grand_total) }}
              </h5>
            </div>
          </div>

          <div v-if="selectedReturn.reason" class="mt-3">
            <small class="text-muted">Return Reason</small>
            <p class="mb-0">{{ selectedReturn.reason }}</p>
          </div>

          <div v-if="selectedReturn.notes" class="mt-3">
            <small class="text-muted">Notes</small>
            <p class="mb-0">{{ selectedReturn.notes }}</p>
          </div>

        </div>

        <div class="details-footer">
          <button class="btn btn-light border" @click="closeDetails">
            Close
          </button>
        </div>

      </div>
    </div>
    
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import SidebarMenuView from './SidebarMenuView.vue'
import api from '../services/api'

const router = useRouter()

const loading = ref(false)
const detailsLoading = ref(false)
const showDetails = ref(false)
const errorMessage = ref('')

const returns = ref([])
const selectedReturn = ref(null)

const summary = reactive({
  total_returns: 0,
  total_products: 0,
  total_amount: 0,
  this_month_returns: 0,
})

const filters = reactive({
  search: '',
  date_from: '',
  date_to: '',
  settlement_method: '',
  status: '',
})

const pagination = reactive({
  current_page: 1,
  last_page: 1,
  per_page: 10,
  total: 0,
  from: 0,
  to: 0,
})

const detailItems = computed(() => {
  return selectedReturn.value?.items || []
})

// Money format
const money = value => {
  return Number(value || 0).toLocaleString('en-BD', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

// Quantity format
const quantity = value => {
  return Number(value || 0).toLocaleString('en-BD', {
    maximumFractionDigits: 3,
  })
}

// Date format
const formatDate = value => {
  if (!value) return '—'

  const date = new Date(`${String(value).substring(0, 10)}T00:00:00`)

  if (Number.isNaN(date.getTime())) return value

  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

// Settlement label
const settlementLabel = method => {
  const labels = {
    cash: 'Cash Refund',
    adjust_due: 'Adjust Due',
    other: 'Other',
  }

  return labels[method] || method || '—'
}

// Settlement CSS class
const settlementClass = method => {
  return {
    cash: 'settlement-cash',
    adjust_due: 'settlement-adjust',
    other: 'settlement-other',
  }[method] || 'settlement-other'
}

// Variant information
const variantText = variant => {
  if (!variant) return '—'

  const parts = []

  if (variant.size) {
    parts.push(`Size: ${variant.size}`)
  }

  if (variant.color) {
    parts.push(`Color: ${variant.color}`)
  }

  return parts.length ? parts.join(' / ') : '—'
}

// Extract API list response
const extractList = response => {
  const data = response?.data

  return {
    items: Array.isArray(data?.data) ? data.data : [],
    meta: data?.meta || {},
    summary: data?.summary || {},
  }
}

// Fetch Purchase Returns
const fetchReturns = async () => {
  loading.value = true
  errorMessage.value = ''

  try {
    const params = {
      search: filters.search || undefined,
      date_from: filters.date_from || undefined,
      date_to: filters.date_to || undefined,
      settlement_method: filters.settlement_method || undefined,
      status: filters.status || undefined,
      page: pagination.current_page,
      per_page: pagination.per_page,
    }

    const response = await api.get('/purchase-returns', { params })

    const result = extractList(response)

    // Return records
    returns.value = result.items

    // Pagination
    pagination.current_page = Number(
      result.meta.current_page || 1
    )

    pagination.last_page = Number(
      result.meta.last_page || 1
    )

    pagination.per_page = Number(
      result.meta.per_page || 10
    )

    pagination.total = Number(
      result.meta.total || 0
    )

    pagination.from = Number(
      result.meta.from || 0
    )

    pagination.to = Number(
      result.meta.to || 0
    )

    // Backend Summary
    summary.total_returns = Number(
      result.summary.total_returns || 0
    )

    summary.total_products = Number(
      result.summary.total_products_returned || 0
    )

    summary.total_amount = Number(
      result.summary.total_return_amount || 0
    )

    summary.this_month_returns = Number(
      result.summary.this_month_returns || 0
    )

    console.log('Purchase Return Summary:', result.summary)

  } catch (error) {
    console.error('Purchase returns loading error:', error)

    errorMessage.value =
      error.response?.data?.message ||
      'Unable to load purchase returns. Please try again.'

  } finally {
    loading.value = false
  }
}

// Search
const searchReturns = () => {
  pagination.current_page = 1
  fetchReturns()
}

// Reset filters
const resetFilters = () => {
  filters.search = ''
  filters.date_from = ''
  filters.date_to = ''
  filters.settlement_method = ''
  filters.status = ''

  pagination.current_page = 1

  fetchReturns()
}

// Pagination
const changePage = page => {
  if (
    page < 1 ||
    page > pagination.last_page ||
    loading.value
  ) {
    return
  }

  pagination.current_page = page
  fetchReturns()
}

// View Return Details
const viewDetails = async item => {
  showDetails.value = true
  detailsLoading.value = true
  selectedReturn.value = item

  try {
    const response = await api.get(
      `/purchase-returns/${item.id}`
    )

    const data = response.data?.data ?? response.data

    selectedReturn.value = data?.purchase_return || data

  } catch (error) {
    console.error('Return details loading error:', error)

    selectedReturn.value = item

    errorMessage.value =
      error.response?.data?.message ||
      'Unable to load complete return details.'

  } finally {
    detailsLoading.value = false
  }
}

// Close details modal
const closeDetails = () => {
  showDetails.value = false
  selectedReturn.value = null
}

// Navigate to New Purchase Return
const goToNewReturn = () => {
  router.push('/purchase-returns/create')
}

// Initial Load
onMounted(() => {
  fetchReturns()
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

.return-list-layout {
  min-height: 100vh;
  background: #f5f7fb;
}

.return-list-main {
  min-height: 100vh;
  width: calc(100% - 260px);
}

.summary-card {
  background: #fff;
  border: 1px solid #edf0f5;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 15px;
  height: 100%;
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

.summary-icon.purple {
  color: #7655d9;
  background: #f0ebff;
}

.summary-icon.blue {
  color: #2878d0;
  background: #e9f3ff;
}

.summary-icon.green {
  color: #169b67;
  background: #e7f8f0;
}

.summary-icon.orange {
  color: #dc8b24;
  background: #fff4e4;
}

.summary-card p {
  font-size: 12px;
  color: #7a8494;
  margin: 0 0 5px;
}

.summary-card h4 {
  font-size: 22px;
  font-weight: 700;
  margin: 0;
  color: #202b3c;
}

.filter-card,
.table-card {
  background: #fff;
  border: 1px solid #edf0f5;
  border-radius: 12px;
}

.filter-card {
  padding: 20px;
}

.form-label {
  font-size: 12px;
  font-weight: 600;
  color: #596579;
  margin-bottom: 7px;
}

.form-control,
.form-select,
.input-group-text {
  min-height: 40px;
  font-size: 13px;
  border-color: #e4e8ef;
}

.table-header {
  padding: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  border-bottom: 1px solid #edf0f5;
}

.table {
  font-size: 13px;
}

.table thead th {
  background: #f9fafc;
  color: #6c7789;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  white-space: nowrap;
  padding: 14px 15px;
  border-bottom: 1px solid #edf0f5;
}

.table tbody td {
  padding: 15px;
  border-color: #f0f2f6;
  color: #344054;
}

.product-count {
  display: inline-block;
  padding: 5px 10px;
  border-radius: 6px;
  background: #edf4ff;
  color: #2865b5;
  font-size: 11px;
  font-weight: 700;
  white-space: nowrap;
}

.settlement-badge,
.status-badge {
  display: inline-block;
  padding: 5px 9px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
}

.settlement-cash {
  background: #e8f8ef;
  color: #16804c;
}

.settlement-adjust {
  background: #eaf2ff;
  color: #2865b5;
}

.settlement-other {
  background: #f1edff;
  color: #7655c8;
}

.status-success {
  background: #e8f8ef;
  color: #16804c;
}

.status-danger {
  background: #fff0f0;
  color: #d04444;
}

.empty-icon {
  font-size: 35px;
  color: #aab4c3;
}

.pagination-area {
  padding: 16px 20px;
  border-top: 1px solid #edf0f5;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
}

/* Details Modal */
.modal-backdrop-custom {
  position: fixed;
  inset: 0;
  z-index: 1055;
  background: rgba(15, 23, 42, 0.55);
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
  overflow-y: auto;
}

.details-modal {
  background: #fff;
  width: 100%;
  max-width: 950px;
  max-height: 92vh;
  overflow-y: auto;
  border-radius: 14px;
  box-shadow: 0 15px 50px rgba(0, 0, 0, 0.18);
}

.details-header {
  padding: 20px 24px;
  border-bottom: 1px solid #edf0f5;
  display: flex;
  justify-content: space-between;
  align-items: center;
  position: sticky;
  top: 0;
  background: #fff;
  z-index: 2;
}

.details-body {
  padding: 24px;
}

.detail-info-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14px;
}

.detail-info-item {
  background: #f8f9fc;
  border: 1px solid #edf0f5;
  padding: 13px;
  border-radius: 9px;
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
}

.detail-info-item small {
  color: #818b9b;
  font-size: 11px;
}

.detail-info-item strong {
  font-size: 13px;
  overflow-wrap: anywhere;
}

.detail-table {
  border: 1px solid #edf0f5;
  border-radius: 9px;
}

.return-total-box {
  margin-top: 20px;
  margin-left: auto;
  max-width: 350px;
  background: #f8f9fc;
  border: 1px solid #edf0f5;
  border-radius: 10px;
  padding: 18px;
  font-size: 13px;
}

.total-line {
  border-top: 1px solid #e1e6ee;
  padding-top: 14px;
  margin-top: 12px;
}

.details-footer {
  padding: 15px 24px;
  border-top: 1px solid #edf0f5;
  display: flex;
  justify-content: flex-end;
  position: sticky;
  bottom: 0;
  background: #fff;
}

@media (max-width: 991px) {
  .return-list-main {
    margin-left: 0;
    width: 100%;
  }
}

@media (max-width: 767px) {
  .detail-info-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .details-body {
    padding: 16px;
  }

  .pagination-area {
    flex-direction: column;
    align-items: flex-start;
  }
}

@media (max-width: 420px) {
  .detail-info-grid {
    grid-template-columns: 1fr;
  }
}
</style>