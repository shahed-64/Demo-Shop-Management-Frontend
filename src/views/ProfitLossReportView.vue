<template>
  <div class="app-layout">
    <!-- SIDEBAR -->
    <SidebarMenuView />

    <div class="profit-loss-page">
      <!-- Page Header -->
      <div class="page-header">
        <div>
          <h2>Profit & Loss Report</h2>
          <p>Analyze your shop's revenue, cost, expenses and net profit.</p>
        </div>

        <button
          class="btn btn-outline-primary"
          @click="exportCSV"
          :disabled="loading"
        >
          <i class="bi bi-download me-2"></i>Export CSV
        </button>
      </div>

      <!-- Filters -->
      <div class="filter-card">
        <div class="filter-heading">
          <div>
            <i class="bi bi-funnel me-2"></i>
            <strong>Report Filters</strong>
          </div>
          <button class="btn btn-sm btn-light" @click="resetFilters">
            <i class="bi bi-arrow-counterclockwise me-1"></i>Reset
          </button>
        </div>

        <div class="row g-3 mt-1">
          <div class="col-12 col-sm-6 col-lg-3">
            <label class="form-label">Report Period</label>
            <select v-model="period" class="form-select" @change="applyPeriod">
              <option value="today">Today</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
              <option value="lastMonth">Last Month</option>
              <option value="year">This Year</option>
              <option value="custom">Custom Range</option>
            </select>
          </div>

          <div class="col-12 col-sm-6 col-lg-3">
            <label class="form-label">From Date</label>
            <input
              v-model="fromDate"
              type="date"
              class="form-control"
              :disabled="period !== 'custom'"
            />
          </div>

          <div class="col-12 col-sm-6 col-lg-3">
            <label class="form-label">To Date</label>
            <input
              v-model="toDate"
              type="date"
              class="form-control"
              :disabled="period !== 'custom'"
            />
          </div>

          <div class="col-12 col-sm-6 col-lg-3 d-flex align-items-end">
            <button
              class="btn btn-primary w-100"
              @click="generateReport"
              :disabled="loading"
            >
              <i class="bi bi-bar-chart-line me-2"></i>
              {{ loading ? 'Loading...' : 'Generate Report' }}
            </button>
          </div>
        </div>
      </div>

      <!-- Loading -->
      <div v-if="loading" class="alert alert-info">
        <span class="spinner-border spinner-border-sm me-2"></span>
        Loading Profit & Loss report...
      </div>

      <!-- Error -->
      <div v-if="errorMessage" class="alert alert-danger d-flex justify-content-between align-items-center">
        <span>
          <i class="bi bi-exclamation-triangle me-2"></i>
          {{ errorMessage }}
        </span>
        <button class="btn btn-sm btn-outline-danger" @click="fetchReportData">
          Retry
        </button>
      </div>

      <!-- Summary Cards -->
      <div class="summary-grid">
        <div class="summary-card revenue-card">
          <div class="summary-top">
            <div class="summary-icon">
              <i class="bi bi-cash-stack"></i>
            </div>
            <span class="summary-label">Total Revenue</span>
          </div>
          <h3>{{ money(report.totalRevenue) }}</h3>
          <p><i class="bi bi-graph-up-arrow me-1"></i>Sales income</p>
        </div>

        <div class="summary-card cost-card">
          <div class="summary-top">
            <div class="summary-icon">
              <i class="bi bi-box-seam"></i>
            </div>
            <span class="summary-label">Cost of Goods Sold</span>
          </div>
          <h3>{{ money(report.totalCost) }}</h3>
          <p><i class="bi bi-receipt me-1"></i>Product cost</p>
        </div>

        <div class="summary-card gross-card">
          <div class="summary-top">
            <div class="summary-icon">
              <i class="bi bi-calculator"></i>
            </div>
            <span class="summary-label">Gross Profit</span>
          </div>
          <h3>{{ money(report.grossProfit) }}</h3>
          <p>{{ report.grossMargin.toFixed(1) }}% gross margin</p>
        </div>

        <div
          class="summary-card net-card"
          :class="report.netProfit < 0 ? 'loss-card' : ''"
        >
          <div class="summary-top">
            <div class="summary-icon">
              <i class="bi bi-graph-up"></i>
            </div>
            <span class="summary-label">Net Profit / Loss</span>
          </div>
          <h3>{{ money(report.netProfit) }}</h3>
          <p>
            <i
              :class="report.netProfit >= 0
                ? 'bi bi-check-circle me-1'
                : 'bi bi-exclamation-circle me-1'"
            ></i>
            {{ report.netProfit >= 0 ? 'Net profit' : 'Net loss' }}
          </p>
        </div>
      </div>

      <!-- Main Report -->
      <div class="report-layout">
        <!-- Income Statement -->
        <div class="report-card income-statement">
          <div class="card-heading">
            <div>
              <h5>Income Statement</h5>
              <p>Financial summary for the selected period</p>
            </div>
            <div class="heading-icon">
              <i class="bi bi-file-earmark-spreadsheet"></i>
            </div>
          </div>

          <div class="statement-section">
            <div class="statement-section-title">
              <i class="bi bi-arrow-down-left-circle me-2"></i>Revenue
            </div>

            <div class="statement-row">
              <span>Gross Sales</span>
              <strong>{{ money(report.grossSales) }}</strong>
            </div>

            <div class="statement-row">
              <span>Sales Returns</span>
              <strong class="negative-value">
                - {{ money(report.salesReturns) }}
              </strong>
            </div>

            <div class="statement-row subtotal">
              <span>Net Revenue</span>
              <strong>{{ money(report.totalRevenue) }}</strong>
            </div>
          </div>

          <div class="statement-section">
            <div class="statement-section-title">
              <i class="bi bi-box-seam me-2"></i>Cost of Goods Sold
            </div>

            <div class="statement-row">
              <span>Product Purchase Cost</span>
              <strong>{{ money(report.totalCost) }}</strong>
            </div>

            <div class="statement-row subtotal">
              <span>Gross Profit</span>
              <strong :class="report.grossProfit >= 0 ? 'positive-value' : 'negative-value'">
                {{ money(report.grossProfit) }}
              </strong>
            </div>
          </div>

          <div class="statement-section">
            <div class="statement-section-title">
              <i class="bi bi-receipt me-2"></i>Operating Expenses
            </div>

            <div
              v-for="expense in report.expenseBreakdown"
              :key="expense.category"
              class="statement-row"
            >
              <span>{{ expense.category }}</span>
              <strong>{{ money(expense.amount) }}</strong>
            </div>

            <div v-if="!report.expenseBreakdown.length" class="empty-expenses">
              No expenses for this period.
            </div>

            <div class="statement-row subtotal">
              <span>Total Expenses</span>
              <strong>{{ money(report.totalExpenses) }}</strong>
            </div>
          </div>

          <div class="net-result" :class="report.netProfit < 0 ? 'net-loss' : ''">
            <div>
              <span>NET PROFIT / LOSS</span>
              <small>After deducting all expenses</small>
            </div>
            <strong>{{ money(report.netProfit) }}</strong>
          </div>
        </div>

        <!-- Profit Analysis -->
        <div class="right-column">
          <div class="report-card">
            <div class="card-heading">
              <div>
                <h5>Profit Analysis</h5>
                <p>How your revenue is distributed</p>
              </div>
              <div class="heading-icon">
                <i class="bi bi-pie-chart"></i>
              </div>
            </div>

            <div class="analysis-chart">
              <svg viewBox="0 0 220 220" class="donut-chart">
                <circle
                  cx="110"
                  cy="110"
                  r="76"
                  fill="none"
                  stroke="#edf0f5"
                  stroke-width="25"
                />

                <circle
                  v-if="report.totalRevenue > 0"
                  cx="110"
                  cy="110"
                  r="76"
                  fill="none"
                  stroke="#2563eb"
                  stroke-width="25"
                  :stroke-dasharray="`${Math.max(0, report.revenueRatio) * 477.52} 477.52`"
                  transform="rotate(-90 110 110)"
                  stroke-linecap="butt"
                />

                <circle
                  v-if="report.totalRevenue > 0 && report.totalCost > 0"
                  cx="110"
                  cy="110"
                  r="76"
                  fill="none"
                  stroke="#f59e0b"
                  stroke-width="25"
                  :stroke-dasharray="`${Math.min(1, report.costRatio) * 477.52} 477.52`"
                  :stroke-dashoffset="-Math.max(0, report.revenueRatio) * 477.52"
                  transform="rotate(-90 110 110)"
                  stroke-linecap="butt"
                />

                <text x="110" y="103" text-anchor="middle" class="donut-label">
                  Net Profit
                </text>
                <text x="110" y="126" text-anchor="middle" class="donut-value">
                  {{ compactMoney(report.netProfit) }}
                </text>
              </svg>
            </div>

            <div class="chart-legend">
              <div class="legend-item">
                <span class="legend-dot revenue-dot"></span>
                <span>Net Revenue</span>
                <strong>{{ money(report.totalRevenue) }}</strong>
              </div>
              <div class="legend-item">
                <span class="legend-dot cost-dot"></span>
                <span>Product Cost</span>
                <strong>{{ money(report.totalCost) }}</strong>
              </div>
              <div class="legend-item">
                <span class="legend-dot expense-dot"></span>
                <span>Expenses</span>
                <strong>{{ money(report.totalExpenses) }}</strong>
              </div>
            </div>
          </div>

          <div class="report-card margin-card">
            <div class="card-heading">
              <div>
                <h5>Profit Margins</h5>
                <p>Profitability indicators</p>
              </div>
              <div class="heading-icon">
                <i class="bi bi-speedometer2"></i>
              </div>
            </div>

            <div class="margin-item">
              <div class="margin-label">
                <span>Gross Profit Margin</span>
                <strong>{{ report.grossMargin.toFixed(1) }}%</strong>
              </div>
              <div class="progress">
                <div
                  class="progress-bar gross-progress"
                  :style="{ width: `${clamp(report.grossMargin)}%` }"
                ></div>
              </div>
            </div>

            <div class="margin-item">
              <div class="margin-label">
                <span>Net Profit Margin</span>
                <strong>{{ report.netMargin.toFixed(1) }}%</strong>
              </div>
              <div class="progress">
                <div
                  class="progress-bar net-progress"
                  :style="{ width: `${clamp(report.netMargin)}%` }"
                ></div>
              </div>
            </div>

            <div class="margin-item">
              <div class="margin-label">
                <span>Expense Ratio</span>
                <strong>{{ report.expenseRatio.toFixed(1) }}%</strong>
              </div>
              <div class="progress">
                <div
                  class="progress-bar expense-progress"
                  :style="{ width: `${clamp(report.expenseRatio)}%` }"
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Monthly Trend -->
      <div class="report-card trend-card">
        <div class="card-heading">
          <div>
            <h5>Monthly Profit & Loss Trend</h5>
            <p>Revenue, product cost and expenses over the last 6 months</p>
          </div>
          <span class="trend-badge">
            <i class="bi bi-calendar3 me-1"></i>6 Months
          </span>
        </div>

        <div class="trend-chart">
          <div class="y-axis">
            <span>{{ compactMoney(trendMax) }}</span>
            <span>{{ compactMoney(trendMax * 0.75) }}</span>
            <span>{{ compactMoney(trendMax * 0.5) }}</span>
            <span>{{ compactMoney(trendMax * 0.25) }}</span>
            <span>৳0</span>
          </div>

          <div class="trend-plot">
            <div class="grid-lines">
              <span v-for="n in 5" :key="n"></span>
            </div>

            <div class="bar-groups">
              <div
                v-for="item in monthlyTrend"
                :key="item.monthKey"
                class="bar-group"
              >
                <div class="bars">
                  <div
                    class="trend-bar revenue-bar"
                    :style="{ height: `${barHeight(item.revenue)}%` }"
                    :title="`Revenue: ${money(item.revenue)}`"
                  ></div>
                  <div
                    class="trend-bar cost-bar"
                    :style="{ height: `${barHeight(item.cost)}%` }"
                    :title="`Product cost: ${money(item.cost)}`"
                  ></div>
                  <div
                    class="trend-bar expense-bar"
                    :style="{ height: `${barHeight(item.expenses)}%` }"
                    :title="`Expenses: ${money(item.expenses)}`"
                  ></div>
                </div>
                <span class="month-label">{{ item.month }}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="trend-legend">
          <span><i class="legend-dot revenue-dot"></i> Revenue</span>
          <span><i class="legend-dot cost-dot"></i> Product Cost</span>
          <span><i class="legend-dot expense-dot"></i> Expenses</span>
        </div>
      </div>

      <!-- Category Expenses -->
      <div class="report-card expense-category-card">
        <div class="card-heading">
          <div>
            <h5>Expense Breakdown</h5>
            <p>Operating expenses by category</p>
          </div>
          <span class="total-expense-badge">
            {{ money(report.totalExpenses) }}
          </span>
        </div>

        <div v-if="report.expenseBreakdown.length" class="expense-breakdown">
          <div
            v-for="expense in report.expenseBreakdown"
            :key="expense.category"
            class="expense-breakdown-row"
          >
            <div class="expense-category-icon">
              <i :class="categoryIcon(expense.category)"></i>
            </div>

            <div class="expense-category-info">
              <div class="expense-category-title">
                <span>{{ expense.category }}</span>
                <strong>{{ money(expense.amount) }}</strong>
              </div>
              <div class="progress">
                <div
                  class="progress-bar category-progress"
                  :style="{ width: `${report.totalExpenses ? (expense.amount / report.totalExpenses) * 100 : 0}%` }"
                ></div>
              </div>
            </div>

            <span class="expense-percent">
              {{ report.totalExpenses
                ? ((expense.amount / report.totalExpenses) * 100).toFixed(1)
                : '0.0' }}%
            </span>
          </div>
        </div>

        <div v-else class="empty-state">
          <i class="bi bi-receipt"></i>
          <h6>No Expense Data</h6>
          <p>There are no expenses in the selected period.</p>
        </div>
      </div>

      <!-- Report Footer -->
      <div class="report-footer">
        <i class="bi bi-info-circle me-2"></i>
        Report period: <strong>{{ formattedDate(fromDate) }}</strong>
        to <strong>{{ formattedDate(toDate) }}</strong>.
        Figures are based on completed sales, completed returns and recorded expenses.
      </div>
    </div>
  </div>
</template>

<script setup>

import { computed, onMounted, ref } from 'vue'
import SidebarMenuView from './SidebarMenuView.vue'
import api from '@/services/api'

const today = new Date()

const formatDate = (date) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const firstDayOfMonth = (date) =>
  new Date(date.getFullYear(), date.getMonth(), 1)

const period = ref('year')
const fromDate = ref(`${today.getFullYear()}-01-01`)
const toDate = ref(formatDate(today))

// API Data
const sales = ref([])
const expenses = ref([])
const salesReturns = ref([])

const loading = ref(false)
const errorMessage = ref('')

// Convert API date to YYYY-MM-DD without timezone shifting
const getDateOnly = (value) => {
  if (!value) return ''

  if (typeof value === 'string') {
    return value.substring(0, 10)
  }

  return ''
}

// Safe number conversion
const numberValue = (value) => {
  const number = Number(value)
  return Number.isFinite(number) ? number : 0
}

// Get sale date
const getSaleDate = (sale) =>
  getDateOnly(sale.sale_date || sale.created_at)

// Get expense date
const getExpenseDate = (expense) =>
  getDateOnly(expense.expense_date)

// Get return date
const getReturnDate = (item) =>
  getDateOnly(item.return_date)

// Calculate original product cost of sale items
const calculateSaleCost = (sale) => {
  const items = Array.isArray(sale.items) ? sale.items : []

  return items.reduce((sum, item) => {
    const quantity = numberValue(item.quantity)
    const purchasePrice = numberValue(item.purchase_price)

    return sum + quantity * purchasePrice
  }, 0)
}

// Calculate cost of good returned products only
const calculateReturnedGoodCost = (saleReturn) => {
  const items = Array.isArray(saleReturn.items)
    ? saleReturn.items
    : []

  return items.reduce((sum, item) => {
    if (String(item.condition || '').toLowerCase() !== 'good') {
      return sum
    }

    const quantity = numberValue(item.quantity)
    const originalSaleItem = item.sale_item || item.saleItem
    const purchasePrice = numberValue(
      originalSaleItem?.purchase_price
    )

    return sum + quantity * purchasePrice
  }, 0)
}

// Fetch all return pages
const fetchAllSalesReturns = async () => {
  let page = 1
  let allReturns = []
  let lastPage = 1

  do {
    const response = await api.get('/sales-returns', {
      params: {
        status: 'completed',
        page,
      },
    })

    const result = response.data?.returns

    if (result && Array.isArray(result.data)) {
      allReturns = allReturns.concat(result.data)
      lastPage = Number(result.last_page) || 1
    } else if (Array.isArray(result)) {
      allReturns = allReturns.concat(result)
      lastPage = 1
    } else {
      break
    }

    page++
  } while (page <= lastPage)

  return allReturns
}

// Fetch report data
const fetchReportData = async () => {
  loading.value = true
  errorMessage.value = ''

  try {
    const [salesResponse, expensesResponse, returnsData] =
      await Promise.all([
        api.get('/sales', {
          params: {
            status: 'completed',
          },
        }),

        api.get('/expenses'),

        fetchAllSalesReturns(),
      ])

    const salesData = salesResponse.data?.sales
    const expensesData = expensesResponse.data?.expenses

    sales.value = Array.isArray(salesData) ? salesData : []
    expenses.value = Array.isArray(expensesData) ? expensesData : []
    salesReturns.value = Array.isArray(returnsData) ? returnsData : []
  } catch (error) {
    console.error('Profit & Loss Report API Error:', error)

    errorMessage.value =
      error.response?.data?.message ||
      'Failed to load Profit & Loss report. Please check your API connection and try again.'
  } finally {
    loading.value = false
  }
}

const money = (amount) =>
  new Intl.NumberFormat('en-BD', {
    style: 'currency',
    currency: 'BDT',
    maximumFractionDigits: 2,
  }).format(numberValue(amount))

const compactMoney = (amount) => {
  const value = numberValue(amount)

  if (Math.abs(value) >= 100000) {
    return `৳${(value / 100000).toFixed(1)}L`
  }

  if (Math.abs(value) >= 1000) {
    return `৳${(value / 1000).toFixed(1)}k`
  }

  return `৳${Math.round(value)}`
}

const formattedDate = (value) => {
  if (!value) return '—'

  const date = new Date(`${value}T00:00:00`)

  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

// Selected period sales
const selectedSales = computed(() =>
  sales.value.filter((item) => {
    const date = getSaleDate(item)

    return (
      date &&
      date >= fromDate.value &&
      date <= toDate.value
    )
  })
)

// Selected period expenses
const selectedExpenses = computed(() =>
  expenses.value.filter((item) => {
    const date = getExpenseDate(item)

    return (
      date &&
      date >= fromDate.value &&
      date <= toDate.value
    )
  })
)

// Selected period completed returns
const selectedReturns = computed(() =>
  salesReturns.value.filter((item) => {
    const date = getReturnDate(item)

    return (
      date &&
      date >= fromDate.value &&
      date <= toDate.value &&
      String(item.status || '').toLowerCase() === 'completed'
    )
  })
)

// Main Profit & Loss calculation
const report = computed(() => {
  const grossSales = selectedSales.value.reduce(
    (sum, item) => sum + numberValue(item.total_amount),
    0
  )

  const salesReturnAmount = selectedReturns.value.reduce(
    (sum, item) => sum + numberValue(item.total_refund),
    0
  )

  const totalRevenue = grossSales - salesReturnAmount

  const soldProductCost = selectedSales.value.reduce(
    (sum, item) => sum + calculateSaleCost(item),
    0
  )

  const returnedProductCost = selectedReturns.value.reduce(
    (sum, item) => sum + calculateReturnedGoodCost(item),
    0
  )

  const totalCost = soldProductCost - returnedProductCost

  const totalExpenses = selectedExpenses.value.reduce(
    (sum, item) => sum + numberValue(item.amount),
    0
  )

  const grossProfit = totalRevenue - totalCost
  const netProfit = grossProfit - totalExpenses

  const categoryMap = {}

  selectedExpenses.value.forEach((item) => {
    const category =
      item.category?.name ||
      item.category_name ||
      'Uncategorized'

    categoryMap[category] =
      (categoryMap[category] || 0) + numberValue(item.amount)
  })

  const expenseBreakdown = Object.entries(categoryMap)
    .map(([category, amount]) => ({
      category,
      amount,
    }))
    .sort((a, b) => b.amount - a.amount)

  return {
    grossSales,
    salesReturns: salesReturnAmount,
    totalRevenue,
    totalCost,
    grossProfit,
    totalExpenses,
    netProfit,

    grossMargin: totalRevenue
      ? (grossProfit / totalRevenue) * 100
      : 0,

    netMargin: totalRevenue
      ? (netProfit / totalRevenue) * 100
      : 0,

    expenseRatio: totalRevenue
      ? (totalExpenses / totalRevenue) * 100
      : 0,

    revenueRatio: totalRevenue
      ? Math.max(0, Math.min(1, grossProfit / totalRevenue))
      : 0,

    costRatio: totalRevenue
      ? Math.max(0, Math.min(1, totalCost / totalRevenue))
      : 0,

    expenseBreakdown,
  }
})

// Monthly Profit & Loss Trend
const monthlyTrend = computed(() => {
  const months = []

  for (let i = 5; i >= 0; i--) {
    const date = new Date(
      today.getFullYear(),
      today.getMonth() - i,
      1
    )

    const year = date.getFullYear()
    const monthIndex = date.getMonth()

    const monthKey =
      `${year}-${String(monthIndex + 1).padStart(2, '0')}`

    const monthSales = sales.value.filter((item) => {
      const itemDate = getSaleDate(item)
      return itemDate.startsWith(monthKey)
    })

    const monthReturns = salesReturns.value.filter((item) => {
      const itemDate = getReturnDate(item)

      return (
        itemDate.startsWith(monthKey) &&
        String(item.status || '').toLowerCase() === 'completed'
      )
    })

    const monthExpenses = expenses.value.filter((item) => {
      const itemDate = getExpenseDate(item)
      return itemDate.startsWith(monthKey)
    })

    const grossSales = monthSales.reduce(
      (sum, item) => sum + numberValue(item.total_amount),
      0
    )

    const returnAmount = monthReturns.reduce(
      (sum, item) => sum + numberValue(item.total_refund),
      0
    )

    const revenue = grossSales - returnAmount

    const soldCost = monthSales.reduce(
      (sum, item) => sum + calculateSaleCost(item),
      0
    )

    const returnedCost = monthReturns.reduce(
      (sum, item) => sum + calculateReturnedGoodCost(item),
      0
    )

    const cost = soldCost - returnedCost

    const expenseTotal = monthExpenses.reduce(
      (sum, item) => sum + numberValue(item.amount),
      0
    )

    months.push({
      monthKey,
      month: date.toLocaleDateString('en-US', {
        month: 'short',
      }),
      revenue,
      cost,
      expenses: expenseTotal,
    })
  }

  return months
})

const trendMax = computed(() => {
  const maxValue = Math.max(
    1,
    ...monthlyTrend.value.flatMap((item) => [
      item.revenue,
      item.cost,
      item.expenses,
    ])
  )

  return Math.ceil(maxValue / 1000) * 1000
})

const barHeight = (value) =>
  trendMax.value
    ? Math.max(0, (value / trendMax.value) * 100)
    : 0

const clamp = (value) =>
  Math.max(0, Math.min(100, numberValue(value)))

const categoryIcon = (category) => {
  const icons = {
    'Shop Rent': 'bi bi-shop',
    'Staff Salary': 'bi bi-people',
    'Electricity Bill': 'bi bi-lightning-charge',
    Transport: 'bi bi-truck',
    Packaging: 'bi bi-box',
    'Other Expenses': 'bi bi-three-dots',
  }

  return icons[category] || 'bi bi-receipt'
}

// Apply selected period
const applyPeriod = () => {
  const now = new Date()
  const end = new Date(now)

  if (period.value === 'custom') return

  if (period.value === 'today') {
    fromDate.value = formatDate(now)
    toDate.value = formatDate(now)
  } else if (period.value === 'week') {
    const start = new Date(now)
    const day = start.getDay()
    const difference = day === 0 ? 6 : day - 1

    start.setDate(start.getDate() - difference)

    fromDate.value = formatDate(start)
    toDate.value = formatDate(end)
  } else if (period.value === 'month') {
    fromDate.value = formatDate(firstDayOfMonth(now))
    toDate.value = formatDate(end)
  } else if (period.value === 'lastMonth') {
    const start = new Date(
      now.getFullYear(),
      now.getMonth() - 1,
      1
    )

    const last = new Date(
      now.getFullYear(),
      now.getMonth(),
      0
    )

    fromDate.value = formatDate(start)
    toDate.value = formatDate(last)
  } else if (period.value === 'year') {
    fromDate.value = `${now.getFullYear()}-01-01`
    toDate.value = formatDate(end)
  }
}

// Generate report
const generateReport = () => {
  if (
    fromDate.value &&
    toDate.value &&
    fromDate.value > toDate.value
  ) {
    const oldFrom = fromDate.value
    fromDate.value = toDate.value
    toDate.value = oldFrom
  }
}

// Reset filters to current year
const resetFilters = () => {
  period.value = 'year'
  applyPeriod()
}

// Export CSV
const exportCSV = () => {
  const rows = [
    ['Profit & Loss Report'],
    [`From Date: ${fromDate.value}`, `To Date: ${toDate.value}`],
    [],
    ['Particulars', 'Amount (BDT)'],
    ['Gross Sales', report.value.grossSales],
    ['Sales Returns', report.value.salesReturns],
    ['Net Revenue', report.value.totalRevenue],
    ['Cost of Goods Sold', report.value.totalCost],
    ['Gross Profit', report.value.grossProfit],
    ['Operating Expenses', report.value.totalExpenses],

    ...report.value.expenseBreakdown.map((item) => [
      `Expense - ${item.category}`,
      item.amount,
    ]),

    ['Net Profit / Loss', report.value.netProfit],
  ]

  const csv = rows
    .map((row) =>
      row
        .map((value) =>
          `"${String(value ?? '').replace(/"/g, '""')}"`
        )
        .join(',')
    )
    .join('\n')

  const blob = new Blob(['\uFEFF' + csv], {
    type: 'text/csv;charset=utf-8;',
  })

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = `profit-loss-${fromDate.value}-to-${toDate.value}.csv`

  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)

  URL.revokeObjectURL(url)
}

onMounted(() => {
  fetchReportData()
})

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

.profit-loss-page {
  width: 100%;
}

.profit-loss-page {
  padding: 4px 0 24px;
  color: #1e293b;
  font-family: inherit;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  margin-bottom: 24px;
}

.page-header h2 {
  margin: 0 0 7px;
  font-size: 25px;
  font-weight: 750;
  letter-spacing: -0.5px;
}

.page-header p,
.card-heading p {
  margin: 0;
  color: #8792a5;
  font-size: 13px;
}

.filter-card,
.report-card {
  background: #fff;
  border: 1px solid #e9edf4;
  border-radius: 14px;
  box-shadow: 0 3px 14px rgba(30, 41, 59, 0.035);
}

.filter-card {
  padding: 20px;
  margin-bottom: 22px;
}

.filter-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  font-size: 14px;
}

.filter-heading > div {
  display: flex;
  align-items: center;
}

.filter-heading i {
  color: #2563eb;
}

.form-label {
  font-size: 12px;
  font-weight: 650;
  color: #64748b;
  margin-bottom: 7px;
}

.form-control,
.form-select {
  min-height: 42px;
  border-color: #e2e8f0;
  border-radius: 8px;
  font-size: 13px;
  color: #334155;
}

.form-control:focus,
.form-select:focus {
  border-color: #93b4ff;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.08);
}

.btn {
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  padding: 10px 15px;
}

.btn-primary {
  background: #2563eb;
  border-color: #2563eb;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
  margin-bottom: 22px;
}

.summary-card {
  min-width: 0;
  padding: 20px;
  border-radius: 13px;
  border: 1px solid #e8edf5;
  background: #fff;
  box-shadow: 0 3px 14px rgba(30, 41, 59, 0.035);
}

.summary-top {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 17px;
}

.summary-icon {
  width: 38px;
  height: 38px;
  flex: 0 0 38px;
  display: grid;
  place-items: center;
  border-radius: 10px;
  font-size: 19px;
}

.revenue-card .summary-icon {
  color: #2563eb;
  background: #eff6ff;
}

.cost-card .summary-icon {
  color: #d97706;
  background: #fff7ed;
}

.gross-card .summary-icon {
  color: #08916a;
  background: #ecfdf5;
}

.net-card .summary-icon {
  color: #7c3aed;
  background: #f5f3ff;
}

.summary-label {
  color: #64748b;
  font-size: 12px;
  font-weight: 600;
  line-height: 1.5;
}

.summary-card h3 {
  margin: 0 0 9px;
  font-size: clamp(18px, 1.8vw, 24px);
  font-weight: 750;
  letter-spacing: -0.6px;
  overflow-wrap: anywhere;
}

.summary-card p {
  margin: 0;
  color: #8994a7;
  font-size: 12px;
}

.revenue-card p i,
.positive-value {
  color: #059669;
}

.cost-card p i {
  color: #d97706;
}

.gross-card p i {
  color: #08916a;
}

.net-card p i {
  color: #7c3aed;
}

.loss-card h3,
.negative-value {
  color: #dc2626 !important;
}

.report-layout {
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(320px, 0.85fr);
  gap: 20px;
  margin-bottom: 22px;
  align-items: start;
}

.report-card {
  padding: 22px;
  min-width: 0;
}

.card-heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
  margin-bottom: 22px;
}

.card-heading h5 {
  margin: 0 0 6px;
  font-size: 16px;
  font-weight: 750;
}

.heading-icon {
  width: 38px;
  height: 38px;
  flex: 0 0 38px;
  display: grid;
  place-items: center;
  color: #2563eb;
  background: #eff6ff;
  border-radius: 10px;
  font-size: 18px;
}

.statement-section {
  padding: 0 0 19px;
  margin-bottom: 19px;
  border-bottom: 1px solid #edf0f5;
}

.statement-section:last-of-type {
  margin-bottom: 0;
}

.statement-section-title {
  margin-bottom: 13px;
  font-size: 13px;
  font-weight: 750;
  color: #334155;
}

.statement-section-title i {
  color: #64748b;
}

.statement-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin: 0 0 13px;
  font-size: 13px;
  color: #64748b;
}

.statement-row:last-child {
  margin-bottom: 0;
}

.statement-row strong {
  color: #334155;
  font-weight: 650;
  text-align: right;
  overflow-wrap: anywhere;
}

.statement-row.subtotal {
  padding-top: 13px;
  border-top: 1px dashed #e2e8f0;
  color: #334155;
  font-weight: 700;
}

.statement-row.subtotal span,
.statement-row.subtotal strong {
  font-weight: 750;
}

.empty-expenses {
  color: #94a3b8;
  font-size: 12px;
  padding: 0 0 12px;
}

.net-result {
  margin-top: 2px;
  padding: 19px;
  border-radius: 11px;
  background: #ecfdf5;
  color: #047857;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
}

.net-result > div {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.net-result span {
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.4px;
}

.net-result small {
  font-size: 11px;
  color: #529982;
}

.net-result > strong {
  font-size: clamp(17px, 2vw, 23px);
  text-align: right;
  overflow-wrap: anywhere;
}

.net-result.net-loss {
  background: #fef2f2;
  color: #b91c1c;
}

.net-result.net-loss small {
  color: #c77a7a;
}

.right-column {
  display: grid;
  gap: 20px;
}

.analysis-chart {
  display: flex;
  justify-content: center;
  align-items: center;
  margin: 2px 0 20px;
}

.donut-chart {
  display: block;
  width: min(100%, 230px);
  height: auto;
  overflow: visible;
}

.donut-label {
  font-size: 12px;
  fill: #94a3b8;
}

.donut-value {
  font-size: 19px;
  font-weight: 750;
  fill: #1e293b;
}

.chart-legend {
  display: grid;
  gap: 15px;
}

.legend-item {
  display: grid;
  grid-template-columns: 10px minmax(0, 1fr) auto;
  align-items: center;
  gap: 9px;
  color: #64748b;
  font-size: 12px;
}

.legend-item strong {
  color: #334155;
  font-size: 12px;
  text-align: right;
  overflow-wrap: anywhere;
}

.legend-dot {
  display: inline-block;
  width: 9px;
  height: 9px;
  border-radius: 3px;
  flex: 0 0 9px;
}

.revenue-dot {
  background: #2563eb;
}

.cost-dot {
  background: #f59e0b;
}

.expense-dot {
  background: #a78bfa;
}

.margin-card .card-heading {
  margin-bottom: 26px;
}

.margin-item {
  margin-bottom: 23px;
}

.margin-item:last-child {
  margin-bottom: 0;
}

.margin-label {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 10px;
  color: #64748b;
  font-size: 12px;
}

.margin-label strong {
  color: #334155;
  font-weight: 750;
}

.progress {
  height: 7px;
  overflow: hidden;
  border-radius: 20px;
  background: #eef2f7;
}

.progress-bar {
  border-radius: 20px;
  transition: width 0.3s ease;
}

.gross-progress {
  background: #10b981;
}

.net-progress {
  background: #2563eb;
}

.expense-progress {
  background: #a78bfa;
}

.trend-card {
  margin-bottom: 22px;
}

.trend-badge,
.total-expense-badge {
  flex: 0 0 auto;
  padding: 7px 10px;
  border-radius: 7px;
  color: #2563eb;
  background: #eff6ff;
  font-size: 11px;
  font-weight: 700;
}

.trend-chart {
  display: grid;
  grid-template-columns: 65px minmax(0, 1fr);
  gap: 10px;
  height: 245px;
  margin-top: 12px;
}

.y-axis {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: flex-end;
  padding-bottom: 27px;
  color: #94a3b8;
  font-size: 10px;
}

.trend-plot {
  position: relative;
  min-width: 0;
  height: 100%;
}

.grid-lines {
  position: absolute;
  inset: 0 0 27px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.grid-lines span {
  width: 100%;
  border-top: 1px dashed #e7ebf2;
}

.bar-groups {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 10px;
  height: 100%;
}

.bar-group {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.bars {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: 3px;
  flex: 1;
  min-height: 0;
  padding: 0 2px;
}

.trend-bar {
  width: min(25%, 22px);
  min-width: 4px;
  border-radius: 4px 4px 0 0;
  transition: height 0.25s ease;
}

.revenue-bar {
  background: #2563eb;
}

.cost-bar {
  background: #f59e0b;
}

.expense-bar {
  background: #a78bfa;
}

.month-label {
  height: 27px;
  display: flex;
  justify-content: center;
  align-items: flex-end;
  color: #8792a5;
  font-size: 11px;
}

.trend-legend {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 20px;
  margin-top: 24px;
  color: #64748b;
  font-size: 11px;
}

.trend-legend span {
  display: inline-flex;
  align-items: center;
  gap: 7px;
}

.expense-category-card {
  margin-bottom: 18px;
}

.expense-breakdown {
  display: grid;
  gap: 22px;
}

.expense-breakdown-row {
  display: grid;
  grid-template-columns: 40px minmax(0, 1fr) 48px;
  align-items: center;
  gap: 13px;
}

.expense-category-icon {
  width: 40px;
  height: 40px;
  display: grid;
  place-items: center;
  border-radius: 10px;
  color: #64748b;
  background: #f1f5f9;
  font-size: 17px;
}

.expense-category-info {
  min-width: 0;
}

.expense-category-title {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 10px;
  color: #64748b;
  font-size: 12px;
}

.expense-category-title span {
  overflow-wrap: anywhere;
}

.expense-category-title strong {
  color: #334155;
  font-weight: 700;
  text-align: right;
}

.category-progress {
  background: #8b5cf6;
}

.expense-percent {
  color: #64748b;
  text-align: right;
  font-size: 11px;
  font-weight: 700;
}

.empty-state {
  text-align: center;
  padding: 32px 12px;
  color: #94a3b8;
}

.empty-state > i {
  font-size: 34px;
}

.empty-state h6 {
  color: #475569;
  margin: 12px 0 6px;
  font-weight: 700;
}

.empty-state p {
  margin: 0;
  font-size: 12px;
}

.report-footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
  color: #94a3b8;
  font-size: 11px;
  line-height: 1.7;
}

.report-footer i {
  color: #64748b;
}

.report-footer strong {
  color: #64748b;
}

@media (max-width: 1200px) {
  .summary-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .report-layout {
    grid-template-columns: minmax(0, 1fr);
  }

  .right-column {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    align-items: stretch;
  }
}

@media (max-width: 767px) {
  .page-header {
    align-items: flex-start;
  }

  .page-header h2 {
    font-size: 21px;
  }

  .page-header p {
    max-width: 250px;
    line-height: 1.6;
  }

  .page-header .btn {
    white-space: nowrap;
    padding: 9px 10px;
    font-size: 11px;
  }

  .filter-card,
  .report-card {
    padding: 16px;
  }

  .summary-grid {
    gap: 12px;
  }

  .summary-card {
    padding: 15px;
  }

  .summary-top {
    align-items: flex-start;
    flex-direction: column;
    gap: 9px;
    margin-bottom: 12px;
  }

  .summary-card h3 {
    font-size: 18px;
  }

  .right-column {
    grid-template-columns: minmax(0, 1fr);
  }

  .trend-chart {
    grid-template-columns: 45px minmax(0, 1fr);
    gap: 6px;
  }

  .bar-groups {
    gap: 4px;
  }

  .bars {
    gap: 2px;
    padding: 0;
  }

  .trend-bar {
    min-width: 3px;
  }

  .trend-legend {
    gap: 12px;
  }

  .expense-breakdown-row {
    grid-template-columns: 34px minmax(0, 1fr) 42px;
    gap: 9px;
  }

  .expense-category-icon {
    width: 34px;
    height: 34px;
  }

  .expense-category-title {
    font-size: 11px;
  }
}

@media (max-width: 380px) {
  .summary-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .summary-top {
    flex-direction: row;
    align-items: center;
  }

  .page-header {
    flex-direction: column;
  }

  .net-result {
    align-items: flex-start;
    flex-direction: column;
  }

  .net-result > strong {
    text-align: left;
  }
}
</style>