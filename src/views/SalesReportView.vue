<template>
  <div class="app-layout">
    <!-- SIDEBAR -->
    <SidebarMenuView />

    <div class="sales-report-page">
      <!-- Page Header -->
      <div class="page-header">
        <div>
          <div class="eyebrow">
            <i class="bi bi-graph-up-arrow"></i>
            REPORTS / SALES
          </div>
          <h1>Sales Report</h1>
          <p>Track sales performance, payment collection and transaction history.</p>
        </div>

        <div class="header-actions">
          <button class="btn btn-light border" @click="resetFilters">
            <i class="bi bi-arrow-counterclockwise me-2"></i>Reset
          </button>
          <button class="btn btn-primary" @click="exportCsv">
            <i class="bi bi-download me-2"></i>Export CSV
          </button>
        </div>
      </div>

      <!-- Filters -->
      <section class="filter-panel">
        <div class="filter-heading">
          <div class="filter-title">
            <i class="bi bi-sliders2"></i> Filter Sales
          </div>
          <span class="filter-note">Choose a date range or search transactions</span>
        </div>

        <div class="filters-grid">
          <div class="filter-field">
            <label for="sales-period">Period</label>
            <select
              id="sales-period"
              v-model="period"
              class="form-select"
              @change="applyPeriod"
            >
              <option value="today">Today</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
              <option value="year">This Year</option>
              <option value="custom">Custom Range</option>
            </select>
          </div>

          <div class="filter-field">
            <label for="sales-from">From Date</label>
            <input
              id="sales-from"
              v-model="filters.from"
              type="date"
              class="form-control"
              :disabled="period !== 'custom'"
            />
          </div>

          <div class="filter-field">
            <label for="sales-to">To Date</label>
            <input
              id="sales-to"
              v-model="filters.to"
              type="date"
              class="form-control"
              :disabled="period !== 'custom'"
            />
          </div>

          <div class="filter-field">
            <label for="sales-payment">Payment Status</label>
            <select
              id="sales-payment"
              v-model="filters.paymentStatus"
              class="form-select"
            >
              <option value="">All Statuses</option>
              <option value="Paid">Paid</option>
              <option value="Partial">Partial</option>
              <option value="Due">Due</option>
            </select>
          </div>

          <div class="filter-field search-field">
            <label for="sales-search">Search</label>
            <div class="search-input">
              <i class="bi bi-search"></i>
              <input
                id="sales-search"
                v-model.trim="filters.search"
                type="search"
                class="form-control"
                placeholder="Invoice, customer..."
              />
            </div>
          </div>
        </div>

        <div class="filter-footer">
          <span>
            <i class="bi bi-info-circle me-1"></i>
            {{ loading ? 'Loading sales data...' : 'Showing live sales data.' }}
          </span>

          <button class="btn btn-sm btn-outline-primary" @click="resetFilters">
            Clear Filters
          </button>
        </div>

        <div v-if="errorMessage" class="alert alert-danger mt-3 mb-0">
          {{ errorMessage }}
          <button
            class="btn btn-sm btn-outline-danger ms-2"
            @click="fetchSales"
          >
            Retry
          </button>
        </div>
      </section>

      <!-- Summary Cards -->
      <div class="summary-grid">
        <article class="summary-card">
          <div class="summary-top">
            <span class="summary-label">Gross Sales</span>
            <span class="summary-icon blue">
              <i class="bi bi-receipt"></i>
            </span>
          </div>

          <div class="summary-value">{{ money(totals.gross) }}</div>

          <div class="summary-bottom">
            <span class="trend positive">
              <i class="bi bi-graph-up"></i>
              {{ filteredSales.length }} invoices
            </span>
            <span>in selected period</span>
          </div>
        </article>

        <article class="summary-card">
          <div class="summary-top">
            <span class="summary-label">Amount Collected</span>
            <span class="summary-icon green">
              <i class="bi bi-wallet2"></i>
            </span>
          </div>

          <div class="summary-value">{{ money(totals.collected) }}</div>

          <div class="summary-bottom">
            <span class="mini-dot green-dot"></span>
            <span>Payments received</span>
          </div>
        </article>

        <article class="summary-card">
          <div class="summary-top">
            <span class="summary-label">Outstanding Due</span>
            <span class="summary-icon orange">
              <i class="bi bi-hourglass-split"></i>
            </span>
          </div>

          <div class="summary-value">{{ money(totals.due) }}</div>

          <div class="summary-bottom">
            <span class="trend warning">
              <i class="bi bi-exclamation-circle"></i>
              Needs follow-up
            </span>
          </div>
        </article>

        <article class="summary-card">
          <div class="summary-top">
            <span class="summary-label">Total Invoices</span>
            <span class="summary-icon purple">
              <i class="bi bi-files"></i>
            </span>
          </div>

          <div class="summary-value">{{ filteredSales.length }}</div>

          <div class="summary-bottom">
            <span class="mini-dot purple-dot"></span>
            <span>{{ paidCount }} fully paid invoices</span>
          </div>
        </article>
      </div>

      <!-- Charts -->
      <div class="report-grid">
        <section class="content-card trend-card">
          <div class="card-heading">
            <div>
              <h2>Sales Overview</h2>
              <p>Sales amount across the selected period</p>
            </div>

            <span class="chart-legend">
              <span></span> Sales
            </span>
          </div>

          <div class="chart-summary">
            <strong>{{ money(totals.gross) }}</strong>
            <span>Gross sales in filtered results</span>
          </div>

          <div class="chart-wrap">
            <svg
              class="sales-chart"
              viewBox="0 0 720 220"
              role="img"
              aria-label="Dynamic sales trend chart"
            >
              <defs>
                <linearGradient id="salesFill" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stop-color="#4f7cff" stop-opacity=".24" />
                  <stop offset="100%" stop-color="#4f7cff" stop-opacity=".015" />
                </linearGradient>
              </defs>

              <g class="grid-lines">
                <line x1="48" y1="25" x2="700" y2="25" />
                <line x1="48" y1="65" x2="700" y2="65" />
                <line x1="48" y1="105" x2="700" y2="105" />
                <line x1="48" y1="145" x2="700" y2="145" />
                <line x1="48" y1="185" x2="700" y2="185" />
              </g>

              <g class="axis-labels">
                <text x="4" y="29">{{ money(chartMax) }}</text>
                <text x="4" y="69">{{ money(chartMax * 0.75) }}</text>
                <text x="4" y="109">{{ money(chartMax * 0.5) }}</text>
                <text x="4" y="149">{{ money(chartMax * 0.25) }}</text>
                <text x="18" y="189">৳0</text>

                <text
                  v-for="point in chartPoints"
                  :key="point.label"
                  :x="point.x"
                  y="211"
                  text-anchor="middle"
                >
                  {{ point.label }}
                </text>
              </g>

              <path class="chart-area" :d="chartAreaPath" />
              <path class="chart-line" :d="chartPath" />

              <g class="chart-points">
                <circle
                  v-for="point in chartPoints"
                  :key="point.x"
                  :cx="point.x"
                  :cy="point.y"
                  r="4"
                />
              </g>
            </svg>
          </div>

          <div class="chart-footnote">
            <i class="bi bi-lightbulb"></i>
            Sales trend is calculated from your actual sales transactions.
          </div>
        </section>

        <section class="content-card payment-card">
          <div class="card-heading">
            <div>
              <h2>Payment Breakdown</h2>
              <p>Invoice status distribution</p>
            </div>

            <span class="heading-icon">
              <i class="bi bi-pie-chart"></i>
            </span>
          </div>

          <div class="donut-layout">
            <div class="donut-chart" :style="donutStyle">
              <div class="donut-center">
                <strong>{{ filteredSales.length }}</strong>
                <span>Invoices</span>
              </div>
            </div>

            <div class="donut-legend">
              <div>
                <span class="legend-dot paid"></span>
                <span>Paid</span>
                <strong>{{ statusCount('Paid') }}</strong>
              </div>

              <div>
                <span class="legend-dot partial"></span>
                <span>Partial</span>
                <strong>{{ statusCount('Partial') }}</strong>
              </div>

              <div>
                <span class="legend-dot due"></span>
                <span>Due</span>
                <strong>{{ statusCount('Due') }}</strong>
              </div>
            </div>
          </div>

          <div class="payment-total">
            <span>Collection Rate</span>
            <strong>{{ collectionRate }}%</strong>
          </div>

          <div class="progress collection-progress">
            <div
              class="progress-bar"
              role="progressbar"
              :style="{ width: collectionRate + '%' }"
              :aria-valuenow="collectionRate"
              aria-valuemin="0"
              aria-valuemax="100"
            ></div>
          </div>
        </section>
      </div>

      <!-- Sales Transactions -->
      <section class="content-card transactions-card">
        <div class="table-heading">
          <div>
            <h2>Sales Transactions</h2>
            <p>Review invoices, customers and payment status.</p>
          </div>

          <span class="record-count">{{ filteredSales.length }} records</span>
        </div>

        <div v-if="loading" class="text-center py-5">
          <div class="spinner-border text-primary"></div>
          <p class="text-muted mt-2 mb-0">
            Loading sales transactions...
          </p>
        </div>

        <div v-else-if="filteredSales.length" class="table-responsive">
          <table class="table sales-table align-middle mb-0">
            <thead>
              <tr>
                <th>Invoice</th>
                <th>Date</th>
                <th>Customer</th>
                <th class="text-end">Total</th>
                <th class="text-end">Paid</th>
                <th class="text-end">Due</th>
                <th>Status</th>
                <th class="text-end">Action</th>
              </tr>
            </thead>

            <tbody>
              <tr v-for="sale in filteredSales" :key="sale.id">
                <td>
                  <span class="invoice-number">{{ sale.invoice }}</span>
                </td>

                <td class="muted-cell">{{ formatDate(sale.date) }}</td>

                <td>
                  <div class="customer-cell">
                    <span class="customer-avatar" :class="sale.avatarClass">
                      {{ initials(sale.customer) }}
                    </span>

                    <div>
                      <strong>{{ sale.customer }}</strong>
                      <small>{{ sale.phone }}</small>
                    </div>
                  </div>
                </td>

                <td class="text-end amount-cell">{{ money(sale.total) }}</td>
                <td class="text-end paid-cell">{{ money(sale.paid) }}</td>
                <td class="text-end due-cell">{{ money(sale.due) }}</td>

                <td>
                  <span class="status-badge" :class="statusClass(sale.status)">
                    <span></span>{{ sale.status }}
                  </span>
                </td>

                <td class="text-end">
                  <button
                    class="icon-btn"
                    title="View invoice"
                    @click="viewSale(sale)"
                  >
                    <i class="bi bi-eye"></i>
                  </button>
                </td>
              </tr>
            </tbody>

            <tfoot>
              <tr>
                <td colspan="3">Filtered Total</td>
                <td class="text-end">{{ money(totals.gross) }}</td>
                <td class="text-end">{{ money(totals.collected) }}</td>
                <td class="text-end">{{ money(totals.due) }}</td>
                <td colspan="2"></td>
              </tr>
            </tfoot>
          </table>
        </div>

        <div v-else-if="!loading" class="empty-state">
          <span><i class="bi bi-search"></i></span>
          <strong>No Sales Found</strong>
          <p>Try changing the date range or search term.</p>
          <button class="btn btn-sm btn-outline-primary" @click="resetFilters">
            Clear Filters
          </button>
        </div>

        <div class="table-bottom">
          <span>
            Displaying {{ filteredSales.length }} of {{ sales.length }} transactions
          </span>

          <span class="demo-tag">
            <i class="bi bi-circle-fill"></i> Live Data
          </span>
        </div>
      </section>

      <!-- Invoice Detail Modal -->
      <div
        v-if="selectedSale"
        class="modal-backdrop-custom"
        @click.self="selectedSale = null"
      >
        <div
          class="detail-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="invoice-modal-title"
        >
          <div class="modal-head">
            <div>
              <span class="modal-eyebrow">SALES INVOICE</span>
              <h3 id="invoice-modal-title">{{ selectedSale.invoice }}</h3>
            </div>

            <button
              class="icon-btn close-btn"
              aria-label="Close"
              @click="selectedSale = null"
            >
              <i class="bi bi-x-lg"></i>
            </button>
          </div>

          <div class="modal-body-custom">
            <div class="detail-row">
              <span>Customer</span>
              <strong>{{ selectedSale.customer }}</strong>
            </div>

            <div class="detail-row">
              <span>Phone</span>
              <strong>{{ selectedSale.phone }}</strong>
            </div>

            <div class="detail-row">
              <span>Date</span>
              <strong>{{ formatDate(selectedSale.date) }}</strong>
            </div>

            <div class="detail-row">
              <span>Payment Status</span>
              <span class="status-badge" :class="statusClass(selectedSale.status)">
                <span></span>{{ selectedSale.status }}
              </span>
            </div>

            <div class="detail-row">
              <span>Payment Method</span>
              <strong>{{ selectedSale.paymentMethod }}</strong>
            </div>

            <div class="detail-divider"></div>

            <div class="detail-row">
              <span>Subtotal</span>
              <strong>{{ money(selectedSale.subtotal) }}</strong>
            </div>

            <div class="detail-row">
              <span>Discount</span>
              <strong>{{ money(selectedSale.discount) }}</strong>
            </div>

            <div class="detail-row">
              <span>Invoice Total</span>
              <strong>{{ money(selectedSale.total) }}</strong>
            </div>

            <div class="detail-row">
              <span>Amount Paid</span>
              <strong class="text-success">{{ money(selectedSale.paid) }}</strong>
            </div>

            <div class="detail-row">
              <span>Outstanding Due</span>
              <strong class="text-danger">{{ money(selectedSale.due) }}</strong>
            </div>

            <!-- Invoice Items -->
            <div v-if="selectedSale.items?.length" class="mt-3">
              <div class="detail-divider"></div>
              <strong class="d-block mb-2">Invoice Items</strong>

              <div
                v-for="(item, index) in selectedSale.items"
                :key="item.id || index"
                class="detail-row"
              >
                <div>
                  <strong>{{ item.product_name }}</strong>
                  <small class="d-block text-muted">
                    {{ item.variant_name || item.sku || '' }}
                    · {{ Number(item.quantity) }} × {{ money(Number(item.unit_price)) }}
                  </small>
                </div>

                <strong>{{ money(Number(item.total)) }}</strong>
              </div>
            </div>

            <div v-if="selectedSale.notes" class="mt-3">
              <div class="detail-divider"></div>
              <div class="detail-row">
                <span>Notes</span>
                <strong>{{ selectedSale.notes }}</strong>
              </div>
            </div>
          </div>

          <div class="modal-footer-custom">
            <button class="btn btn-light border" @click="selectedSale = null">
              Close
            </button>

            <button class="btn btn-primary" @click="exportOne(selectedSale)">
              <i class="bi bi-download me-2"></i>Export Invoice Row
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>

import { computed, reactive, ref, onMounted } from 'vue'
import SidebarMenuView from './SidebarMenuView.vue'
import api from '@/services/api'

const today = new Date()

const dateString = (date) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

const startOfWeek = (date) => {
  const d = new Date(date)
  const day = d.getDay()

  d.setDate(d.getDate() - (day === 0 ? 6 : day - 1))

  return d
}

const startOfMonth = (date) =>
  new Date(date.getFullYear(), date.getMonth(), 1)

const startOfYear = (date) =>
  new Date(date.getFullYear(), 0, 1)

// Default period: This Year
const period = ref('year')

const filters = reactive({
  from: dateString(startOfYear(today)),
  to: dateString(today),
  paymentStatus: '',
  search: '',
})

const sales = ref([])
const selectedSale = ref(null)
const loading = ref(false)
const errorMessage = ref('')

const avatarClasses = [
  'avatar-blue',
  'avatar-pink',
  'avatar-orange',
  'avatar-green',
  'avatar-purple',
]

/* FETCH SALES FROM API */

const fetchSales = async () => {
  loading.value = true
  errorMessage.value = ''

  try {
    const response = await api.get('/sales', {
      params: {
        status: 'completed',
      },
    })

    const saleList = Array.isArray(response.data.sales)
      ? response.data.sales
      : []

    sales.value = saleList.map((sale, index) => {
      const paid = Number(sale.paid_amount || 0)
      const due = Number(sale.due_amount || 0)

      let paymentStatus = 'Due'

      if (due <= 0) {
        paymentStatus = 'Paid'
      } else if (paid > 0) {
        paymentStatus = 'Partial'
      }

      return {
        id: sale.id,
        invoice: sale.invoice_no || `SALE-${sale.id}`,

        date: String(
          sale.sale_date || sale.created_at || '',
        ).slice(0, 10),

        customer: sale.customer?.name || 'Walk-in Customer',
        phone: sale.customer?.phone || '—',

        total: Number(sale.total_amount || 0),
        paid,
        due,

        status: paymentStatus,

        avatarClass: avatarClasses[index % avatarClasses.length],

        paymentMethod: sale.payment_method || '—',
        discount: Number(sale.discount || 0),
        subtotal: Number(sale.subtotal || 0),
        notes: sale.notes || '',

        items: sale.items || [],
        original: sale,
      }
    })
  } catch (error) {
    console.error('Sales Report API Error:', error)

    errorMessage.value =
      error.response?.data?.message ||
      'Sales data could not be loaded. Please try again.'

    sales.value = []
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchSales()
})

/* PERIOD FILTER */

const applyPeriod = () => {
  const now = new Date()

  if (period.value === 'custom') return

  let from = now

  if (period.value === 'today') {
    from = now
  } else if (period.value === 'week') {
    from = startOfWeek(now)
  } else if (period.value === 'month') {
    from = startOfMonth(now)
  } else if (period.value === 'year') {
    from = startOfYear(now)
  }

  filters.from = dateString(from)
  filters.to = dateString(now)
}

const resetFilters = () => {
  period.value = 'year'

  filters.from = dateString(startOfYear(new Date()))
  filters.to = dateString(new Date())

  filters.paymentStatus = ''
  filters.search = ''
}

/* FILTERED SALES */

const filteredSales = computed(() => {
  return sales.value.filter((sale) => {
    const withinFrom =
      !filters.from || sale.date >= filters.from

    const withinTo =
      !filters.to || sale.date <= filters.to

    const matchesStatus =
      !filters.paymentStatus ||
      sale.status === filters.paymentStatus

    const query = filters.search.toLowerCase()

    const matchesSearch =
      !query ||
      [
        sale.invoice,
        sale.customer,
        sale.phone,
      ].some((value) =>
        String(value || '').toLowerCase().includes(query),
      )

    return (
      withinFrom &&
      withinTo &&
      matchesStatus &&
      matchesSearch
    )
  })
})

/* SUMMARY TOTALS */

const totals = computed(() =>
  filteredSales.value.reduce(
    (acc, sale) => {
      acc.gross += sale.total
      acc.collected += sale.paid
      acc.due += sale.due

      return acc
    },
    {
      gross: 0,
      collected: 0,
      due: 0,
    },
  ),
)

const statusCount = (status) =>
  filteredSales.value.filter(
    (sale) => sale.status === status,
  ).length

const paidCount = computed(() => statusCount('Paid'))

const collectionRate = computed(() => {
  if (!totals.value.gross) return 0

  return Math.round(
    (totals.value.collected / totals.value.gross) * 100,
  )
})

/* DONUT CHART */

const donutStyle = computed(() => {
  const total = filteredSales.value.length

  if (!total) {
    return {
      background: '#edf0f5',
    }
  }

  const paid = (statusCount('Paid') / total) * 100
  const partial = (statusCount('Partial') / total) * 100

  return {
    background: `conic-gradient(
      #22b573 0 ${paid}%,
      #f5a524 ${paid}% ${paid + partial}%,
      #ef5c67 ${paid + partial}% 100%
    )`,
  }
})

/* DYNAMIC SALES CHART */

const chartData = computed(() => {
  const fromDate = filters.from
    ? new Date(`${filters.from}T00:00:00`)
    : new Date()

  const toDate = filters.to
    ? new Date(`${filters.to}T00:00:00`)
    : new Date()

  const start = fromDate.getTime()
  const end = Math.max(toDate.getTime(), start)

  const range = end - start

  const buckets = Array.from({ length: 7 }, () => ({
    amount: 0,
    label: '',
  }))

  filteredSales.value.forEach((sale) => {
    const saleDate = new Date(
      `${sale.date}T00:00:00`,
    ).getTime()

    let index = 0

    if (range > 0) {
      index = Math.floor(((saleDate - start) / range) * 7)
      index = Math.max(0, Math.min(6, index))
    }

    buckets[index].amount += sale.total
  })

  buckets.forEach((bucket, index) => {
    const date = new Date(
      start + (range * index) / 6,
    )

    bucket.label = date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
    })
  })

  return buckets
})

const chartMax = computed(() => {
  const max = Math.max(
    ...chartData.value.map((item) => item.amount),
    0,
  )

  return Math.max(Math.ceil(max / 1000) * 1000, 1000)
})

const chartPoints = computed(() =>
  chartData.value.map((item, index) => ({
    x: 48 + (index * 648) / 6,
    y: 185 - (item.amount / chartMax.value) * 160,
    label: item.label,
  })),
)

const chartPath = computed(() =>
  chartPoints.value
    .map((point, index) =>
      `${index === 0 ? 'M' : 'L'}${point.x} ${point.y}`,
    )
    .join(' '),
)

const chartAreaPath = computed(() => {
  if (!chartPoints.value.length) return ''

  return `${chartPath.value} L696 185 L48 185 Z`
})

/* FORMATTERS */

const money = (value) =>
  new Intl.NumberFormat('en-BD', {
    style: 'currency',
    currency: 'BDT',
    maximumFractionDigits: 0,
  }).format(Number(value || 0))

const formatDate = (value) => {
  if (!value) return '—'

  const date = new Date(`${value}T00:00:00`)

  if (Number.isNaN(date.getTime())) return '—'

  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

const initials = (name) =>
  String(name || 'Walk-in Customer')
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

const statusClass = (status) =>
  ({
    Paid: 'status-paid',
    Partial: 'status-partial',
    Due: 'status-due',
  })[status] || ''

/* INVOICE DETAILS */

const viewSale = (sale) => {
  selectedSale.value = sale
}

/* CSV EXPORT */

const csvCell = (value) =>
  `"${String(value ?? '').replaceAll('"', '""')}"`

const downloadCsv = (rows, filename) => {
  const header = [
    'Invoice',
    'Date',
    'Customer',
    'Phone',
    'Total',
    'Paid',
    'Due',
    'Status',
  ]

  const body = rows.map((sale) => [
    sale.invoice,
    sale.date,
    sale.customer,
    sale.phone,
    sale.total,
    sale.paid,
    sale.due,
    sale.status,
  ])

  const csv = [header, ...body]
    .map((row) => row.map(csvCell).join(','))
    .join('\r\n')

  const blob = new Blob(['\ufeff' + csv], {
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

const exportCsv = () => {
  downloadCsv(
    filteredSales.value,
    'sales-report.csv',
  )
}

const exportOne = (sale) => {
  downloadCsv(
    [sale],
    `${sale.invoice}.csv`,
  )
}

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

.sales-report-page {
  --ink: #17233c;
  --muted: #7d879b;
  --line: #e9edf4;
  --blue: #3867ed;

  color: var(--ink);
  padding: 26px;
  background: #f7f9fc;
  min-height: 100%;
  width: 100%;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 20px;
  margin-bottom: 24px;
}

.eyebrow {
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 1.15px;
  color: #7c88a0;
  margin-bottom: 9px;
}

.eyebrow i {
  color: var(--blue);
  margin-right: 6px;
}

.page-header h1 {
  font-size: 27px;
  font-weight: 800;
  letter-spacing: -0.7px;
  margin: 0 0 7px;
}

.page-header p,
.card-heading p,
.table-heading p {
  font-size: 13px;
  color: var(--muted);
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 9px;
  flex-shrink: 0;
}

.header-actions .btn {
  border-radius: 9px;
  padding: 10px 14px;
  font-size: 13px;
  font-weight: 700;
}

.btn-primary {
  background: #3867ed;
  border-color: #3867ed;
}

.btn-primary:hover {
  background: #2855d7;
  border-color: #2855d7;
}

.filter-panel,
.content-card,
.summary-card {
  background: #fff;
  border: 1px solid #edf0f5;
  border-radius: 15px;
  box-shadow: 0 4px 18px rgba(29, 45, 77, 0.035);
}

.filter-panel {
  padding: 19px 20px 14px;
  margin-bottom: 18px;
}

.filter-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.filter-title {
  font-size: 14px;
  font-weight: 800;
}

.filter-title i {
  color: var(--blue);
  margin-right: 8px;
}

.filter-note {
  font-size: 12px;
  color: var(--muted);
}

.filters-grid {
  display: grid;
  grid-template-columns: 1.05fr 1fr 1fr 1.1fr 1.5fr;
  gap: 13px;
}

.filter-field label {
  display: block;
  font-size: 11px;
  font-weight: 700;
  color: #65718a;
  margin-bottom: 7px;
}

.filter-field .form-control,
.filter-field .form-select {
  height: 40px;
  border-color: #e4e9f1;
  border-radius: 8px;
  font-size: 12px;
  color: #293650;
  box-shadow: none;
}

.filter-field .form-control:focus,
.filter-field .form-select:focus {
  border-color: #9bb3ff;
  box-shadow: 0 0 0 3px rgba(56, 103, 237, 0.09);
}

.filter-field .form-control:disabled {
  background: #f5f7fa;
  color: #a1aabd;
}

.search-input {
  position: relative;
}

.search-input > i {
  position: absolute;
  z-index: 1;
  left: 12px;
  top: 12px;
  color: #9aa4b6;
  font-size: 13px;
}

.search-input .form-control {
  padding-left: 34px;
}

.filter-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-top: 13px;
  padding-top: 12px;
  border-top: 1px solid #f0f2f7;
  color: #8791a5;
  font-size: 11px;
}

.filter-footer .btn {
  border-radius: 7px;
  font-size: 11px;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
  margin-bottom: 18px;
}

.summary-card {
  padding: 18px 19px 16px;
  min-width: 0;
}

.summary-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.summary-label {
  font-size: 12px;
  font-weight: 700;
  color: #778299;
}

.summary-icon {
  height: 38px;
  width: 38px;
  display: grid;
  place-items: center;
  border-radius: 11px;
  font-size: 17px;
}

.summary-icon.blue {
  background: #edf2ff;
  color: #3867ed;
}

.summary-icon.green {
  background: #e8faf2;
  color: #19a56c;
}

.summary-icon.orange {
  background: #fff4e4;
  color: #e99a1a;
}

.summary-icon.purple {
  background: #f2edff;
  color: #8062e8;
}

.summary-value {
  font-size: 25px;
  font-weight: 800;
  letter-spacing: -0.7px;
  margin: 12px 0 10px;
  white-space: nowrap;
}

.summary-bottom {
  display: flex;
  align-items: center;
  gap: 7px;
  color: #98a1b2;
  font-size: 10px;
  flex-wrap: wrap;
}

.trend {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  font-weight: 800;
}

.trend.positive {
  color: #19a56c;
}

.trend.warning {
  color: #e99a1a;
}

.mini-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  display: inline-block;
}

.green-dot {
  background: #20b778;
}

.purple-dot {
  background: #8062e8;
}

.report-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.65fr) minmax(290px, 1fr);
  gap: 18px;
  margin-bottom: 18px;
}

.content-card {
  min-width: 0;
  padding: 20px;
}

.card-heading,
.table-heading {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 15px;
}

.card-heading h2,
.table-heading h2 {
  font-size: 15px;
  font-weight: 800;
  margin: 0 0 6px;
}

.card-heading p,
.table-heading p {
  font-size: 11px;
}

.chart-legend {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 11px;
  color: #7d879b;
}

.chart-legend span {
  height: 8px;
  width: 8px;
  border-radius: 50%;
  background: #4f7cff;
}

.chart-summary {
  display: flex;
  flex-direction: column;
  gap: 3px;
  margin-top: 18px;
}

.chart-summary strong {
  font-size: 24px;
  font-weight: 800;
}

.chart-summary span {
  font-size: 11px;
  color: #8c96a9;
}

.chart-wrap {
  width: 100%;
  margin-top: 9px;
}

.sales-chart {
  width: 100%;
  height: auto;
  overflow: visible;
}

.grid-lines line {
  stroke: #edf0f5;
  stroke-dasharray: 4 5;
  stroke-width: 1;
}

.axis-labels {
  fill: #98a1b2;
  font-size: 11px;
}

.chart-area {
  fill: url(#salesFill);
}

.chart-line {
  fill: none;
  stroke: #4f7cff;
  stroke-width: 3;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.chart-points circle {
  fill: #fff;
  stroke: #4f7cff;
  stroke-width: 2.5;
}

.chart-footnote {
  font-size: 10px;
  color: #98a1b2;
  background: #f8faff;
  padding: 9px 10px;
  border-radius: 8px;
  margin-top: 2px;
}

.chart-footnote i {
  color: #6487ef;
  margin-right: 5px;
}

.heading-icon {
  height: 35px;
  width: 35px;
  display: grid;
  place-items: center;
  background: #f1f4ff;
  border-radius: 10px;
  color: #5273e9;
}

.donut-layout {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 27px;
  padding: 23px 0 21px;
}

.donut-chart {
  width: 150px;
  height: 150px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  flex-shrink: 0;
  position: relative;
}

.donut-chart::before {
  content: '';
  position: absolute;
  inset: 17px;
  border-radius: 50%;
  background: white;
}

.donut-center {
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.donut-center strong {
  font-size: 26px;
  font-weight: 800;
}

.donut-center span {
  font-size: 10px;
  color: #8d97a9;
}

.donut-legend {
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 94px;
}

.donut-legend > div {
  display: grid;
  grid-template-columns: 9px 1fr auto;
  align-items: center;
  gap: 7px;
  font-size: 11px;
  color: #778299;
}

.donut-legend strong {
  color: #293650;
  font-size: 12px;
}

.legend-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.legend-dot.paid {
  background: #22b573;
}

.legend-dot.partial {
  background: #f5a524;
}

.legend-dot.due {
  background: #ef5c67;
}

.payment-total {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 11px;
  color: #7d879b;
  margin-bottom: 8px;
}

.payment-total strong {
  font-size: 13px;
  color: #202e49;
}

.collection-progress {
  height: 6px;
  border-radius: 8px;
  background: #f0f2f7;
}

.collection-progress .progress-bar {
  background: #3867ed;
  border-radius: 8px;
}

.transactions-card {
  padding: 0;
  overflow: hidden;
}

.table-heading {
  padding: 21px 21px 17px;
  align-items: center;
}

.record-count {
  background: #f1f4ff;
  color: #4d6ee6;
  border-radius: 7px;
  padding: 6px 9px;
  font-size: 10px;
  font-weight: 800;
  white-space: nowrap;
}

.sales-table {
  min-width: 850px;
}

.sales-table thead th {
  background: #f8faff;
  color: #8590a4;
  font-size: 10px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.45px;
  padding: 13px 15px;
  border-top: 1px solid #edf0f5;
  border-bottom: 1px solid #edf0f5;
  white-space: nowrap;
}

.sales-table tbody td {
  padding: 13px 15px;
  border-bottom: 1px solid #f0f2f7;
  font-size: 12px;
  color: #34415b;
}

.sales-table tbody tr:hover {
  background: #fbfcff;
}

.invoice-number {
  font-weight: 800;
  color: #4166df;
  white-space: nowrap;
}

.muted-cell {
  color: #8791a5 !important;
  white-space: nowrap;
}

.customer-cell {
  display: flex;
  align-items: center;
  gap: 9px;
  min-width: 145px;
}

.customer-avatar {
  width: 32px;
  height: 32px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  font-size: 10px;
  font-weight: 800;
  flex-shrink: 0;
}

.avatar-blue {
  background: #eaf0ff;
  color: #4a6ce4;
}

.avatar-pink {
  background: #fff0f5;
  color: #d45d91;
}

.avatar-orange {
  background: #fff3e5;
  color: #d68a28;
}

.avatar-green {
  background: #e8faf2;
  color: #20976a;
}

.avatar-purple {
  background: #f1edff;
  color: #7c62db;
}

.customer-cell strong,
.customer-cell small {
  display: block;
  white-space: nowrap;
}

.customer-cell strong {
  font-size: 11px;
  font-weight: 700;
  color: #293650;
}

.customer-cell small {
  font-size: 10px;
  color: #9aa3b3;
  margin-top: 3px;
}

.amount-cell {
  font-weight: 800;
  white-space: nowrap;
}

.paid-cell {
  color: #159b67 !important;
  white-space: nowrap;
}

.due-cell {
  color: #e05c64 !important;
  white-space: nowrap;
}

.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border-radius: 20px;
  padding: 6px 9px;
  font-size: 10px;
  font-weight: 800;
  white-space: nowrap;
}

.status-badge > span {
  height: 6px;
  width: 6px;
  border-radius: 50%;
  background: currentColor;
}

.status-paid {
  background: #e8faf2;
  color: #169a67;
}

.status-partial {
  background: #fff5e5;
  color: #d88b19;
}

.status-due {
  background: #fff0f0;
  color: #df5961;
}

.icon-btn {
  width: 31px;
  height: 31px;
  border: 1px solid #e9edf4;
  background: white;
  border-radius: 8px;
  color: #74819a;
  display: inline-grid;
  place-items: center;
  transition: 0.15s;
}

.icon-btn:hover {
  background: #eef3ff;
  border-color: #dce5ff;
  color: #3867ed;
}

.sales-table tfoot td {
  padding: 14px 15px;
  background: #fbfcfe;
  border-bottom: 0;
  font-size: 11px;
  font-weight: 800;
  color: #35425b;
  white-space: nowrap;
}

.table-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 13px 21px;
  border-top: 1px solid #edf0f5;
  color: #939caf;
  font-size: 10px;
}

.demo-tag {
  display: flex;
  align-items: center;
  gap: 6px;
}

.demo-tag i {
  font-size: 6px;
  color: #20b778;
}

.empty-state {
  padding: 48px 15px;
  text-align: center;
}

.empty-state > span {
  width: 48px;
  height: 48px;
  display: grid;
  place-items: center;
  margin: 0 auto 12px;
  border-radius: 14px;
  background: #f1f4ff;
  color: #5374e8;
  font-size: 19px;
}

.empty-state strong {
  display: block;
  font-size: 14px;
}

.empty-state p {
  font-size: 12px;
  color: #8b95a8;
  margin: 6px 0 14px;
}

.modal-backdrop-custom {
  position: fixed;
  inset: 0;
  background: rgba(20, 31, 54, 0.45);
  z-index: 1055;
  display: grid;
  place-items: center;
  padding: 20px;
}

.detail-modal {
  width: min(100%, 480px);
  max-height: 90vh;
  background: white;
  border-radius: 16px;
  box-shadow: 0 22px 70px rgba(14, 26, 51, 0.2);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.modal-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 21px 23px;
  border-bottom: 1px solid #edf0f5;
  flex-shrink: 0;
}

.modal-eyebrow {
  font-size: 9px;
  letter-spacing: 1px;
  color: #8c96a9;
  font-weight: 800;
}

.modal-head h3 {
  font-size: 19px;
  font-weight: 800;
  margin: 5px 0 0;
}

.close-btn {
  font-size: 13px;
}

.modal-body-custom {
  padding: 18px 23px;
  overflow-y: auto;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
  padding: 9px 0;
  font-size: 12px;
}

.detail-row > span:first-child {
  color: #8791a5;
}

.detail-row > strong {
  font-weight: 800;
  text-align: right;
}

.detail-divider {
  height: 1px;
  background: #edf0f5;
  margin: 8px 0;
}

.modal-footer-custom {
  display: flex;
  justify-content: flex-end;
  gap: 9px;
  padding: 15px 23px;
  border-top: 1px solid #edf0f5;
  flex-shrink: 0;
}

.modal-footer-custom .btn {
  font-size: 12px;
  border-radius: 8px;
  padding: 9px 12px;
}

@media (max-width: 1100px) {
  .filters-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .summary-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .report-grid {
    grid-template-columns: 1fr;
  }

  .donut-layout {
    justify-content: flex-start;
  }
}

@media (max-width: 650px) {
  .sales-report-page {
    padding: 16px 12px;
  }

  .page-header {
    display: block;
  }

  .page-header h1 {
    font-size: 23px;
  }

  .header-actions {
    margin-top: 16px;
  }

  .filters-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .search-field {
    grid-column: 1 / -1;
  }

  .filter-heading {
    align-items: flex-start;
    gap: 8px;
    flex-direction: column;
  }

  .filter-footer {
    align-items: flex-start;
  }

  .summary-grid {
    gap: 10px;
  }

  .summary-card {
    padding: 14px;
  }

  .summary-value {
    font-size: 20px;
  }

  .summary-icon {
    width: 33px;
    height: 33px;
  }

  .content-card {
    padding: 15px;
  }

  .transactions-card {
    padding: 0;
  }

  .donut-layout {
    gap: 18px;
  }

  .donut-chart {
    width: 130px;
    height: 130px;
  }

  .donut-chart::before {
    inset: 15px;
  }

  .table-heading {
    padding: 17px 15px;
  }

  .table-bottom {
    padding: 12px 15px;
    gap: 8px;
    flex-wrap: wrap;
  }
}

@media (max-width: 390px) {
  .filters-grid {
    grid-template-columns: 1fr;
  }

  .search-field {
    grid-column: auto;
  }

  .summary-grid {
    grid-template-columns: 1fr 1fr;
  }

  .summary-value {
    font-size: 18px;
  }

  .summary-label {
    font-size: 11px;
  }

  .donut-layout {
    flex-direction: column;
  }

  .donut-legend {
    width: 100%;
  }
}
</style>