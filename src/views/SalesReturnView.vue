<template>
  <div class="product-layout">
    <SidebarMenuView />

    <main class="product-main">
      <div class="container-fluid py-4 px-3 px-lg-4">

        <!-- Header -->
        <div class="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
          <div>
            <h4 class="fw-bold mb-1">Sales Returns</h4>
            <p class="text-muted mb-0">
              Manage returned products and customer refunds.
            </p>
          </div>

          <button class="btn btn-primary px-4" @click="goToNewReturn">
            <i class="bi bi-plus-lg me-2"></i>
            New Return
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
                <h4>{{ summary.total_returns || 0 }}</h4>
              </div>
            </div>
          </div>

          <div class="col-12 col-sm-6 col-xl-3">
            <div class="summary-card">
              <div class="summary-icon blue">
                <i class="bi bi-cash-stack"></i>
              </div>
              <div>
                <p>Total Return Amount</p>
                <h4>{{ money(summary.total_return_amount) }}</h4>
              </div>
            </div>
          </div>

          <div class="col-12 col-sm-6 col-xl-3">
            <div class="summary-card">
              <div class="summary-icon orange">
                <i class="bi bi-arrow-left-right"></i>
              </div>
              <div>
                <p>Due Adjusted</p>
                <h4>{{ money(summary.total_due_adjusted) }}</h4>
              </div>
            </div>
          </div>

          <div class="col-12 col-sm-6 col-xl-3">
            <div class="summary-card">
              <div class="summary-icon green">
                <i class="bi bi-wallet2"></i>
              </div>
              <div>
                <p>Refund Paid</p>
                <h4>{{ money(summary.total_refund_paid) }}</h4>
              </div>
            </div>
          </div>

        </div>

        <!-- Filters -->
        <div class="card border-0 shadow-sm mb-4">
          <div class="card-body">
            <div class="row g-3 align-items-end">

              <div class="col-12 col-md-5">
                <label class="form-label fw-semibold">Search Returns</label>
                <div class="input-group">
                  <span class="input-group-text bg-white">
                    <i class="bi bi-search"></i>
                  </span>
                  <input
                    type="text"
                    class="form-control"
                    v-model="filters.search"
                    placeholder="Return No, Invoice No, Customer..."
                    @keyup.enter="fetchReturns(1)"
                  />
                </div>
              </div>

              <div class="col-6 col-md-3">
                <label class="form-label fw-semibold">Status</label>
                <select class="form-select" v-model="filters.status">
                  <option value="">All Status</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              <div class="col-6 col-md-2">
                <label class="form-label fw-semibold">Refund Method</label>
                <select class="form-select" v-model="filters.refund_method">
                  <option value="">All Methods</option>
                  <option value="cash">Cash</option>
                  <option value="bkash">bKash</option>
                  <option value="nagad">Nagad</option>
                  <option value="store_credit">Store Credit</option>
                </select>
              </div>

              <div class="col-12 col-md-2 d-flex gap-2">
                <button
                  class="btn btn-primary flex-grow-1"
                  @click="fetchReturns(1)"
                  :disabled="loading"
                >
                  <i class="bi bi-search me-1"></i>
                  Search
                </button>

                <button
                  class="btn btn-light border"
                  @click="resetFilters"
                  title="Reset Filters"
                >
                  <i class="bi bi-arrow-counterclockwise"></i>
                </button>
              </div>

            </div>
          </div>
        </div>

        <!-- Return Table -->
        <div class="card border-0 shadow-sm">

          <div class="card-header bg-white border-0 py-3">
            <div class="d-flex justify-content-between align-items-center">
              <h6 class="fw-bold mb-0">Return History</h6>
              <span class="text-muted small">
                {{ pagination.total || 0 }} records found
              </span>
            </div>
          </div>

          <div class="table-responsive">

            <table class="table table-hover align-middle mb-0">

              <thead class="table-light">
                <tr>
                  <th class="ps-3">Return No.</th>
                  <th>Invoice No.</th>
                  <th>Customer</th>
                  <th>Return Date</th>
                  <th class="text-end">Return Amount</th>
                  <th class="text-end">Due Adjusted</th>
                  <th class="text-end">Refund Paid</th>
                  <th>Method</th>
                  <th>Status</th>
                  <th class="text-center">Action</th>
                </tr>
              </thead>

              <tbody>

                <tr v-if="loading">
                  <td colspan="10" class="text-center py-5">
                    <div class="spinner-border spinner-border-sm text-primary"></div>
                    <span class="ms-2 text-muted">Loading returns...</span>
                  </td>
                </tr>

                <tr v-else-if="returns.length === 0">
                  <td colspan="10" class="text-center py-5">
                    <i class="bi bi-inbox fs-1 text-muted"></i>
                    <p class="text-muted mb-0 mt-2">No sales returns found.</p>
                  </td>
                </tr>

                <tr v-for="item in returns" :key="item.id">

                  <td class="ps-3">
                    <span class="fw-semibold text-primary">
                      {{ item.return_no }}
                    </span>
                  </td>

                  <td>
                    {{ item.sale?.invoice_no || 'N/A' }}
                  </td>

                  <td>
                    <div class="fw-semibold">
                      {{ item.customer?.name || 'Walk-in Customer' }}
                    </div>
                    <small class="text-muted">
                      {{ item.customer?.phone || '' }}
                    </small>
                  </td>

                  <td>
                    {{ formatDate(item.return_date) }}
                  </td>

                  <td class="text-end fw-semibold">
                    {{ money(item.total_refund) }}
                  </td>

                  <td class="text-end">
                    <span
                      class="text-warning fw-semibold"
                      v-if="Number(item.due_adjusted) > 0"
                    >
                      {{ money(item.due_adjusted) }}
                    </span>
                    <span v-else class="text-muted">৳0.00</span>
                  </td>

                  <td class="text-end">
                    <span class="text-success fw-semibold">
                      {{ money(item.refund_paid) }}
                    </span>
                  </td>

                  <td>
                    <span class="method-badge">
                      {{ methodLabel(item.refund_method) }}
                    </span>
                  </td>

                  <td>
                    <span
                      class="status-badge"
                      :class="item.status === 'completed' ? 'completed' : 'cancelled'"
                    >
                      {{ item.status }}
                    </span>
                  </td>

                  <td class="text-center">
                    <button
                      class="btn btn-sm btn-light border"
                      title="View Details"
                      @click="viewReturn(item.id)"
                    >
                      <i class="bi bi-eye"></i>
                    </button>
                  </td>

                </tr>

              </tbody>
            </table>
          </div>

          <!-- Pagination -->
          <div
            v-if="pagination.last_page > 1"
            class="card-footer bg-white border-0 py-3"
          >
            <div class="d-flex flex-wrap justify-content-between align-items-center gap-3">

              <small class="text-muted">
                Showing {{ pagination.from || 0 }} to
                {{ pagination.to || 0 }} of
                {{ pagination.total || 0 }} entries
              </small>

              <div class="d-flex gap-1">

                <button
                  class="btn btn-sm btn-light border"
                  :disabled="pagination.current_page <= 1"
                  @click="fetchReturns(pagination.current_page - 1)"
                >
                  <i class="bi bi-chevron-left"></i>
                </button>

                <button
                  v-for="page in pagination.last_page"
                  :key="page"
                  class="btn btn-sm"
                  :class="pagination.current_page === page
                    ? 'btn-primary'
                    : 'btn-light border'"
                  @click="fetchReturns(page)"
                >
                  {{ page }}
                </button>

                <button
                  class="btn btn-sm btn-light border"
                  :disabled="pagination.current_page >= pagination.last_page"
                  @click="fetchReturns(pagination.current_page + 1)"
                >
                  <i class="bi bi-chevron-right"></i>
                </button>

              </div>
            </div>
          </div>

        </div>

        <!-- Error Message -->
        <div v-if="error" class="alert alert-danger mt-3 mb-0">
          <i class="bi bi-exclamation-circle me-2"></i>
          {{ error }}
        </div>

      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import api from '@/services/api'
import SidebarMenuView from './SidebarMenuView.vue'

const router = useRouter()

const returns = ref([])
const loading = ref(false)
const error = ref('')

const summary = ref({
  total_returns: 0,
  total_return_amount: 0,
  total_due_adjusted: 0,
  total_refund_paid: 0
})

const filters = ref({
  search: '',
  status: '',
  refund_method: ''
})

const pagination = ref({
  current_page: 1,
  last_page: 1,
  from: 0,
  to: 0,
  total: 0
})

const money = (value) => {
  return '৳' + Number(value || 0).toLocaleString('en-BD', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })
}

const formatDate = (date) => {
  if (!date) return 'N/A'

  return new Date(date).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })
}

const methodLabel = (method) => {
  const methods = {
    cash: 'Cash',
    bkash: 'bKash',
    nagad: 'Nagad',
    store_credit: 'Store Credit'
  }

  return methods[method] || method || 'N/A'
}

const fetchReturns = async (page = 1) => {
  loading.value = true
  error.value = ''

  try {
    const response = await api.get('/sales-returns', {
      params: {
        page,
        search: filters.value.search || undefined,
        status: filters.value.status || undefined,
        refund_method: filters.value.refund_method || undefined
      }
    })

    const data = response.data

    returns.value = data.returns?.data || []

    summary.value = {
      total_returns: data.summary?.total_returns || 0,
      total_return_amount: data.summary?.total_return_amount || 0,
      total_due_adjusted: data.summary?.total_due_adjusted || 0,
      total_refund_paid: data.summary?.total_refund_paid || 0
    }

    pagination.value = {
      current_page: data.returns?.current_page || 1,
      last_page: data.returns?.last_page || 1,
      from: data.returns?.from || 0,
      to: data.returns?.to || 0,
      total: data.returns?.total || 0
    }

  } catch (err) {
    console.error('Sales Return Error:', err)

    error.value = err.response?.data?.message ||
      'Failed to load sales returns.'

  } finally {
    loading.value = false
  }
}

const resetFilters = () => {
  filters.value = {
    search: '',
    status: '',
    refund_method: ''
  }

  fetchReturns(1)
}

const goToNewReturn = () => {
  router.push('/sales-returns/create')
}

const viewReturn = (id) => {
  router.push(`/sales-returns/${id}`)
}

onMounted(() => {
  fetchReturns()
})
</script>

<style scoped>
.product-layout {
  display: flex;
  min-height: 100vh;
  background: #f6f8fb;
}

.product-main {
  flex: 1;
  min-width: 0;
}

.summary-card {
  background: #fff;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 15px;
  height: 100%;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.04);
}

.summary-icon {
  width: 48px;
  height: 48px;
  min-width: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 21px;
}

.summary-icon.purple {
  background: #f0eaff;
  color: #7952d6;
}

.summary-icon.blue {
  background: #e7f1ff;
  color: #2878d0;
}

.summary-icon.orange {
  background: #fff1df;
  color: #e58b22;
}

.summary-icon.green {
  background: #e3f8ed;
  color: #169b5b;
}

.summary-card p {
  color: #7b8493;
  font-size: 13px;
  margin-bottom: 5px;
}

.summary-card h4 {
  font-size: 21px;
  font-weight: 700;
  margin: 0;
  color: #263247;
}

.table {
  font-size: 13px;
}

.table th {
  white-space: nowrap;
  font-weight: 600;
  color: #536174;
  font-size: 12px;
  padding: 14px 12px;
}

.table td {
  padding: 14px 12px;
  white-space: nowrap;
}

.method-badge {
  display: inline-block;
  background: #f1f4f8;
  color: #536174;
  padding: 5px 9px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 600;
}

.status-badge {
  display: inline-block;
  padding: 5px 10px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 600;
  text-transform: capitalize;
}

.status-badge.completed {
  color: #16834d;
  background: #e4f7ed;
}

.status-badge.cancelled {
  color: #d13b3b;
  background: #fdeaea;
}

@media (max-width: 991px) {
  .product-main {
    margin-left: 0;
  }
}
</style>