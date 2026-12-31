<template>
  <div class="app-layout">
    <SidebarMenuView />

    <div class="purchase-report">
      <!-- Page Header -->
      <div class="page-header">
        <div>
          <h4 class="page-title">
            <i class="bi bi-cart-check me-2"></i>Purchase Report
          </h4>
          <p class="page-subtitle">
            Monitor purchases, supplier payments and outstanding dues.
          </p>
        </div>

        <button class="btn btn-export" @click="exportCSV">
          <i class="bi bi-download me-2"></i>Export CSV
        </button>
      </div>

      <!-- Filters -->
      <div class="report-card filter-card">
        <div class="row g-3 align-items-end">
          <div class="col-12 col-sm-6 col-lg-3">
            <label class="form-label">Period</label>
            <select v-model="period" class="form-select" @change="applyPeriod">
              <option value="all">All Time</option>
              <option value="today">Today</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
              <option value="year">This Year</option>
              <option value="custom">Custom Range</option>
            </select>
          </div>

          <div class="col-6 col-lg-2">
            <label class="form-label">From Date</label>
            <input
              v-model="fromDate"
              type="date"
              class="form-control"
              :disabled="period !== 'custom'"
            />
          </div>

          <div class="col-6 col-lg-2">
            <label class="form-label">To Date</label>
            <input
              v-model="toDate"
              type="date"
              class="form-control"
              :disabled="period !== 'custom'"
            />
          </div>

          <div class="col-12 col-sm-6 col-lg-2">
            <label class="form-label">Payment Status</label>
            <select v-model="paymentFilter" class="form-select">
              <option value="all">All Status</option>
              <option value="paid">Paid</option>
              <option value="partial">Partial Paid</option>
              <option value="due">Due</option>
            </select>
          </div>

          <div class="col-12 col-sm-6 col-lg-3">
            <label class="form-label">Search</label>
            <div class="search-box">
              <i class="bi bi-search"></i>
              <input
                v-model="search"
                type="text"
                class="form-control"
                placeholder="Invoice, supplier..."
              />
            </div>
          </div>
        </div>
      </div>

      <!-- Summary Cards -->
      <div class="row g-3 summary-row">
        <div class="col-12 col-sm-6 col-xl-3">
          <div class="summary-card">
            <div class="summary-top">
              <div>
                <p class="summary-label">Total Purchases</p>
                <h3>{{ money(summary.total) }}</h3>
              </div>
              <div class="summary-icon icon-blue">
                <i class="bi bi-cart3"></i>
              </div>
            </div>
            <div class="summary-footer">
              <span class="text-muted">Purchase value</span>
              <span class="summary-badge blue-badge">
                {{ totalCount }} invoices
              </span>
            </div>
          </div>
        </div>

        <div class="col-12 col-sm-6 col-xl-3">
          <div class="summary-card">
            <div class="summary-top">
              <div>
                <p class="summary-label">Amount Paid</p>
                <h3>{{ money(summary.paid) }}</h3>
              </div>
              <div class="summary-icon icon-green">
                <i class="bi bi-cash-stack"></i>
              </div>
            </div>
            <div class="summary-footer">
              <span class="text-muted">Paid to suppliers</span>
              <span class="summary-badge green-badge">Paid</span>
            </div>
          </div>
        </div>

        <div class="col-12 col-sm-6 col-xl-3">
          <div class="summary-card">
            <div class="summary-top">
              <div>
                <p class="summary-label">Outstanding Due</p>
                <h3>{{ money(summary.due) }}</h3>
              </div>
              <div class="summary-icon icon-orange">
                <i class="bi bi-wallet2"></i>
              </div>
            </div>
            <div class="summary-footer">
              <span class="text-muted">Supplier balance</span>
              <span class="summary-badge orange-badge">Due</span>
            </div>
          </div>
        </div>

        <div class="col-12 col-sm-6 col-xl-3">
          <div class="summary-card">
            <div class="summary-top">
              <div>
                <p class="summary-label">Total Suppliers</p>
                <h3>{{ supplierCount }}</h3>
              </div>
              <div class="summary-icon icon-purple">
                <i class="bi bi-truck"></i>
              </div>
            </div>
            <div class="summary-footer">
              <span class="text-muted">In filtered purchases</span>
              <span class="summary-badge purple-badge">Suppliers</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Charts -->
      <div class="row g-3 chart-row">
        <div class="col-12 col-xl-8">
          <div class="report-card chart-card">
            <div class="card-heading">
              <div>
                <h5>Purchase Overview</h5>
                <p>Purchase amount and supplier payments</p>
              </div>
              <span class="chart-tag">
                <span class="legend-dot blue-dot"></span> Purchases
                <span class="legend-dot green-dot ms-2"></span> Paid
              </span>
            </div>

            <div class="chart-container">
              <svg
                viewBox="0 0 700 250"
                preserveAspectRatio="xMidYMid meet"
                class="purchase-chart"
              >
                <g v-for="(line, index) in chartGrid" :key="index">
                  <line
                    x1="55"
                    :y1="line.y"
                    x2="680"
                    :y2="line.y"
                    stroke="#edf0f5"
                    stroke-dasharray="4 4"
                  />
                  <text
                    x="43"
                    :y="line.y + 4"
                    text-anchor="end"
                    font-size="10"
                    fill="#8a94a6"
                  >
                    {{ line.label }}
                  </text>
                </g>

                <g v-for="(item, index) in chartData" :key="item.label">
                  <rect
                    :x="barX(index)"
                    :y="barY(item.total)"
                    width="17"
                    :height="barHeight(item.total)"
                    rx="3"
                    fill="#4f7df3"
                  />
                  <rect
                    :x="barX(index) + 20"
                    :y="barY(item.paid)"
                    width="17"
                    :height="barHeight(item.paid)"
                    rx="3"
                    fill="#22b573"
                  />
                  <text
                    :x="barX(index) + 18"
                    y="235"
                    text-anchor="middle"
                    font-size="10"
                    fill="#737d90"
                  >
                    {{ item.label }}
                  </text>
                </g>
              </svg>
            </div>

            <div class="chart-note">
              <i class="bi bi-info-circle me-1"></i>
              Purchase and payment data from your purchase records.
            </div>
          </div>
        </div>

        <div class="col-12 col-xl-4">
          <div class="report-card payment-card">
            <div class="card-heading">
              <div>
                <h5>Payment Breakdown</h5>
                <p>Paid versus outstanding</p>
              </div>
              <i class="bi bi-pie-chart chart-heading-icon"></i>
            </div>

            <div class="donut-wrapper">
              <svg viewBox="0 0 220 220" class="donut-chart">
                <circle
                  cx="110"
                  cy="110"
                  r="75"
                  fill="none"
                  stroke="#eef1f6"
                  stroke-width="24"
                />
                <circle
                  cx="110"
                  cy="110"
                  r="75"
                  fill="none"
                  stroke="#22b573"
                  stroke-width="24"
                  stroke-linecap="round"
                  :stroke-dasharray="`${paidDash} ${circumference}`"
                  transform="rotate(-90 110 110)"
                />
                <circle
                  cx="110"
                  cy="110"
                  r="75"
                  fill="none"
                  stroke="#f5a623"
                  stroke-width="24"
                  stroke-linecap="round"
                  :stroke-dasharray="`${dueDash} ${circumference}`"
                  :stroke-dashoffset="-paidDash"
                  transform="rotate(-90 110 110)"
                />
                <text x="110" y="104" text-anchor="middle" class="donut-title">
                  {{ paymentPercentage }}%
                </text>
                <text x="110" y="125" text-anchor="middle" class="donut-subtitle">
                  Paid
                </text>
              </svg>
            </div>

            <div class="breakdown-row">
              <span><span class="legend-dot green-dot"></span> Paid Amount</span>
              <strong>{{ money(summary.paid) }}</strong>
            </div>
            <div class="breakdown-row">
              <span><span class="legend-dot orange-dot"></span> Due Amount</span>
              <strong>{{ money(summary.due) }}</strong>
            </div>
            <div class="breakdown-total">
              <span>Total Purchase</span>
              <strong>{{ money(summary.total) }}</strong>
            </div>
          </div>
        </div>
      </div>

      <!-- Purchase Table -->
      <div class="report-card table-card">
        <div class="table-header">
          <div>
            <h5>Purchase Transactions</h5>
            <p>Review purchase invoices and supplier payment details.</p>
          </div>
          <span class="record-count">
            {{ totalCount }} Records
          </span>
        </div>

        <div class="table-responsive">
          <table class="table purchase-table align-middle">
            <thead>
              <tr>
                <th>Invoice</th>
                <th>Date</th>
                <th>Supplier</th>
                <th class="text-end">Total</th>
                <th class="text-end">Paid</th>
                <th class="text-end">Due</th>
                <th>Status</th>
                <th class="text-center">Action</th>
              </tr>
            </thead>

            <tbody>
              <tr v-if="loading">
                <td colspan="8" class="empty-state">
                  <div class="spinner-border spinner-border-sm text-primary me-2"></div>
                  Loading purchase records...
                </td>
              </tr>

              <tr v-else-if="errorMessage">
                <td colspan="8" class="empty-state text-danger">
                  <i class="bi bi-exclamation-circle"></i>
                  <h6>Unable to load purchases</h6>
                  <p>{{ errorMessage }}</p>
                  <button class="btn btn-sm btn-light mt-2" @click="fetchPurchases">
                    Try Again
                  </button>
                </td>
              </tr>

              <template v-else>
                <tr
                  v-for="purchase in filteredPurchases"
                  :key="purchase.id"
                >
                  <td>
                    <span class="invoice-number">{{ purchase.invoice }}</span>
                  </td>
                  <td class="date-cell">{{ formatDate(purchase.date) }}</td>
                  <td>
                    <div class="supplier-cell">
                      <div class="supplier-avatar">
                        {{ initials(purchase.supplier) }}
                      </div>
                      <div>
                        <div class="supplier-name">{{ purchase.supplier }}</div>
                        <div class="supplier-subtitle">{{ purchase.phone }}</div>
                      </div>
                    </div>
                  </td>
                  <td class="text-end amount-cell">{{ money(purchase.total) }}</td>
                  <td class="text-end paid-cell">{{ money(purchase.paid) }}</td>
                  <td class="text-end due-cell">{{ money(purchase.due) }}</td>
                  <td>
                    <span class="status-badge" :class="statusClass(purchase)">
                      {{ statusLabel(purchase) }}
                    </span>
                  </td>
                  <td class="text-center">
                    <button
                      class="action-btn"
                      title="View purchase"
                      @click="viewPurchase(purchase)"
                    >
                      <i class="bi bi-eye"></i>
                    </button>
                  </td>
                </tr>

                <tr v-if="filteredPurchases.length === 0">
                  <td colspan="8" class="empty-state">
                    <i class="bi bi-inbox"></i>
                    <h6>No purchase records found</h6>
                    <p>Try changing the date range or search criteria.</p>
                  </td>
                </tr>
              </template>
            </tbody>

            <tfoot v-if="!loading && !errorMessage && filteredPurchases.length">
              <tr>
                <td colspan="3" class="text-end">Total</td>
                <td class="text-end">{{ money(summary.total) }}</td>
                <td class="text-end">{{ money(summary.paid) }}</td>
                <td class="text-end">{{ money(summary.due) }}</td>
                <td colspan="2"></td>
              </tr>
            </tfoot>
          </table>
        </div>

        <div class="table-footer">
          <span>Showing {{ filteredPurchases.length }} purchase records</span>
          <button class="btn btn-sm btn-light" @click="resetFilters">
            <i class="bi bi-arrow-counterclockwise me-1"></i>Reset Filters
          </button>
        </div>
      </div>

      <!-- Purchase Details Modal -->
      <div
        v-if="selectedPurchase"
        class="modal-backdrop-custom"
        @click.self="selectedPurchase = null"
      >
        <div class="purchase-modal">
          <div class="modal-heading">
            <div>
              <h5>Purchase Details</h5>
              <p>{{ selectedPurchase.invoice }}</p>
            </div>
            <button class="modal-close" @click="selectedPurchase = null">
              <i class="bi bi-x-lg"></i>
            </button>
          </div>

          <div class="modal-body-content">
            <div class="detail-grid">
              <div>
                <span>Supplier</span>
                <strong>{{ selectedPurchase.supplier }}</strong>
              </div>
              <div>
                <span>Invoice Number</span>
                <strong>{{ selectedPurchase.invoice }}</strong>
              </div>
              <div>
                <span>Purchase Date</span>
                <strong>{{ formatDate(selectedPurchase.date) }}</strong>
              </div>
              <div>
                <span>Payment Status</span>
                <strong>
                  <span class="status-badge" :class="statusClass(selectedPurchase)">
                    {{ statusLabel(selectedPurchase) }}
                  </span>
                </strong>
              </div>
            </div>

            <div class="modal-amounts">
              <div>
                <span>Total Purchase</span>
                <strong>{{ money(selectedPurchase.total) }}</strong>
              </div>
              <div>
                <span>Amount Paid</span>
                <strong class="text-success">{{ money(selectedPurchase.paid) }}</strong>
              </div>
              <div>
                <span>Outstanding Due</span>
                <strong class="text-warning">{{ money(selectedPurchase.due) }}</strong>
              </div>
            </div>

            <p v-if="detailLoading" class="sample-notice">
              <i class="bi bi-arrow-repeat me-1"></i>
              Loading purchase details...
            </p>

            <p v-if="detailError" class="sample-notice">
              <i class="bi bi-exclamation-circle me-1"></i>
              {{ detailError }}
            </p>

            <!-- Purchase Items -->
            <div
              v-if="!detailLoading && !detailError && selectedPurchase.items?.length"
              class="mt-4"
            >
              <h6 class="fw-bold mb-3">Purchase Items</h6>

              <div class="table-responsive">
                <table class="table table-sm align-middle">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th class="text-end">Qty</th>
                      <th class="text-end">Unit Price</th>
                      <th class="text-end">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr
                      v-for="(item, index) in selectedPurchase.items"
                      :key="item.id || index"
                    >
                      <td>
                        {{ item.product?.name || item.product_name || 'Product' }}
                      </td>
                      <td class="text-end">{{ item.quantity }}</td>
                      <td class="text-end">{{ money(item.unit_price) }}</td>
                      <td class="text-end">
                        {{ money(item.total ?? item.quantity * item.unit_price) }}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <!-- Payment History -->
            <div
              v-if="!detailLoading && !detailError && selectedPurchase.payments?.length"
              class="mt-4"
            >
              <h6 class="fw-bold mb-3">Payment History</h6>

              <div class="table-responsive">
                <table class="table table-sm align-middle">
                  <thead>
                    <tr>
                      <th>Payment No</th>
                      <th>Date</th>
                      <th>Method</th>
                      <th class="text-end">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr
                      v-for="(payment, index) in selectedPurchase.payments"
                      :key="payment.id || index"
                    >
                      <td>{{ payment.payment_no || '—' }}</td>
                      <td>{{ formatDate(payment.payment_date) }}</td>
                      <td>{{ payment.payment_method || '—' }}</td>
                      <td class="text-end">{{ money(payment.amount) }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <p
              v-if="
                !detailLoading &&
                !detailError &&
                !selectedPurchase.items?.length &&
                !selectedPurchase.payments?.length
              "
              class="sample-notice"
            >
              <i class="bi bi-info-circle me-1"></i>
              No purchase items or payment history found for this invoice.
            </p>
          </div>

          <div class="modal-footer-custom">
            <button class="btn btn-light" @click="selectedPurchase = null">
              Close
            </button>
            <button class="btn btn-export" @click="exportSingle(selectedPurchase)">
              <i class="bi bi-download me-1"></i>Export Row
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import api from '@/services/api'
import SidebarMenuView from './SidebarMenuView.vue'

// ----------------------------------
// Date Helpers
// ----------------------------------

const today = new Date()

const toISO = (date) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

const startOfWeek = (date) => {
  const result = new Date(date)
  const day = result.getDay()

  result.setDate(result.getDate() - (day === 0 ? 6 : day - 1))

  return result
}

// ----------------------------------
// Filters
// ----------------------------------

// Default: All Time
const period = ref('all')

const fromDate = ref('')
const toDate = ref('')

const paymentFilter = ref('all')
const search = ref('')

// ----------------------------------
// Data States
// ----------------------------------

const purchases = ref([])
const selectedPurchase = ref(null)

const loading = ref(false)
const detailLoading = ref(false)

const errorMessage = ref('')
const detailError = ref('')

const serverSummary = ref(null)
const totalCount = ref(0)

let requestId = 0

// ----------------------------------
// Normalize Purchase Data
// ----------------------------------

function normalizePurchase(purchase) {
  return {
    ...purchase,

    invoice: purchase.purchase_no || '',

    date: purchase.purchase_date
      ? String(purchase.purchase_date).slice(0, 10)
      : '',

    supplier: purchase.supplier?.name || 'Unknown Supplier',

    phone: purchase.supplier?.phone || '',

    total: Number(purchase.grand_total || 0),

    paid: Number(purchase.paid_amount || 0),

    due: Number(purchase.due_amount || 0),

    payment_status: purchase.payment_status || 'unpaid',
  }
}

// ----------------------------------
// Fetch Purchases
// ----------------------------------

async function fetchPurchases() {
  const currentRequest = ++requestId

  loading.value = true
  errorMessage.value = ''

  const params = {
    per_page: 100,
  }

  if (fromDate.value) {
    params.date_from = fromDate.value
  }

  if (toDate.value) {
    params.date_to = toDate.value
  }

  if (search.value.trim()) {
    params.search = search.value.trim()
  }

  if (paymentFilter.value !== 'all') {
    params.payment_status =
      paymentFilter.value === 'due'
        ? 'unpaid'
        : paymentFilter.value
  }

  try {
    const response = await api.get('/purchases', { params })

    if (currentRequest !== requestId) return

    const responseData = response.data

    console.log('PURCHASE API RESPONSE:', responseData)

    const records = Array.isArray(responseData.data)
      ? responseData.data
      : Array.isArray(responseData.data?.data)
        ? responseData.data.data
        : []

    purchases.value = records.map(normalizePurchase)

    serverSummary.value = responseData.summary || null

    totalCount.value =
      responseData.meta?.total ??
      responseData.data?.total ??
      responseData.total ??
      purchases.value.length

  } catch (error) {
    if (currentRequest !== requestId) return

    purchases.value = []
    serverSummary.value = null
    totalCount.value = 0

    errorMessage.value =
      error.response?.data?.message ||
      'Unable to load purchase records. Please try again.'

    console.error('Purchase Report Error:', error)

  } finally {
    if (currentRequest === requestId) {
      loading.value = false
    }
  }
}

// ----------------------------------
// Filtered Purchases
// ----------------------------------

const filteredPurchases = computed(() => purchases.value)

// ----------------------------------
// Summary
// ----------------------------------

const summary = computed(() => {
  const records = filteredPurchases.value

  const calculated = {
    total: records.reduce((sum, item) => sum + item.total, 0),

    paid: records.reduce((sum, item) => sum + item.paid, 0),

    due: records.reduce((sum, item) => sum + item.due, 0),
  }

  const server = serverSummary.value

  if (!server) return calculated

  return {
    total: Number(
      server.amount ??
      server.total_amount ??
      server.grand_total ??
      calculated.total,
    ),

    paid: Number(
      server.paid ??
      server.total_paid ??
      server.paid_amount ??
      calculated.paid,
    ),

    due: Number(
      server.due ??
      server.total_due ??
      server.due_amount ??
      calculated.due,
    ),
  }
})

// ----------------------------------
// Supplier Count
// ----------------------------------

const supplierCount = computed(() => {
  return new Set(
    filteredPurchases.value
      .map((item) => item.supplier_id)
      .filter(Boolean),
  ).size
})

// ----------------------------------
// Payment Breakdown
// ----------------------------------

const paymentPercentage = computed(() => {
  if (!summary.value.total) return 0

  return Math.round(
    (summary.value.paid / summary.value.total) * 100,
  )
})

const circumference = 2 * Math.PI * 75

const paidDash = computed(() => {
  return summary.value.total
    ? (summary.value.paid / summary.value.total) * circumference
    : 0
})

const dueDash = computed(() => {
  return summary.value.total
    ? (summary.value.due / summary.value.total) * circumference
    : 0
})

// ----------------------------------
// Purchase Chart
// ----------------------------------

const chartData = computed(() => {
  const grouped = new Map()

  filteredPurchases.value.forEach((purchase) => {
    if (!purchase.date) return

    const date = new Date(`${purchase.date}T12:00:00`)

    const label = date.toLocaleDateString('en-US', {
      day: '2-digit',
      month: 'short',
    })

    if (!grouped.has(purchase.date)) {
      grouped.set(purchase.date, {
        label,
        total: 0,
        paid: 0,
        date: purchase.date,
      })
    }

    const item = grouped.get(purchase.date)

    item.total += purchase.total
    item.paid += purchase.paid
  })

  const result = [...grouped.values()]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-6)

  return result.length
    ? result
    : [{ label: '—', total: 0, paid: 0 }]
})

const maxChartValue = computed(() => {
  return Math.max(
    1,
    ...chartData.value.map((item) => item.total),
  )
})

const chartGrid = computed(() =>
  Array.from({ length: 5 }, (_, index) => {
    const value = Math.round(
      (maxChartValue.value * (4 - index)) / 4,
    )

    return {
      y: 20 + index * 48,

      label:
        value >= 1000
          ? `${(value / 1000).toFixed(0)}k`
          : String(value),
    }
  }),
)

const barX = (index) =>
  75 + index * (600 / chartData.value.length)

const barHeight = (value) =>
  (value / maxChartValue.value) * 180

const barY = (value) =>
  212 - barHeight(value)

// ----------------------------------
// Formatting
// ----------------------------------

function money(value) {
  return new Intl.NumberFormat('en-BD', {
    style: 'currency',
    currency: 'BDT',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0)
}

function formatDate(date) {
  if (!date) return '—'

  const dateValue = String(date).slice(0, 10)

  return new Date(`${dateValue}T12:00:00`).toLocaleDateString(
    'en-GB',
    {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    },
  )
}

function initials(name) {
  return String(name || 'Unknown')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
}

// ----------------------------------
// Payment Status
// ----------------------------------

function statusLabel(purchase) {
  const status = purchase.payment_status

  if (status === 'paid' || purchase.due <= 0) {
    return 'Paid'
  }

  if (status === 'partial' || purchase.paid > 0) {
    return 'Partial'
  }

  return 'Due'
}

function statusClass(purchase) {
  const status = purchase.payment_status

  if (status === 'paid' || purchase.due <= 0) {
    return 'status-paid'
  }

  if (status === 'partial' || purchase.paid > 0) {
    return 'status-partial'
  }

  return 'status-due'
}

// ----------------------------------
// Period Filter
// ----------------------------------

function applyPeriod() {
  const now = new Date()

  if (period.value === 'all') {
    fromDate.value = ''
    toDate.value = ''

  } else if (period.value === 'today') {
    fromDate.value = toISO(now)
    toDate.value = toISO(now)

  } else if (period.value === 'week') {
    fromDate.value = toISO(startOfWeek(now))
    toDate.value = toISO(now)

  } else if (period.value === 'month') {
    fromDate.value = toISO(
      new Date(now.getFullYear(), now.getMonth(), 1),
    )

    toDate.value = toISO(now)

  } else if (period.value === 'year') {
    fromDate.value = toISO(
      new Date(now.getFullYear(), 0, 1),
    )

    toDate.value = toISO(now)
  }
}

// ----------------------------------
// Reset Filters
// ----------------------------------

function resetFilters() {
  period.value = 'all'
  paymentFilter.value = 'all'
  search.value = ''

  fromDate.value = ''
  toDate.value = ''
}

// ----------------------------------
// View Purchase Details
// ----------------------------------

async function viewPurchase(purchase) {
  selectedPurchase.value = {
    ...purchase,
    items: [],
    payments: [],
  }

  detailLoading.value = true
  detailError.value = ''

  try {
    const response = await api.get(`/purchases/${purchase.id}`)

    const data = response.data.data || response.data

    selectedPurchase.value = normalizePurchase(data)

  } catch (error) {
    detailError.value =
      error.response?.data?.message ||
      'Unable to load purchase details.'

    console.error('Purchase Details Error:', error)

  } finally {
    detailLoading.value = false
  }
}

// ----------------------------------
// CSV Export
// ----------------------------------

function csvEscape(value) {
  return `"${String(value ?? '').replace(/"/g, '""')}"`
}

function downloadCSV(rows, filename) {
  const headers = [
    'Invoice',
    'Date',
    'Supplier',
    'Phone',
    'Total',
    'Paid',
    'Due',
    'Status',
  ]

  const content = [
    headers,

    ...rows.map((purchase) => [
      purchase.invoice,
      purchase.date,
      purchase.supplier,
      purchase.phone,
      purchase.total,
      purchase.paid,
      purchase.due,
      statusLabel(purchase),
    ]),
  ]
    .map((row) => row.map(csvEscape).join(','))
    .join('\n')

  const blob = new Blob(['\uFEFF' + content], {
    type: 'text/csv;charset=utf-8;',
  })

  const url = URL.createObjectURL(blob)

  const link = document.createElement('a')

  link.href = url
  link.download = filename

  document.body.appendChild(link)

  link.click()

  link.remove()

  URL.revokeObjectURL(url)
}

function exportCSV() {
  downloadCSV(
    filteredPurchases.value,
    'purchase-report.csv',
  )
}

function exportSingle(purchase) {
  downloadCSV(
    [purchase],
    `${purchase.invoice}.csv`,
  )
}

// ----------------------------------
// Automatic API Loading
// ----------------------------------

watch(
  [fromDate, toDate, paymentFilter, search],
  () => {
    fetchPurchases()
  },
  { immediate: true },
)
</script>

<style scoped>
.app-layout {
  display: flex;
  width: 100%;
  min-height: 100vh;
  background: #f5f7fb;
}

.main-content {
  flex: 1;
  min-width: 0;
  width: 0;
  overflow-x: hidden;
}

.purchase-report {
  width: 100%;
  min-width: 0;
  color: #202938;
  padding-bottom: 24px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  margin-bottom: 22px;
}

.page-title {
  margin: 0 0 6px;
  font-size: 23px;
  font-weight: 750;
  letter-spacing: -0.5px;
  color: #202938;
}

.page-title i {
  color: #4f7df3;
}

.page-subtitle {
  margin: 0;
  color: #8791a2;
  font-size: 13px;
}

.btn-export {
  border: 1px solid #426fe8;
  background: #4f7df3;
  color: #fff;
  padding: 10px 15px;
  border-radius: 9px;
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
}

.btn-export:hover {
  background: #3e68d3;
  color: #fff;
}

.report-card,
.summary-card {
  background: #fff;
  border: 1px solid #edf0f5;
  border-radius: 13px;
  box-shadow: 0 3px 14px rgba(25, 42, 70, 0.035);
}

.filter-card {
  padding: 19px;
  margin-bottom: 20px;
}

.form-label {
  font-size: 12px;
  font-weight: 650;
  color: #596579;
  margin-bottom: 7px;
}

.form-control,
.form-select {
  min-height: 42px;
  border: 1px solid #e3e8f0;
  border-radius: 8px;
  font-size: 13px;
  color: #344054;
  box-shadow: none;
}

.form-control:focus,
.form-select:focus {
  border-color: #8eabff;
  box-shadow: 0 0 0 3px rgba(79, 125, 243, 0.09);
}

.form-control:disabled {
  background: #f5f7fa;
  color: #929baa;
}

.search-box {
  position: relative;
}

.search-box > i {
  position: absolute;
  top: 13px;
  left: 12px;
  color: #98a2b3;
  font-size: 14px;
}

.search-box .form-control {
  padding-left: 35px;
}

.summary-row {
  margin-bottom: 20px;
}

.summary-card {
  padding: 19px;
  height: 100%;
}

.summary-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.summary-label {
  color: #828da0;
  font-size: 12px;
  font-weight: 550;
  margin: 0 0 10px;
}

.summary-top h3 {
  font-size: clamp(19px, 2vw, 25px);
  line-height: 1.2;
  font-weight: 750;
  letter-spacing: -0.6px;
  margin: 0;
  color: #202938;
  overflow-wrap: anywhere;
}

.summary-icon {
  width: 47px;
  height: 47px;
  flex: 0 0 47px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 12px;
  font-size: 21px;
}

.icon-blue {
  background: #edf3ff;
  color: #4f7df3;
}

.icon-green {
  background: #e9f9f1;
  color: #20a86b;
}

.icon-orange {
  background: #fff4e4;
  color: #e99a19;
}

.icon-purple {
  background: #f3edff;
  color: #8958db;
}

.summary-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  margin-top: 20px;
  padding-top: 13px;
  border-top: 1px solid #f0f2f6;
  font-size: 11px;
}

.summary-badge {
  border-radius: 5px;
  padding: 4px 7px;
  font-weight: 650;
}

.blue-badge {
  color: #426fe8;
  background: #edf3ff;
}

.green-badge {
  color: #15965b;
  background: #e9f9f1;
}

.orange-badge {
  color: #bd790e;
  background: #fff4e4;
}

.purple-badge {
  color: #8052cc;
  background: #f3edff;
}

.chart-row {
  margin-bottom: 20px;
}

.chart-card,
.payment-card {
  padding: 21px;
  height: 100%;
}

.card-heading,
.table-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
}

.card-heading h5,
.table-header h5 {
  margin: 0 0 6px;
  font-size: 15px;
  font-weight: 750;
  color: #263247;
}

.card-heading p,
.table-header p {
  margin: 0;
  font-size: 12px;
  color: #8a94a6;
}

.chart-tag {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  color: #737d90;
  font-size: 11px;
}

.legend-dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-right: 5px;
  vertical-align: middle;
}

.blue-dot {
  background: #4f7df3;
}

.green-dot {
  background: #22b573;
}

.orange-dot {
  background: #f5a623;
}

.chart-container {
  width: 100%;
  margin-top: 17px;
  overflow: hidden;
}

.purchase-chart {
  width: 100%;
  height: auto;
  display: block;
}

.chart-note {
  font-size: 11px;
  color: #8a94a6;
  margin-top: 5px;
}

.chart-heading-icon {
  color: #9aa6ba;
  font-size: 19px;
}

.donut-wrapper {
  display: flex;
  justify-content: center;
  padding: 9px 0 5px;
}

.donut-chart {
  width: 190px;
  max-width: 100%;
}

.donut-title {
  font-size: 27px;
  font-weight: 750;
  fill: #263247;
}

.donut-subtitle {
  font-size: 12px;
  fill: #8993a4;
}

.breakdown-row,
.breakdown-total {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  padding: 12px 0;
  border-bottom: 1px solid #f0f2f6;
  font-size: 12px;
}

.breakdown-row > span {
  color: #727e91;
}

.breakdown-row strong,
.breakdown-total strong {
  color: #303b4e;
  font-size: 12px;
}

.breakdown-total {
  border-bottom: 0;
  padding-bottom: 0;
  font-weight: 700;
}

.breakdown-total span {
  color: #344054;
}

.table-card {
  overflow: hidden;
}

.table-header {
  padding: 21px 21px 17px;
  align-items: center;
}

.record-count {
  background: #edf3ff;
  color: #426fe8;
  padding: 6px 10px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 650;
  white-space: nowrap;
}

.purchase-table {
  margin-bottom: 0;
  white-space: nowrap;
}

.purchase-table thead th {
  background: #f8f9fc;
  border-top: 1px solid #edf0f5;
  border-bottom: 1px solid #edf0f5;
  color: #7c8799;
  padding: 13px 16px;
  font-size: 11px;
  font-weight: 700;
}

.purchase-table tbody td {
  padding: 15px 16px;
  border-bottom: 1px solid #f0f2f6;
  font-size: 12px;
  color: #475467;
}

.purchase-table tbody tr:hover {
  background: #fbfcff;
}

.invoice-number {
  color: #426fe8;
  font-weight: 700;
}

.date-cell {
  color: #7c8799 !important;
}

.supplier-cell {
  display: flex;
  align-items: center;
  gap: 10px;
}

.supplier-avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 35px;
  height: 35px;
  border-radius: 9px;
  background: #edf3ff;
  color: #426fe8;
  font-size: 11px;
  font-weight: 750;
  flex: 0 0 35px;
}

.supplier-name {
  color: #344054;
  font-weight: 650;
  font-size: 12px;
}

.supplier-subtitle {
  color: #98a2b3;
  font-size: 10px;
  margin-top: 3px;
}

.amount-cell {
  color: #263247 !important;
  font-weight: 700;
}

.paid-cell {
  color: #15965b !important;
  font-weight: 650;
}

.due-cell {
  color: #d58a13 !important;
  font-weight: 650;
}

.status-badge {
  display: inline-block;
  padding: 5px 9px;
  border-radius: 5px;
  font-size: 10px;
  font-weight: 700;
}

.status-paid {
  background: #e9f9f1;
  color: #15965b;
}

.status-partial {
  background: #fff4e4;
  color: #bd790e;
}

.status-due {
  background: #fff0f0;
  color: #d64545;
}

.action-btn {
  width: 31px;
  height: 31px;
  border: 1px solid #e5eaf2;
  border-radius: 7px;
  background: #fff;
  color: #66758b;
  transition: 0.2s ease;
}

.action-btn:hover {
  background: #edf3ff;
  border-color: #d7e2ff;
  color: #426fe8;
}

.purchase-table tfoot td {
  padding: 15px 16px;
  background: #f8f9fc;
  border-top: 1px solid #edf0f5;
  color: #344054;
  font-size: 12px;
  font-weight: 750;
}

.table-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 14px 21px;
  color: #8993a4;
  font-size: 11px;
}

.table-footer .btn {
  border: 1px solid #e3e8f0;
  color: #596579;
  font-size: 11px;
}

.empty-state {
  padding: 45px 15px !important;
  text-align: center;
  color: #98a2b3 !important;
  white-space: normal;
}

.empty-state > i {
  font-size: 32px;
  display: block;
  margin-bottom: 10px;
}

.empty-state h6 {
  color: #475467;
  font-weight: 700;
}

.empty-state p {
  margin: 0;
  font-size: 12px;
}

.modal-backdrop-custom {
  position: fixed;
  inset: 0;
  z-index: 1055;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background: rgba(20, 30, 48, 0.48);
}

.purchase-modal {
  width: 100%;
  max-width: 560px;
  max-height: 90vh;
  overflow-y: auto;
  background: #fff;
  border-radius: 15px;
  box-shadow: 0 20px 70px rgba(0, 0, 0, 0.2);
}

.modal-heading {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 21px;
  border-bottom: 1px solid #edf0f5;
}

.modal-heading h5 {
  margin: 0 0 5px;
  color: #263247;
  font-size: 17px;
  font-weight: 750;
}

.modal-heading p {
  margin: 0;
  color: #426fe8;
  font-size: 12px;
}

.modal-close {
  width: 33px;
  height: 33px;
  border: 0;
  border-radius: 8px;
  background: #f4f6fa;
  color: #667085;
}

.modal-body-content {
  padding: 21px;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px 15px;
}

.detail-grid > div {
  display: flex;
  flex-direction: column;
  gap: 7px;
  min-width: 0;
}

.detail-grid > div > span:first-child {
  color: #8a94a6;
  font-size: 11px;
}

.detail-grid strong {
  color: #344054;
  font-size: 12px;
  overflow-wrap: anywhere;
}

.modal-amounts {
  margin-top: 23px;
  padding: 15px;
  background: #f8f9fc;
  border-radius: 10px;
}

.modal-amounts > div {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 9px 0;
  font-size: 12px;
}

.modal-amounts > div + div {
  border-top: 1px solid #e9edf4;
}

.modal-amounts span {
  color: #727e91;
}

.modal-amounts strong {
  color: #344054;
  text-align: right;
}

.sample-notice {
  margin: 18px 0 0;
  padding: 11px;
  border-radius: 8px;
  background: #fff8e9;
  color: #92651b;
  font-size: 11px;
  line-height: 1.6;
}

.modal-footer-custom {
  display: flex;
  justify-content: flex-end;
  gap: 9px;
  padding: 15px 21px;
  border-top: 1px solid #edf0f5;
}

.modal-footer-custom .btn-light {
  border: 1px solid #e3e8f0;
  color: #596579;
}

@media (max-width: 767px) {
  .page-header {
    align-items: flex-start;
  }

  .page-title {
    font-size: 20px;
  }

  .page-subtitle {
    max-width: 230px;
    line-height: 1.6;
  }

  .btn-export {
    padding: 9px 11px;
    font-size: 12px;
  }

  .filter-card,
  .chart-card,
  .payment-card {
    padding: 15px;
  }

  .summary-card {
    padding: 15px;
  }

  .summary-footer {
    margin-top: 15px;
  }

  .chart-tag {
    font-size: 10px;
  }

  .table-header {
    padding: 17px 15px;
  }

  .table-footer {
    padding: 13px 15px;
  }
}

@media (max-width: 420px) {
  .page-header {
    flex-direction: column;
  }

  .page-subtitle {
    max-width: 100%;
  }

  .detail-grid {
    grid-template-columns: 1fr;
  }

  .chart-tag {
    max-width: 110px;
    line-height: 1.8;
  }
}
</style>