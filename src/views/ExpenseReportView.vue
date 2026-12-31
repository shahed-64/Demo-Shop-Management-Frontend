
<template>
  <div class="app-layout">
    <!-- SIDEBAR -->
    <SidebarMenuView />

    <div class="expense-report">
      <!-- Page Header -->
      <div class="page-header">
        <div>
          <h4 class="page-title">
            <i class="bi bi-receipt me-2"></i>Expense Report
          </h4>
          <p class="page-subtitle">
            Track business expenses, categories and payment records.
          </p>
        </div>

        <button
          class="btn btn-export"
          @click="exportCSV"
          :disabled="loading || !filteredExpenses.length"
        >
          <i class="bi bi-download me-2"></i>Export CSV
        </button>
      </div>

      <!-- Filters -->
      <div class="report-card filter-card">
        <div class="row g-3 align-items-end">
          <div class="col-12 col-sm-6 col-lg-2">
            <label class="form-label">Period</label>
            <select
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
            <label class="form-label">Category</label>
            <select v-model="categoryFilter" class="form-select">
              <option value="all">All Categories</option>
              <option
                v-for="category in categories"
                :key="category"
                :value="category"
              >
                {{ category }}
              </option>
            </select>
          </div>

          <div class="col-12 col-sm-6 col-lg-2">
            <label class="form-label">Payment Method</label>
            <select v-model="methodFilter" class="form-select">
              <option value="all">All Methods</option>
              <option
                v-for="method in paymentMethods"
                :key="method"
                :value="method"
              >
                {{ method }}
              </option>
            </select>
          </div>

          <div class="col-12 col-lg-2">
            <button class="btn btn-reset w-100" @click="resetFilters">
              <i class="bi bi-arrow-counterclockwise me-1"></i>Reset
            </button>
          </div>

          <div class="col-12">
            <div class="search-box">
              <i class="bi bi-search"></i>
              <input
                v-model="search"
                type="text"
                class="form-control"
                placeholder="Search expense ID, title, category or paid to..."
              />
            </div>
          </div>
        </div>
      </div>

      <!-- Loading -->
      <div v-if="loading" class="report-card loading-state">
        <div class="spinner-border text-primary" role="status"></div>
        <p>Loading expense report...</p>
      </div>

      <!-- Error -->
      <div v-else-if="error" class="alert alert-danger">
        <i class="bi bi-exclamation-triangle me-2"></i>
        {{ error }}
        <button class="btn btn-sm btn-outline-danger ms-3" @click="fetchExpenses">
          Retry
        </button>
      </div>

      <template v-else>
        <!-- Summary Cards -->
        <div class="row g-3 summary-row">
          <div class="col-12 col-sm-6 col-xl-3">
            <div class="summary-card">
              <div class="summary-top">
                <div>
                  <p class="summary-label">Total Expenses</p>
                  <h3>{{ money(summary.total) }}</h3>
                </div>
                <div class="summary-icon icon-blue">
                  <i class="bi bi-wallet2"></i>
                </div>
              </div>
              <div class="summary-footer">
                <span>Expense amount</span>
                <span class="summary-badge blue-badge">
                  {{ filteredExpenses.length }} records
                </span>
              </div>
            </div>
          </div>

          <div class="col-12 col-sm-6 col-xl-3">
            <div class="summary-card">
              <div class="summary-top">
                <div>
                  <p class="summary-label">This Month</p>
                  <h3>{{ money(monthlyTotal) }}</h3>
                </div>
                <div class="summary-icon icon-purple">
                  <i class="bi bi-calendar-month"></i>
                </div>
              </div>
              <div class="summary-footer">
                <span>Current month expenses</span>
                <span class="summary-badge purple-badge">Monthly</span>
              </div>
            </div>
          </div>

          <div class="col-12 col-sm-6 col-xl-3">
            <div class="summary-card">
              <div class="summary-top">
                <div>
                  <p class="summary-label">Highest Category</p>
                  <h3 class="category-total">
                    {{ highestCategory ? highestCategory.name : '—' }}
                  </h3>
                </div>
                <div class="summary-icon icon-orange">
                  <i class="bi bi-bar-chart-line"></i>
                </div>
              </div>
              <div class="summary-footer">
                <span>By expense amount</span>
                <span class="summary-badge orange-badge">
                  {{ money(highestCategory?.amount || 0) }}
                </span>
              </div>
            </div>
          </div>

          <div class="col-12 col-sm-6 col-xl-3">
            <div class="summary-card">
              <div class="summary-top">
                <div>
                  <p class="summary-label">Average Expense</p>
                  <h3>{{ money(averageExpense) }}</h3>
                </div>
                <div class="summary-icon icon-green">
                  <i class="bi bi-calculator"></i>
                </div>
              </div>
              <div class="summary-footer">
                <span>Per expense record</span>
                <span class="summary-badge green-badge">Average</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Charts -->
        <div class="row g-3 chart-row">
          <div class="col-12 col-xl-7">
            <div class="report-card chart-card">
              <div class="card-heading">
                <div>
                  <h5>Expense Trend</h5>
                  <p>Expense amount by date</p>
                </div>
                <span class="chart-tag">
                  <span class="legend-dot blue-dot"></span>
                  Expenses
                </span>
              </div>

              <div class="chart-container">
                <svg
                  viewBox="0 0 700 260"
                  preserveAspectRatio="xMidYMid meet"
                  class="expense-chart"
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

                  <path
                    v-if="trendPoints.length > 1"
                    :d="trendAreaPath"
                    fill="#4f7df3"
                    fill-opacity="0.10"
                  />

                  <polyline
                    v-if="trendPoints.length > 1"
                    :points="trendPolyline"
                    fill="none"
                    stroke="#4f7df3"
                    stroke-width="3"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />

                  <g v-for="point in trendPoints" :key="point.date">
                    <circle
                      :cx="point.x"
                      :cy="point.y"
                      r="4"
                      fill="#fff"
                      stroke="#4f7df3"
                      stroke-width="2.5"
                    />
                    <text
                      :x="point.x"
                      y="244"
                      text-anchor="middle"
                      font-size="10"
                      fill="#737d90"
                    >
                      {{ point.label }}
                    </text>
                  </g>
                </svg>
              </div>

              <p class="chart-note">
                <i class="bi bi-info-circle me-1"></i>
                Chart is calculated from actual expense records.
              </p>
            </div>
          </div>

          <div class="col-12 col-xl-5">
            <div class="report-card category-card">
              <div class="card-heading">
                <div>
                  <h5>Expenses by Category</h5>
                  <p>Category-wise spending breakdown</p>
                </div>
                <i class="bi bi-pie-chart chart-heading-icon"></i>
              </div>

              <div v-if="categoryBreakdown.length" class="category-list">
                <div
                  v-for="(item, index) in categoryBreakdown"
                  :key="item.name"
                  class="category-item"
                >
                  <div class="category-item-top">
                    <div class="category-name-wrap">
                      <span
                        class="category-color"
                        :style="{ background: categoryColors[index % categoryColors.length] }"
                      ></span>
                      <span class="category-name">{{ item.name }}</span>
                    </div>
                    <strong>{{ money(item.amount) }}</strong>
                  </div>

                  <div class="progress category-progress">
                    <div
                      class="progress-bar"
                      :style="{
                        width: `${item.percentage}%`,
                        background: categoryColors[index % categoryColors.length],
                      }"
                    ></div>
                  </div>

                  <div class="category-percentage">
                    {{ item.percentage }}% of expenses
                  </div>
                </div>
              </div>

              <div v-else class="empty-chart">
                No expense category data available.
              </div>
            </div>
          </div>
        </div>

        <!-- Expense Table -->
        <div class="report-card table-card">
          <div class="table-header">
            <div>
              <h5>Expense Transactions</h5>
              <p>Review expense records and payment details.</p>
            </div>

            <span class="record-count">
              {{ filteredExpenses.length }} Records
            </span>
          </div>

          <div class="table-responsive">
            <table class="table expense-table align-middle">
              <thead>
                <tr>
                  <th>Expense ID</th>
                  <th>Date</th>
                  <th>Expense Details</th>
                  <th>Category</th>
                  <th>Paid To</th>
                  <th>Method</th>
                  <th class="text-end">Amount</th>
                  <th class="text-center">Action</th>
                </tr>
              </thead>

              <tbody>
                <tr v-for="expense in filteredExpenses" :key="expense.id">
                  <td>
                    <span class="expense-id">{{ expense.expenseId }}</span>
                  </td>

                  <td class="date-cell">{{ formatDate(expense.date) }}</td>

                  <td>
                    <div class="expense-title">{{ expense.title }}</div>
                    <div class="expense-description">
                      {{ expense.description }}
                    </div>
                  </td>

                  <td>
                    <span class="category-tag">{{ expense.category }}</span>
                  </td>

                  <td class="paid-to">{{ expense.paidTo || '—' }}</td>

                  <td>
                    <span class="method-badge" :class="methodClass(expense.method)">
                      <i :class="methodIcon(expense.method)"></i>
                      {{ expense.method }}
                    </span>
                  </td>

                  <td class="text-end amount-cell">
                    {{ money(expense.amount) }}
                  </td>

                  <td class="text-center">
                    <button
                      class="action-btn"
                      title="View expense details"
                      @click="selectedExpense = expense"
                    >
                      <i class="bi bi-eye"></i>
                    </button>
                  </td>
                </tr>

                <tr v-if="filteredExpenses.length === 0">
                  <td colspan="8" class="empty-state">
                    <i class="bi bi-inbox"></i>
                    <h6>No expense records found</h6>
                    <p>Try changing the date range or search criteria.</p>
                  </td>
                </tr>
              </tbody>

              <tfoot v-if="filteredExpenses.length">
                <tr>
                  <td colspan="6" class="text-end">Total Expenses</td>
                  <td class="text-end">{{ money(summary.total) }}</td>
                  <td></td>
                </tr>
              </tfoot>
            </table>
          </div>

          <div class="table-footer">
            <span>Showing {{ filteredExpenses.length }} expense records</span>
            <button class="btn btn-sm btn-light" @click="resetFilters">
              <i class="bi bi-arrow-counterclockwise me-1"></i>Reset Filters
            </button>
          </div>
        </div>
      </template>
      <!-- EXPENSE TREND CHART -->
     <div class="report-card expense-trend-card">
      <div class="report-card-header">
        <div>
          <h5>Expense Trend</h5>
          <p>Track your expenses over the selected period.</p>
        </div>
        <span class="trend-badge">
          <i class="bi bi-graph-up"></i> Spending Trend
        </span>
      </div>

      <div v-if="trendData.length" class="trend-chart">
        <svg
          viewBox="0 0 900 280"
          preserveAspectRatio="none"
          class="trend-svg"
        >
          <defs>
            <linearGradient id="expenseTrendFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#2563eb" stop-opacity=".20" />
              <stop offset="100%" stop-color="#2563eb" stop-opacity="0" />
            </linearGradient>
          </defs>

          <g v-for="i in 5" :key="i">
            <line
              x1="55"
              :y1="20 + (i - 1) * 52"
              x2="880"
              :y2="20 + (i - 1) * 52"
              stroke="#e5e7eb"
              stroke-dasharray="4 5"
            />
          </g>

          <polygon
            :points="trendAreaPoints"
            fill="url(#expenseTrendFill)"
          />

          <polyline
            :points="trendLinePoints"
            fill="none"
            stroke="#2563eb"
            stroke-width="3"
            stroke-linecap="round"
            stroke-linejoin="round"
          />

          <g v-for="(point, index) in trendPoints" :key="index">
            <circle
              :cx="point.x"
              :cy="point.y"
              r="5"
              fill="#2563eb"
              stroke="#fff"
              stroke-width="2"
            />
          </g>
        </svg>

        <div class="trend-labels">
          <span v-for="(item, index) in trendData" :key="index">
            {{ item.label }}
          </span>
        </div>
      </div>

      <div v-else class="trend-empty">
        No expense data available for this period.
      </div>
     </div>
      <!-- Expense Details Modal -->
      <div
        v-if="selectedExpense"
        class="modal-backdrop-custom"
        @click.self="selectedExpense = null"
      >
        <div class="expense-modal">
          <div class="modal-heading">
            <div>
              <h5>Expense Details</h5>
              <p>{{ selectedExpense.expenseId }}</p>
            </div>

            <button class="modal-close" @click="selectedExpense = null">
              <i class="bi bi-x-lg"></i>
            </button>
          </div>

          <div class="modal-body-content">
            <div class="detail-grid">
              <div>
                <span>Expense Title</span>
                <strong>{{ selectedExpense.title }}</strong>
              </div>
              <div>
                <span>Expense Date</span>
                <strong>{{ formatDate(selectedExpense.date) }}</strong>
              </div>
              <div>
                <span>Category</span>
                <strong>{{ selectedExpense.category }}</strong>
              </div>
              <div>
                <span>Paid To</span>
                <strong>{{ selectedExpense.paidTo || '—' }}</strong>
              </div>
              <div>
                <span>Payment Method</span>
                <strong>{{ selectedExpense.method }}</strong>
              </div>
              <div>
                <span>Recorded By</span>
                <strong>{{ selectedExpense.recordedBy || '—' }}</strong>
              </div>
            </div>

            <div class="modal-amount">
              <span>Expense Amount</span>
              <strong>{{ money(selectedExpense.amount) }}</strong>
            </div>

            <div class="description-box">
              <span>Description</span>
              <p>
                {{ selectedExpense.description || 'No description provided.' }}
              </p>
            </div>
          </div>

          <div class="modal-footer-custom">
            <button class="btn btn-light" @click="selectedExpense = null">
              Close
            </button>
            <button class="btn btn-export" @click="exportSingle(selectedExpense)">
              <i class="bi bi-download me-1"></i>Export Row
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>



<script setup>
import { computed, onMounted, ref } from 'vue'
import SidebarMenuView from './SidebarMenuView.vue'
import api from '@/services/api'

const today = new Date()

function toISO(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function startOfWeek(date) {
  const result = new Date(date)
  const day = result.getDay()
  result.setDate(result.getDate() - (day === 0 ? 6 : day - 1))
  return result
}

// Default Filter: This Year
const period = ref('year')
const fromDate = ref(toISO(new Date(today.getFullYear(), 0, 1)))
const toDate = ref(toISO(today))

const categoryFilter = ref('all')
const methodFilter = ref('all')
const search = ref('')
const selectedExpense = ref(null)

const loading = ref(false)
const error = ref('')

const expenses = ref([])
const apiSummary = ref({})
const apiCategorySummary = ref([])
const apiTrend = ref([])

const categoryColors = [
  '#4f7df3',
  '#22b573',
  '#f5a623',
  '#8958db',
  '#ef6262',
  '#18a6b7',
]

/*
|--------------------------------------------------------------------------
| Load Expense Report
|--------------------------------------------------------------------------
*/

function mapExpense(item) {
  return {
    id: item.id,
    expenseId: item.expense_no || `EXP-${item.id}`,
    date: item.expense_date
      ? String(item.expense_date).substring(0, 10)
      : '',
    title: item.title || '',
    description: item.description || '',
    category: item.category?.name || 'Uncategorized',
    categoryId: item.expense_category_id,
    paidTo: item.paid_to || '',
    method: item.payment_method || '',
    amount: Number(item.amount || 0),
    recordedBy: item.recorded_by || '—',
  }
}

async function fetchExpenses() {
  loading.value = true
  error.value = ''

  try {
    const params = {
      from_date: fromDate.value || undefined,
      to_date: toDate.value || undefined,
      category_id:
        categoryFilter.value !== 'all'
          ? expenses.value.find(
              (item) => item.category === categoryFilter.value,
            )?.categoryId
          : undefined,
      payment_method:
        methodFilter.value !== 'all'
          ? methodFilter.value
          : undefined,
      search: search.value.trim() || undefined,
    }

    const response = await api.get('/expenses', { params })
    const data = response.data

    expenses.value = (data.expenses || []).map(mapExpense)
    apiSummary.value = data.summary || {}
    apiCategorySummary.value = data.category_summary || []
    apiTrend.value = data.trend || []
  } catch (err) {
    console.error('Expense report loading error:', err)

    error.value =
      err.response?.data?.message ||
      'Unable to load expense report. Please try again.'
  } finally {
    loading.value = false
  }
}

onMounted(fetchExpenses)

/*
|--------------------------------------------------------------------------
| Filtered Expenses
|--------------------------------------------------------------------------
*/

const categories = computed(() => {
  return [
    ...new Set(
      expenses.value.map((expense) => expense.category),
    ),
  ].sort()
})

const paymentMethods = computed(() => {
  return [
    ...new Set(
      expenses.value
        .map((expense) => expense.method)
        .filter(Boolean),
    ),
  ].sort()
})

const filteredExpenses = computed(() => {
  const query = search.value.trim().toLowerCase()

  return expenses.value.filter((expense) => {
    const matchesDate =
      (!fromDate.value || expense.date >= fromDate.value) &&
      (!toDate.value || expense.date <= toDate.value)

    const matchesCategory =
      categoryFilter.value === 'all' ||
      expense.category === categoryFilter.value

    const matchesMethod =
      methodFilter.value === 'all' ||
      expense.method === methodFilter.value

    const matchesSearch =
      !query ||
      expense.expenseId.toLowerCase().includes(query) ||
      expense.title.toLowerCase().includes(query) ||
      expense.category.toLowerCase().includes(query) ||
      expense.paidTo.toLowerCase().includes(query) ||
      expense.description.toLowerCase().includes(query)

    return matchesDate && matchesCategory && matchesMethod && matchesSearch
  })
})

/*
|--------------------------------------------------------------------------
| Summary
|--------------------------------------------------------------------------
*/

const summary = computed(() => ({
  total: filteredExpenses.value.reduce(
    (sum, expense) => sum + expense.amount,
    0,
  ),
}))

const monthlyTotal = computed(() => {
  return Number(apiSummary.value.this_month || 0)
})

const averageExpense = computed(() => {
  if (!filteredExpenses.value.length) return 0

  return summary.value.total / filteredExpenses.value.length
})

/*
|--------------------------------------------------------------------------
| Category Breakdown
|--------------------------------------------------------------------------
*/

const categoryBreakdown = computed(() => {
  const totals = new Map()

  filteredExpenses.value.forEach((expense) => {
    totals.set(
      expense.category,
      (totals.get(expense.category) || 0) + expense.amount,
    )
  })

  const items = [...totals.entries()]
    .map(([name, amount]) => ({ name, amount }))
    .sort((a, b) => b.amount - a.amount)

  const total = summary.value.total

  return items.map((item) => ({
    ...item,
    percentage: total
      ? Math.round((item.amount / total) * 100)
      : 0,
  }))
})

const highestCategory = computed(() => {
  return categoryBreakdown.value[0] || null
})

/*
|--------------------------------------------------------------------------
| Expense Trend Chart - API Data
|--------------------------------------------------------------------------
*/

const trendData = computed(() => {
  return apiTrend.value
    .map((item) => {
      const date = String(item.date || '').substring(0, 10)

      return {
        date,
        label: date
          ? new Date(`${date}T12:00:00`).toLocaleDateString('en-US', {
              day: '2-digit',
              month: 'short',
            })
          : '',
        amount: Number(item.total_amount || 0),
      }
    })
    .filter((item) => item.date)
    .slice(-7)
})

const maxTrendValue = computed(() =>
  Math.max(1, ...trendData.value.map((item) => item.amount)),
)

const chartGrid = computed(() =>
  Array.from({ length: 5 }, (_, index) => {
    const value = Math.round(
      (maxTrendValue.value * (4 - index)) / 4,
    )

    return {
      y: 25 + index * 48,
      label:
        value >= 1000
          ? `${(value / 1000).toFixed(1)}k`
          : String(value),
    }
  }),
)

const trendPoints = computed(() => {
  const data = trendData.value

  if (!data.length) return []

  const maxAmount = Math.max(
    ...data.map(item => item.amount),
    1
  )

  const chartWidth = 600
  const chartHeight = 180
  const startX = 60
  const startY = 37

  return data.map((item, index) => ({
    ...item,

    x: data.length === 1
      ? 360
      : startX + (index * chartWidth) / (data.length - 1),

    y: startY + chartHeight -
      (item.amount / maxAmount) * chartHeight,
  }))
})

const trendPolyline = computed(() =>
  trendPoints.value
    .map((point) => `${point.x},${point.y}`)
    .join(' '),
)

const trendAreaPath = computed(() => {
  const points = trendPoints.value

  if (!points.length) return ''

  return `M ${points[0].x} 217 L ${points
    .map((point) => `${point.x} ${point.y}`)
    .join(' L ')} L ${points[points.length - 1].x} 217 Z`
})

/*
|--------------------------------------------------------------------------
| Money & Date
|--------------------------------------------------------------------------
*/

function money(value) {
  return new Intl.NumberFormat('en-BD', {
    style: 'currency',
    currency: 'BDT',
    maximumFractionDigits: 0,
  }).format(value || 0)
}

function formatDate(date) {
  if (!date) return '—'

  return new Date(`${date}T12:00:00`).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

/*
|--------------------------------------------------------------------------
| Period Filters
|--------------------------------------------------------------------------
*/

function applyPeriod() {
  const now = new Date()

  if (period.value === 'today') {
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

  if (period.value !== 'custom') {
    fetchExpenses()
  }
}

function resetFilters() {
  period.value = 'year'
  categoryFilter.value = 'all'
  methodFilter.value = 'all'
  search.value = ''
  applyPeriod()
}

/*
|--------------------------------------------------------------------------
| Payment Method
|--------------------------------------------------------------------------
*/

function methodClass(method) {
  const value = String(method || '').toLowerCase()

  if (value === 'cash') return 'method-cash'
  if (value === 'bank') return 'method-bank'

  return 'method-mobile'
}

function methodIcon(method) {
  const value = String(method || '').toLowerCase()

  if (value === 'cash') return 'bi bi-cash'
  if (value === 'bank') return 'bi bi-bank'

  return 'bi bi-phone'
}

/*
|--------------------------------------------------------------------------
| CSV Export
|--------------------------------------------------------------------------
*/

function csvEscape(value) {
  return `"${String(value ?? '').replace(/"/g, '""')}"`
}

function downloadCSV(rows, filename) {
  const headers = [
    'Expense ID',
    'Date',
    'Title',
    'Description',
    'Category',
    'Paid To',
    'Payment Method',
    'Amount',
    'Recorded By',
  ]

  const content = [
    headers,
    ...rows.map((expense) => [
      expense.expenseId,
      expense.date,
      expense.title,
      expense.description,
      expense.category,
      expense.paidTo,
      expense.method,
      expense.amount,
      expense.recordedBy,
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
    filteredExpenses.value,
    'expense-report.csv',
  )
}

function exportSingle(expense) {
  downloadCSV(
    [expense],
    `${expense.expenseId}.csv`,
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

.expense-report {
  width: 100%;
  min-width: 0;
  padding-bottom: 24px;
  color: #202938;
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
  color: #202938;
  font-size: 23px;
  font-weight: 750;
  letter-spacing: -0.5px;
}

.page-title i {
  color: #4f7df3;
}

.page-subtitle {
  margin: 0;
  color: #8791a2;
  font-size: 13px;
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
  margin-bottom: 7px;
  color: #596579;
  font-size: 12px;
  font-weight: 650;
}

.form-control,
.form-select {
  min-height: 42px;
  border: 1px solid #e3e8f0;
  border-radius: 8px;
  color: #344054;
  font-size: 13px;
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
}

.search-box .form-control {
  padding-left: 35px;
}

.btn-export {
  padding: 10px 15px;
  border: 1px solid #426fe8;
  border-radius: 9px;
  background: #4f7df3;
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
}

.btn-export:hover {
  background: #3e68d3;
  color: #fff;
}

.btn-export:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-reset {
  min-height: 42px;
  border: 1px solid #e3e8f0;
  border-radius: 8px;
  background: #fff;
  color: #596579;
  font-size: 12px;
}

.btn-reset:hover {
  background: #f6f8fc;
}

.loading-state {
  display: flex;
  min-height: 180px;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
}

.loading-state p {
  margin: 0;
  color: #8791a2;
  font-size: 13px;
}

.summary-row,
.chart-row {
  margin-bottom: 20px;
}

.summary-card {
  height: 100%;
  padding: 19px;
}

.summary-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.summary-label {
  margin: 0 0 10px;
  color: #828da0;
  font-size: 12px;
}

.summary-top h3 {
  margin: 0;
  color: #202938;
  font-size: clamp(19px, 2vw, 25px);
  font-weight: 750;
  letter-spacing: -0.6px;
  overflow-wrap: anywhere;
}

.summary-top h3.category-total {
  max-width: 175px;
  font-size: 17px;
  line-height: 1.4;
}

.summary-icon {
  display: flex;
  flex: 0 0 47px;
  align-items: center;
  justify-content: center;
  width: 47px;
  height: 47px;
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

.icon-purple {
  background: #f3edff;
  color: #8958db;
}

.icon-orange {
  background: #fff4e4;
  color: #e99a19;
}

.summary-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 20px;
  padding-top: 13px;
  border-top: 1px solid #f0f2f6;
  color: #8a94a6;
  font-size: 11px;
}

.summary-badge {
  padding: 4px 7px;
  border-radius: 5px;
  font-weight: 650;
}

.blue-badge {
  background: #edf3ff;
  color: #426fe8;
}

.green-badge {
  background: #e9f9f1;
  color: #15965b;
}

.purple-badge {
  background: #f3edff;
  color: #8052cc;
}

.orange-badge {
  background: #fff4e4;
  color: #bd790e;
}

.chart-card,
.category-card {
  height: 100%;
  padding: 21px;
}

.card-heading,
.table-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.card-heading h5,
.table-header h5 {
  margin: 0 0 6px;
  color: #263247;
  font-size: 15px;
  font-weight: 750;
}

.card-heading p,
.table-header p {
  margin: 0;
  color: #8a94a6;
  font-size: 12px;
}

.chart-heading-icon {
  color: #9aa6ba;
  font-size: 19px;
}

.chart-tag {
  display: flex;
  align-items: center;
  gap: 7px;
  color: #737d90;
  font-size: 11px;
}

.legend-dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.blue-dot {
  background: #4f7df3;
}

.chart-container {
  width: 100%;
  margin-top: 18px;
  overflow: hidden;
}

.expense-chart {
  display: block;
  width: 100%;
  height: auto;
}

.chart-note {
  margin: 9px 0 0;
  color: #8a94a6;
  font-size: 11px;
}

.category-list {
  display: flex;
  flex-direction: column;
  gap: 19px;
  margin-top: 26px;
}

.category-item-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  margin-bottom: 9px;
}

.category-name-wrap {
  display: flex;
  align-items: center;
  gap: 9px;
  min-width: 0;
}

.category-color {
  width: 9px;
  height: 9px;
  flex: 0 0 9px;
  border-radius: 3px;
}

.category-name {
  color: #596579;
  font-size: 12px;
  overflow-wrap: anywhere;
}

.category-item-top strong {
  color: #344054;
  font-size: 12px;
  white-space: nowrap;
}

.category-progress {
  height: 7px;
  border-radius: 10px;
  background: #eef1f6;
  overflow: hidden;
}

.category-progress .progress-bar {
  border-radius: 10px;
  transition: width 0.3s ease;
}

.category-percentage {
  margin-top: 5px;
  color: #98a2b3;
  font-size: 10px;
  text-align: right;
}

.empty-chart {
  padding: 40px 0;
  color: #98a2b3;
  font-size: 12px;
  text-align: center;
}

.table-card {
  overflow: hidden;
}

.table-header {
  align-items: center;
  padding: 21px 21px 17px;
}

.record-count {
  padding: 6px 10px;
  border-radius: 6px;
  background: #edf3ff;
  color: #426fe8;
  font-size: 11px;
  font-weight: 650;
  white-space: nowrap;
}

.expense-table {
  margin-bottom: 0;
  white-space: nowrap;
}

.expense-table thead th {
  padding: 13px 15px;
  border-top: 1px solid #edf0f5;
  border-bottom: 1px solid #edf0f5;
  background: #f8f9fc;
  color: #7c8799;
  font-size: 11px;
  font-weight: 700;
}

.expense-table tbody td {
  padding: 14px 15px;
  border-bottom: 1px solid #f0f2f6;
  color: #475467;
  font-size: 12px;
}

.expense-table tbody tr:hover {
  background: #fbfcff;
}

.expense-id {
  color: #426fe8;
  font-weight: 700;
}

.date-cell {
  color: #7c8799 !important;
}

.expense-title {
  color: #344054;
  font-weight: 650;
}

.expense-description {
  max-width: 230px;
  margin-top: 4px;
  overflow: hidden;
  color: #98a2b3;
  font-size: 10px;
  text-overflow: ellipsis;
}

.category-tag {
  display: inline-block;
  padding: 5px 8px;
  border-radius: 5px;
  background: #f2f4f8;
  color: #596579;
  font-size: 10px;
}

.paid-to {
  color: #596579 !important;
}

.method-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 8px;
  border-radius: 5px;
  font-size: 10px;
  font-weight: 650;
}

.method-cash {
  background: #e9f9f1;
  color: #15965b;
}

.method-bank {
  background: #edf3ff;
  color: #426fe8;
}

.method-mobile {
  background: #f3edff;
  color: #8052cc;
}

.amount-cell {
  color: #263247 !important;
  font-weight: 750;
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
  border-color: #d7e2ff;
  background: #edf3ff;
  color: #426fe8;
}

.expense-table tfoot td {
  padding: 15px;
  border-top: 1px solid #edf0f5;
  background: #f8f9fc;
  color: #344054;
  font-size: 12px;
  font-weight: 750;
}

.empty-state {
  padding: 45px 15px !important;
  text-align: center;
  color: #98a2b3 !important;
  white-space: normal;
}

.empty-state > i {
  display: block;
  margin-bottom: 10px;
  font-size: 32px;
}

.empty-state h6 {
  color: #475467;
  font-weight: 700;
}

.empty-state p {
  margin: 0;
  font-size: 12px;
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

.expense-modal {
  width: 100%;
  max-width: 560px;
  max-height: 90vh;
  overflow-y: auto;
  border-radius: 15px;
  background: #fff;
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

.detail-grid span {
  color: #8a94a6;
  font-size: 11px;
}

.detail-grid strong {
  color: #344054;
  font-size: 12px;
  overflow-wrap: anywhere;
}

.modal-amount {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-top: 23px;
  padding: 16px;
  border-radius: 10px;
  background: #edf3ff;
}

.modal-amount span {
  color: #596579;
  font-size: 12px;
}

.modal-amount strong {
  color: #315fd0;
  font-size: 19px;
}

.description-box {
  margin-top: 20px;
}

.description-box span {
  color: #8a94a6;
  font-size: 11px;
}

.description-box p {
  margin: 7px 0 0;
  color: #475467;
  font-size: 12px;
  line-height: 1.7;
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
    max-width: 250px;
    line-height: 1.6;
  }

  .btn-export {
    padding: 9px 11px;
    font-size: 12px;
  }

  .filter-card,
  .chart-card,
  .category-card {
    padding: 15px;
  }

  .summary-card {
    padding: 15px;
  }

  .summary-footer {
    margin-top: 15px;
  }

  .table-header,
  .table-footer {
    padding-right: 15px;
    padding-left: 15px;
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

  .table-footer {
    flex-direction: column;
    align-items: flex-start;
  }
}

</style>
