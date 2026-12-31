<template>
  <div class="app-layout">
    <!-- SIDEBAR -->
    <SidebarMenuView />

    <div class="report-dashboard">

      <!-- PAGE HEADER -->
      <header class="page-heading">
        <div class="heading-icon">
          <i class="bi bi-bar-chart-line-fill"></i>
        </div>

        <div class="heading-copy">
          <h1>Report Dashboard</h1>
          <p>Get complete insights about your business performance</p>
        </div>

        <div class="date-tools">
          <div class="date-range">
            <i class="bi bi-calendar3"></i>
            {{ dateLabel }}
            <i class="bi bi-chevron-down"></i>
          </div>

          <div class="presets">
            <button
              v-for="p in presets"
              :key="p.value"
              :class="{ active: period === p.value }"
              @click="selectPeriod(p.value)"
            >
              {{ p.label }}
            </button>
          </div>

          <div v-if="period === 'custom'" class="custom-date-fields">
            <input
              type="date"
              v-model="customFrom"
              :max="customTo || undefined"
            />

            <span>To</span>

            <input
              type="date"
              v-model="customTo"
              :min="customFrom || undefined"
            />

            <button
              class="apply-date-btn"
              :disabled="!customFrom || !customTo || customFrom > customTo"
              @click="applyCustomDate"
            >
              Apply
            </button>
          </div>
        </div>
      </header>

      <!-- SUMMARY -->
      <section class="summary-grid">
        <article
          v-for="item in summaries"
          :key="item.title"
          class="summary-card"
          :class="item.theme"
        >
          <div class="summary-icon">
            <i :class="item.icon"></i>
          </div>

          <div>
            <p class="summary-title">{{ item.title }}</p>

            <strong class="summary-value">
              {{ money(item.value) }}
            </strong>

            <p class="change">
              <i class="bi bi-database-check"></i>
              Live data
            </p>

            <small>Selected period</small>
          </div>
        </article>
      </section>

      <!-- CHARTS -->
      <section class="charts-grid">

        <!-- SALES TREND -->
        <article class="panel sales-panel">
          <div class="panel-heading">
            <h2>
              <i class="bi bi-graph-up-arrow"></i>
              Sales Trend
            </h2>

            <select v-model="chartPeriod">
              <option value="1m">1 Month</option>
              <option value="3m">3 Months</option>
              <option value="6m">6 Months</option>
              <option value="1y">This Year</option>
            </select>
          </div>

          <svg
            class="line-chart"
            viewBox="0 0 470 205"
            role="img"
            aria-label="Sales trend chart"
          >
            <defs>
              <linearGradient
                id="salesFill"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="0"
                  stop-color="#2878f5"
                  stop-opacity=".2"
                />
                <stop
                  offset="1"
                  stop-color="#2878f5"
                  stop-opacity="0"
                />
              </linearGradient>
            </defs>

            <g class="grid-lines">
              <line
                v-for="y in [16, 54, 92, 130, 168]"
                :key="y"
                x1="48"
                :y1="y"
                x2="458"
                :y2="y"
              />
            </g>

            <g class="axis">
              <text
                v-for="(label, i) in salesYAxisLabels"
                :key="i"
                x="38"
                :y="20 + i * 38"
                text-anchor="end"
              >
                {{ label }}
              </text>
            </g>

            <path
              v-if="points.length"
              :d="areaPath"
              fill="url(#salesFill)"
            />

            <path
              v-if="points.length"
              :d="linePath"
              class="sales-line"
            />

            <circle
              v-for="(p, i) in points"
              :key="i"
              :cx="p.x"
              :cy="p.y"
              r="2.8"
              class="sales-point"
            />

            <g class="axis">
              <text
                v-for="l in xLabels"
                :key="l.text"
                :x="l.x"
                y="195"
                text-anchor="middle"
              >
                {{ l.text }}
              </text>
            </g>
          </svg>

          <div v-if="loading" class="chart-loading">
            Loading sales data...
          </div>

          <div
            v-else-if="!chartMonths.length"
            class="chart-loading"
          >
            No sales data available for this period.
          </div>
        </article>

        <!-- INCOME VS EXPENSE -->
        <article class="panel income-panel">
          <div class="panel-heading">
            <h2>
              <i class="bi bi-bar-chart-line-fill"></i>
              Income vs Expense
            </h2>
          </div>

          <div class="legend">
            <span>
              <i class="dot blue-dot"></i>
              Sales (Income)
            </span>

            <span>
              <i class="dot orange-dot"></i>
              Expense
            </span>
          </div>

          <svg
            class="bar-chart"
            viewBox="0 0 350 190"
            role="img"
            aria-label="Income versus expense chart"
          >
            <g class="grid-lines">
              <line
                v-for="y in [15, 52, 89, 126, 163]"
                :key="y"
                x1="43"
                :y1="y"
                x2="338"
                :y2="y"
              />
            </g>

            <g class="axis">
              <text
                v-for="(label, i) in incomeYAxisLabels"
                :key="i"
                x="34"
                :y="19 + i * 37"
                text-anchor="end"
              >
                {{ label }}
              </text>
            </g>

            <g
              v-for="bar in bars"
              :key="bar.label"
            >
              <rect
                :x="bar.x"
                :y="163 - (bar.income / incomeChartMax) * 148"
                width="28"
                :height="(bar.income / incomeChartMax) * 148"
                rx="3"
                class="income-bar"
              />

              <rect
                :x="bar.x + 32"
                :y="163 - (bar.expense / incomeChartMax) * 148"
                width="28"
                :height="(bar.expense / incomeChartMax) * 148"
                rx="3"
                class="expense-bar"
              />

              <text
                :x="bar.x + 30"
                y="184"
                text-anchor="middle"
                class="bar-label"
              >
                {{ bar.label }}
              </text>
            </g>
          </svg>
        </article>

        <!-- SALES BY CATEGORY -->
        <article class="panel category-panel">
          <div class="panel-heading">
            <h2>
              <i class="bi bi-pie-chart-fill"></i>
              Sales by Category
            </h2>
          </div>

          <div class="donut-layout">

            <!-- DONUT CHART -->
            <div
              class="donut"
              :class="{ 'donut-empty': !categoryData.length }"
              :style="donutStyle"
            >
              <div class="donut-center">
                <strong>{{ money(categoryTotal) }}</strong>
                <span>Total Sales</span>
              </div>
            </div>

            <!-- CATEGORY DETAILS -->
            <div class="category-list">

              <div
                v-if="loading"
                class="category-empty"
              >
                Loading categories...
              </div>

              <div
                v-else-if="!categoryData.length"
                class="category-empty"
              >
                No category sales available.
              </div>

              <div
                v-for="(category, index) in categoryData"
                :key="category.name"
                class="category-item"
              >
                <div class="category-info">

                  <span
                    class="category-color"
                    :style="{
                      background: categoryColors[index % categoryColors.length]
                    }"
                  ></span>

                  <span class="category-name">
                    {{ category.name }}
                  </span>

                  <strong>
                    {{ category.percentage }}%
                  </strong>

                </div>

                <div class="category-amount">
                  {{ money(category.total) }}
                </div>
              </div>

            </div>
          </div>
        </article>

      </section>

      <!-- QUICK ACCESS -->
      <section class="quick-section">
        <h2 class="section-title">
          <i class="bi bi-journal-text"></i>
          Quick Access to Reports
        </h2>

        <div class="quick-grid">
          <article
            v-for="r in reports"
            :key="r.title"
            class="quick-card"
          >
            <div class="quick-main">
              <div
                class="quick-icon"
                :class="r.theme"
              >
                <i :class="r.icon"></i>
              </div>

              <div>
                <h3>{{ r.title }}</h3>
                <p>{{ r.description }}</p>
              </div>
            </div>

            <button
              class="view-btn"
              :class="r.theme"
              @click="goReport(r)"
            >
              View Report
              <i class="bi bi-arrow-right"></i>
            </button>
          </article>

          <article class="export-card">
            <div class="export-icon">
              <i class="bi bi-file-earmark-bar-graph"></i>

              <span>
                <i class="bi bi-download"></i>
              </span>
            </div>

            <div>
              <h3>Export Reports</h3>

              <p>
                Download your reports in Excel or PDF format
                for further analysis.
              </p>

              <button
                class="coming-btn"
                @click="notice = 'Excel and PDF export will be available after backend integration.'"
              >
                Coming Soon
              </button>
            </div>
          </article>
        </div>
      </section>

      <!-- LOADING -->
      <div v-if="loading" class="loading-indicator">
        <i class="bi bi-arrow-repeat"></i>
        Updating dashboard...
      </div>

      <!-- TOAST -->
      <div v-if="notice" class="toast-message">
        <i class="bi bi-info-circle-fill"></i>

        {{ notice }}

        <button @click="notice = ''">
          <i class="bi bi-x"></i>
        </button>
      </div>

    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch, onMounted } from 'vue'
import { useRouter } from 'vue-router'

import api from '@/services/api'
import SidebarMenuView from './SidebarMenuView.vue'

const router = useRouter()

const period = ref('year')
const chartPeriod = ref('1m')

const notice = ref('')
const loading = ref(false)

const dashboardData = ref(null)

const customFrom = ref('')
const customTo = ref('')

const presets = [
  { label: 'Today', value: 'today' },
  { label: 'This Week', value: 'week' },
  { label: 'This Month', value: 'month' },
  { label: 'This Year', value: 'year' },
  { label: 'Custom', value: 'custom' },
]

/*
|--------------------------------------------------------------------------
| Date Helpers
|--------------------------------------------------------------------------
*/

const formatDate = (date) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

const getDateRange = () => {
  const now = new Date()

  if (period.value === 'custom') {
    return {
      date_from: customFrom.value,
      date_to: customTo.value,
    }
  }

  const from = new Date(now)
  const to = new Date(now)

  if (period.value === 'today') {
    // Today
  } else if (period.value === 'week') {
    const day = now.getDay()
    const difference = day === 0 ? 6 : day - 1

    from.setDate(now.getDate() - difference)
  } else if (period.value === 'month') {
    from.setDate(1)
  } else if (period.value === 'year') {
    from.setMonth(0, 1)
  }

  return {
    date_from: formatDate(from),
    date_to: formatDate(to),
  }
}

/*
|--------------------------------------------------------------------------
| Date Label
|--------------------------------------------------------------------------
*/

const dateLabel = computed(() => {
  if (period.value === 'custom') {
    if (customFrom.value && customTo.value) {
      const from = new Date(`${customFrom.value}T00:00:00`)
      const to = new Date(`${customTo.value}T00:00:00`)

      return `${from.toLocaleDateString('en-GB')} - ${to.toLocaleDateString('en-GB')}`
    }

    return 'Select date range'
  }

  const range = getDateRange()

  const from = new Date(`${range.date_from}T00:00:00`)
  const to = new Date(`${range.date_to}T00:00:00`)

  const options = {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }

  return `${from.toLocaleDateString('en-GB', options)} - ${to.toLocaleDateString('en-GB', options)}`
})

/*
|--------------------------------------------------------------------------
| Select Date Preset
|--------------------------------------------------------------------------
*/

function selectPeriod(value) {
  period.value = value
}

/*
|--------------------------------------------------------------------------
| Custom Date Apply
|--------------------------------------------------------------------------
*/

function applyCustomDate() {
  if (!customFrom.value || !customTo.value) {
    notice.value = 'Please select both start date and end date.'
    return
  }

  if (customFrom.value > customTo.value) {
    notice.value = 'End date cannot be earlier than start date.'
    return
  }

  fetchDashboard()
}

/*
|--------------------------------------------------------------------------
| Dashboard API
|--------------------------------------------------------------------------
*/

let requestNumber = 0

const fetchDashboard = async () => {
  if (period.value === 'custom') {
    if (!customFrom.value || !customTo.value) return

    if (customFrom.value > customTo.value) return
  }

  const currentRequest = ++requestNumber

  loading.value = true
  notice.value = ''

  try {
    const response = await api.get('/dashboard', {
      params: {
        ...getDateRange(),
        period: chartPeriod.value,
      },
    })

    if (currentRequest !== requestNumber) return

    if (response.data.success) {
      dashboardData.value = response.data
    }
  } catch (error) {
    if (currentRequest !== requestNumber) return

    console.error('Dashboard API Error:', error)

    notice.value =
      error.response?.data?.message ||
      'Dashboard data could not be loaded.'
  } finally {
    if (currentRequest === requestNumber) {
      loading.value = false
    }
  }
}

onMounted(() => {
  fetchDashboard()
})

watch([period, chartPeriod], () => {
  fetchDashboard()
})

/*
|--------------------------------------------------------------------------
| Summary Data
|--------------------------------------------------------------------------
*/

const summaryData = computed(() => {
  return dashboardData.value?.summary || {}
})

const summaries = computed(() => {
  const data = summaryData.value

  return [
    {
      title: 'Total Sales',
      value: data.total_sales ?? 0,
      icon: 'bi bi-cart3',
      theme: 'blue',
    },
    {
      title: 'Total Purchase',
      value: data.total_purchase ?? 0,
      icon: 'bi bi-cart-check',
      theme: 'green',
    },
    {
      title: 'Total Profit',
      value: data.total_profit ?? 0,
      icon: 'bi bi-graph-up-arrow',
      theme: 'purple',
    },
    {
      title: 'Total Expense',
      value: data.total_expenses ?? 0,
      icon: 'bi bi-wallet2',
      theme: 'orange',
    },
  ]
})

/*
|--------------------------------------------------------------------------
| Sales Trend Data
|--------------------------------------------------------------------------
*/

const chartMonths = computed(() => {
  return dashboardData.value?.chart?.months || []
})

const salesValues = computed(() => {
  return chartMonths.value.map(item => Number(item.sales || 0))
})

/*
|--------------------------------------------------------------------------
| Sales Chart Scale
|--------------------------------------------------------------------------
*/

const chartMax = computed(() => {
  const maximum = Math.max(...salesValues.value, 0)

  if (maximum <= 0) return 1000

  const step = Math.ceil(maximum / 4 / 1000) * 1000

  return step * 4
})

const salesYAxisLabels = computed(() => {
  return [
    chartMax.value,
    chartMax.value * 0.75,
    chartMax.value * 0.5,
    chartMax.value * 0.25,
    0,
  ].map(value => {
    return Number(value).toLocaleString('en-US')
  })
})

/*
|--------------------------------------------------------------------------
| Sales Chart Points
|--------------------------------------------------------------------------
*/

const points = computed(() => {
  const values = salesValues.value

  if (!values.length) return []

  return values.map((value, index) => {
    const x = values.length === 1
      ? 253
      : 48 + index * (410 / (values.length - 1))

    const y = 168 - (value / chartMax.value) * 152

    return { x, y }
  })
})

const linePath = computed(() => {
  return points.value
    .map((point, index) => {
      return `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`
    })
    .join(' ')
})

const areaPath = computed(() => {
  if (!points.value.length) return ''

  return `${linePath.value} L ${points.value[points.value.length - 1].x} 168 L ${points.value[0].x} 168 Z`
})

/*
|--------------------------------------------------------------------------
| Sales Chart Labels
|--------------------------------------------------------------------------
*/

const xLabels = computed(() => {
  const months = chartMonths.value

  if (!months.length) return []

  const indexes = [
    0,
    Math.floor((months.length - 1) / 4),
    Math.floor((months.length - 1) / 2),
    Math.floor((months.length - 1) * 3 / 4),
    months.length - 1,
  ]

  const uniqueIndexes = [...new Set(indexes)]

  return uniqueIndexes.map(index => {
    const item = months[index]

    return {
      text: `${item.month} ${item.year}`,
      x: points.value[index]?.x ?? 48,
    }
  })
})

/*
|--------------------------------------------------------------------------
| Income vs Expense
|--------------------------------------------------------------------------
*/

const incomeChartMax = computed(() => {
  const income = Number(summaryData.value.total_sales || 0)
  const expense = Number(summaryData.value.total_expenses || 0)

  const maximum = Math.max(income, expense, 0)

  if (maximum <= 0) return 1000

  const step = Math.ceil(maximum / 4 / 1000) * 1000

  return step * 4
})

const incomeYAxisLabels = computed(() => {
  return [
    incomeChartMax.value,
    incomeChartMax.value * 0.75,
    incomeChartMax.value * 0.5,
    incomeChartMax.value * 0.25,
    0,
  ].map(value => {
    return Number(value).toLocaleString('en-US')
  })
})

const bars = computed(() => {
  return [
    {
      label: 'Selected Period',
      x: 145,
      income: Number(summaryData.value.total_sales || 0),
      expense: Number(summaryData.value.total_expenses || 0),
    },
  ]
})

/*
|--------------------------------------------------------------------------
| Sales by Category
|--------------------------------------------------------------------------
*/

const categoryColors = [
  '#2878f5',
  '#10b981',
  '#ff8b36',
  '#9470ff',
  '#e74855',
  '#14b8a6',
  '#f59e0b',
  '#6366f1',
]

const categoryData = computed(() => {
  return dashboardData.value?.chart?.categories || []
})

const categoryTotal = computed(() => {
  return Number(
    dashboardData.value?.chart?.category_total || 0
  )
})

const donutStyle = computed(() => {
  if (!categoryData.value.length) {
    return {
      background: 'conic-gradient(#dfe8f4 0% 100%)',
    }
  }

  let currentPercentage = 0

  const segments = categoryData.value.map((category, index) => {
    const percentage = Number(category.percentage || 0)

    const start = currentPercentage
    const end = currentPercentage + percentage

    currentPercentage = end

    return `${categoryColors[index % categoryColors.length]} ${start}% ${end}%`
  })

  return {
    background: `conic-gradient(${segments.join(', ')})`,
  }
})

/*
|--------------------------------------------------------------------------
| Quick Reports
|--------------------------------------------------------------------------
*/

const reports = [
  {
    title: 'Sales Report',
    description: 'View daily, weekly, monthly sales details.',
    icon: 'bi bi-cart3',
    theme: 'blue',
    route: '/reports/sales',
  },
  {
    title: 'Purchase Report',
    description: 'View purchase history and supplier details.',
    icon: 'bi bi-box-seam',
    theme: 'green',
    route: '/reports/purchases',
  },
  {
    title: 'Stock Report',
    description: 'Check current stock, low stock and stock value.',
    icon: 'bi bi-boxes',
    theme: 'purple',
    route: '/reports/stock',
  },
  {
    title: 'Expense Report',
    description: 'View expense category wise details.',
    icon: 'bi bi-wallet2',
    theme: 'orange',
    route: '/reports/expenses',
  },
  {
    title: 'Profit & Loss',
    description: 'Get profit, loss and business performance.',
    icon: 'bi bi-graph-up-arrow',
    theme: 'green',
    route: '/reports/profit-loss',
  },
  {
    title: 'Due Report',
    description: 'Check customer and supplier due amounts.',
    icon: 'bi bi-cash-coin',
    theme: 'red',
    route: '/reports/due',
  },
]

/*
|--------------------------------------------------------------------------
| Helpers
|--------------------------------------------------------------------------
*/

function money(value) {
  return `৳ ${Number(value || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

function goReport(report) {
  router.push(report.route).catch(() => {
    notice.value = `${report.title} page is not connected yet.`
  })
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

.report-dashboard {
  --ink: #14294b;
  --muted: #61799e;
  --border: #dfe8f4;
  width: 100%;
  min-width: 0;
  padding: 25px 24px 30px;
  color: var(--ink);
  background: #f5f8fd;
  box-sizing: border-box;
  font-family: Inter, "Segoe UI", Arial, sans-serif;
}

.report-dashboard * {
  box-sizing: border-box;
}

.page-heading {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 29px;
}

.heading-icon {
  display: grid;
  place-items: center;
  flex: 0 0 46px;
  height: 46px;
  border-radius: 12px;
  color: #2878f5;
  background: #e8f1ff;
  font-size: 27px;
}

.heading-copy {
  min-width: 245px;
}

.heading-copy h1 {
  margin: 0 0 5px;
  font-size: 26px;
  line-height: 1.2;
  font-weight: 750;
  letter-spacing: -.55px;
}

.heading-copy p {
  margin: 0;
  color: var(--muted);
  font-size: 13px;
}

.date-tools {
  margin-left: auto;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
  flex-wrap: wrap;
}

.date-range {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 240px;
  height: 40px;
  padding: 0 13px;
  border: 1px solid var(--border);
  border-radius: 9px;
  background: white;
  color: #294267;
  font-size: 12px;
}

.date-range i:last-child {
  margin-left: auto;
  font-size: 10px;
}

.presets {
  display: flex;
  gap: 7px;
}

.presets button {
  height: 38px;
  padding: 0 15px;
  border: 1px solid transparent;
  border-radius: 8px;
  background: #edf1f7;
  color: #334a6d;
  font-size: 12px;
  cursor: pointer;
}

.presets button.active {
  background: #2878f5;
  color: #fff;
  box-shadow: 0 4px 10px #2878f526;
}

.custom-date-fields {
  display: flex;
  align-items: center;
  gap: 7px;
  width: 100%;
  justify-content: flex-end;
}

.custom-date-fields input {
  height: 35px;
  min-width: 130px;
  padding: 0 8px;
  border: 1px solid var(--border);
  border-radius: 7px;
  background: white;
  color: #294267;
  font-size: 11px;
}

.custom-date-fields span {
  color: var(--muted);
  font-size: 11px;
}

.apply-date-btn {
  height: 35px;
  padding: 0 13px;
  border: 0;
  border-radius: 7px;
  background: #2878f5;
  color: white;
  font-size: 11px;
  cursor: pointer;
}

.apply-date-btn:disabled {
  opacity: .5;
  cursor: not-allowed;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 20px;
  margin-bottom: 24px;
}

.summary-card {
  min-height: 154px;
  display: flex;
  align-items: flex-start;
  gap: 17px;
  padding: 21px 19px;
  border: 1px solid var(--border);
  border-radius: 9px;
  background: #fff;
}

.summary-card.blue {
  background: linear-gradient(120deg, #f7fbff, #fff);
  border-color: #cfe1ff;
}

.summary-card.green {
  background: linear-gradient(120deg, #f5fffb, #fff);
  border-color: #ccefe3;
}

.summary-card.purple {
  background: linear-gradient(120deg, #faf8ff, #fff);
  border-color: #e3d9ff;
}

.summary-card.orange {
  background: linear-gradient(120deg, #fffaf5, #fff);
  border-color: #f6e3d1;
}

.summary-icon {
  display: grid;
  place-items: center;
  flex: 0 0 49px;
  height: 49px;
  border-radius: 50%;
  color: #fff;
  font-size: 23px;
}

.blue .summary-icon {
  background: linear-gradient(145deg, #3b91ff, #1765ee);
}

.green .summary-icon {
  background: linear-gradient(145deg, #25d09b, #0eaa75);
}

.purple .summary-icon {
  background: linear-gradient(145deg, #9470ff, #6541dc);
}

.orange .summary-icon {
  background: linear-gradient(145deg, #ff9a28, #f05d0c);
}

.summary-title {
  margin: 5px 0 7px;
  color: #1d365b;
  font-size: 13px;
  white-space: nowrap;
}

.blue .summary-title {
  color: #1768ed;
}

.purple .summary-title {
  color: #7251e8;
}

.summary-value {
  color: #142c52;
  font-size: 23px;
  font-weight: 750;
  letter-spacing: -.45px;
  white-space: nowrap;
}

.change {
  display: flex;
  align-items: center;
  gap: 5px;
  margin: 13px 0 3px;
  color: #10b981;
  font-size: 14px;
  font-weight: 650;
}

.summary-card small {
  color: #526b90;
  font-size: 11px;
}

.charts-grid {
  display: grid;
  grid-template-columns: 1.38fr 1.12fr 1fr;
  gap: 17px;
  margin-bottom: 30px;
}

.panel {
  min-width: 0;
  min-height: 276px;
  padding: 17px 18px 13px;
  border: 1px solid var(--border);
  border-radius: 9px;
  background: #fff;
}

.panel-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
}

.panel-heading h2,
.section-title {
  margin: 0;
  color: #183153;
  font-size: 15px;
  font-weight: 750;
}

.panel-heading h2 {
  display: flex;
  align-items: center;
  gap: 12px;
}

.panel-heading h2 i {
  color: #236df0;
  font-size: 21px;
}

.income-panel .panel-heading h2 i,
.category-panel .panel-heading h2 i {
  color: #193d71;
}

.panel-heading select {
  max-width: 120px;
  height: 34px;
  padding: 0 9px;
  border: 1px solid var(--border);
  border-radius: 8px;
  color: #233d61;
  background: white;
  font-size: 11px;
}

.line-chart {
  width: 100%;
  height: auto;
  margin-top: 14px;
  overflow: visible;
}

.grid-lines line {
  stroke: #eaf0f8;
  stroke-width: 1;
}

.axis {
  fill: #6780a5;
  font-size: 10px;
}

.sales-line {
  fill: none;
  stroke: #2878f5;
  stroke-width: 2.5;
  stroke-linejoin: round;
  stroke-linecap: round;
}

.sales-point {
  fill: white;
  stroke: #2878f5;
  stroke-width: 2;
}

.chart-loading {
  margin-top: 5px;
  color: #6780a5;
  text-align: center;
  font-size: 11px;
}

.legend {
  display: flex;
  justify-content: center;
  gap: 19px;
  margin: 13px 0 6px;
  color: #536b90;
  font-size: 10px;
}

.legend span {
  display: flex;
  align-items: center;
  gap: 6px;
}

.dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex: 0 0 8px;
}

.blue-dot {
  background: #2878f5;
}

.orange-dot {
  background: #ff762b;
}

.bar-chart {
  width: 100%;
  height: auto;
  overflow: visible;
}

.income-bar {
  fill: #2878f5;
}

.expense-bar {
  fill: #ff8b36;
}

.bar-label {
  fill: #6780a5;
  font-size: 10px;
}

/* DONUT CHART */

.donut-layout {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 17px;
  min-height: 210px;
}

.donut {
  position: relative;
  display: grid;
  place-items: center;
  flex: 0 0 145px;
  width: 145px;
  height: 145px;
  border-radius: 50%;
}

.donut-empty {
  background: conic-gradient(#dfe8f4 0 100%);
}

.donut:before {
  content: "";
  position: absolute;
  inset: 24px;
  border-radius: 50%;
  background: #fff;
}

.donut-center {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  flex-direction: column;
  gap: 4px;
}

.donut-center strong {
  font-size: 14px;
  color: #19365e;
  white-space: nowrap;
}

.donut-center span {
  font-size: 10px;
  color: #62799a;
}

.category-list {
  display: flex;
  flex: 1;
  min-width: 0;
  flex-direction: column;
  justify-content: center;
  max-height: 200px;
  overflow-y: auto;
}

.category-empty {
  color: #8798b1;
  font-size: 11px;
  line-height: 1.6;
}

.category-item {
  padding: 8px 0;
  border-bottom: 1px solid #edf1f7;
}

.category-item:last-child {
  border-bottom: 0;
}

.category-info {
  display: flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
}

.category-color {
  width: 9px;
  height: 9px;
  flex: 0 0 9px;
  border-radius: 50%;
}

.category-name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  color: #536b90;
  font-size: 11px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.category-info strong {
  color: #19365e;
  font-size: 11px;
}

.category-amount {
  margin: 4px 0 0 16px;
  color: #8798b1;
  font-size: 10px;
}

.quick-section {
  margin-top: 1px;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.section-title i {
  color: #173c70;
  font-size: 20px;
}

.quick-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}

.quick-card {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-width: 0;
  min-height: 137px;
  padding: 14px 19px 10px;
  border: 1px solid var(--border);
  border-radius: 9px;
  background: white;
}

.quick-main {
  display: flex;
  gap: 13px;
  align-items: flex-start;
  min-width: 0;
}

.quick-icon {
  display: grid;
  place-items: center;
  flex: 0 0 48px;
  height: 48px;
  border-radius: 50%;
  color: white;
  font-size: 22px;
}

.quick-icon.blue {
  background: linear-gradient(145deg, #398fff, #1765ed);
}

.quick-icon.green {
  background: linear-gradient(145deg, #25d09b, #0eaa75);
}

.quick-icon.purple {
  background: linear-gradient(145deg, #9470ff, #6541dc);
}

.quick-icon.orange {
  background: linear-gradient(145deg, #ff9a28, #f05d0c);
}

.quick-icon.red {
  background: linear-gradient(145deg, #ff6973, #e64050);
}

.quick-main h3,
.export-card h3 {
  margin: 5px 0 9px;
  color: #19365d;
  font-size: 12px;
  font-weight: 750;
}

.quick-main p,
.export-card p {
  margin: 0;
  color: #61799e;
  font-size: 10.5px;
  line-height: 1.55;
}

.view-btn {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 9px;
  width: 100%;
  min-height: 33px;
  margin-top: 14px;
  border: 1px solid transparent;
  border-radius: 8px;
  font-size: 11px;
  font-weight: 650;
  cursor: pointer;
}

.view-btn.blue {
  color: #1768ed;
  background: #edf5ff;
  border-color: #e1edff;
}

.view-btn.green {
  color: #0ba46d;
  background: #edfbf5;
  border-color: #e0f6ec;
}

.view-btn.purple {
  color: #7148e5;
  background: #f3efff;
  border-color: #e8dfff;
}

.view-btn.orange {
  color: #ed6b16;
  background: #fff5eb;
  border-color: #ffead8;
}

.view-btn.red {
  color: #e74855;
  background: #fff0f1;
  border-color: #ffe1e4;
}

.export-card {
  grid-column: span 2;
  display: flex;
  align-items: center;
  gap: 20px;
  min-height: 137px;
  padding: 15px 20px;
  border: 1px solid #cfe2ff;
  border-radius: 9px;
  background: linear-gradient(110deg, #eef6ff, #f5f9ff);
}

.export-icon {
  position: relative;
  display: grid;
  place-items: center;
  flex: 0 0 105px;
  height: 96px;
  border: 2px solid #c5ddff;
  border-radius: 17px;
  color: #2678f5;
  background: linear-gradient(145deg, #e5f0ff, #fff);
  font-size: 54px;
}

.export-icon span {
  position: absolute;
  right: 9px;
  bottom: 7px;
  display: grid;
  place-items: center;
  width: 33px;
  height: 33px;
  border: 3px solid #eef6ff;
  border-radius: 50%;
  color: #fff;
  background: #2878f5;
  font-size: 15px;
}

.export-card h3 {
  margin-top: 0;
  font-size: 13px;
}

.export-card p {
  max-width: 350px;
  font-size: 11px;
}

.coming-btn {
  margin-top: 11px;
  padding: 9px 15px;
  border: 0;
  border-radius: 7px;
  background: #2878f5;
  color: white;
  font-size: 10px;
  font-weight: 650;
  cursor: pointer;
}

.loading-indicator {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
  padding: 15px;
  color: #61799e;
  font-size: 12px;
}

.loading-indicator i {
  font-size: 16px;
}

.toast-message {
  position: fixed;
  right: 24px;
  bottom: 24px;
  z-index: 1050;
  display: flex;
  align-items: center;
  gap: 10px;
  max-width: min(420px, calc(100vw - 32px));
  padding: 13px 15px;
  border: 1px solid #dbe7f7;
  border-radius: 10px;
  background: white;
  color: #254267;
  box-shadow: 0 12px 35px #17345d20;
  font-size: 12px;
}

.toast-message > i {
  color: #2878f5;
  font-size: 17px;
}

.toast-message button {
  margin-left: auto;
  border: 0;
  background: transparent;
  color: #526b90;
  cursor: pointer;
  font-size: 17px;
}

@media(max-width: 1450px) {
  .report-dashboard {
    padding: 22px 18px 26px;
  }

  .page-heading {
    flex-wrap: wrap;
  }

  .date-tools {
    max-width: 100%;
  }

  .summary-grid {
    gap: 13px;
  }

  .summary-card {
    padding: 18px 14px;
    gap: 12px;
  }

  .summary-value {
    font-size: 20px;
  }

  .charts-grid {
    grid-template-columns: 1.25fr 1fr;
  }

  .category-panel {
    grid-column: span 2;
    min-height: 225px;
  }

  .donut-layout {
    min-height: 165px;
  }

  .quick-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media(max-width: 1050px) {
  .page-heading {
    align-items: flex-start;
  }

  .date-tools {
    margin-left: 0;
    justify-content: flex-start;
  }

  .summary-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .charts-grid {
    grid-template-columns: 1fr;
  }

  .category-panel {
    grid-column: auto;
  }

  .quick-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media(max-width: 600px) {
  .report-dashboard {
    padding: 18px 12px 22px;
  }

  .heading-copy h1 {
    font-size: 22px;
  }

  .heading-copy p {
    font-size: 12px;
    line-height: 1.5;
  }

  .date-tools {
    width: 100%;
    align-items: stretch;
  }

  .date-range {
    min-width: 0;
    width: 100%;
  }

  .presets {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    width: 100%;
    gap: 5px;
  }

  .presets button {
    padding: 0 5px;
    font-size: 10px;
  }

  .custom-date-fields {
    flex-wrap: wrap;
    justify-content: flex-start;
  }

  .custom-date-fields input {
    flex: 1;
    min-width: 100px;
  }

  .summary-grid {
    gap: 10px;
  }

  .summary-card {
    min-height: 135px;
    flex-direction: column;
    gap: 9px;
    padding: 13px;
  }

  .summary-icon {
    flex-basis: 39px;
    width: 39px;
    height: 39px;
    font-size: 19px;
  }

  .summary-title {
    margin-top: 0;
    font-size: 11px;
  }

  .summary-value {
    font-size: 18px;
  }

  .change {
    margin-top: 8px;
    font-size: 12px;
  }

  .summary-card small {
    font-size: 10px;
  }

  .panel {
    padding: 14px 10px 10px;
  }

  .panel-heading h2 {
    gap: 8px;
    font-size: 13px;
  }

  .panel-heading h2 i {
    font-size: 17px;
  }

  .donut-layout {
    gap: 13px;
  }

  .donut {
    flex-basis: 125px;
    width: 125px;
    height: 125px;
  }

  .donut:before {
    inset: 21px;
  }

  .donut-center strong {
    font-size: 12px;
  }

  .quick-grid {
    grid-template-columns: 1fr;
    gap: 11px;
  }

  .quick-card {
    min-height: 130px;
  }

  .export-card {
    grid-column: auto;
    gap: 12px;
    padding: 13px;
  }

  .export-icon {
    flex-basis: 78px;
    height: 80px;
    font-size: 42px;
  }

  .export-icon span {
    width: 29px;
    height: 29px;
  }
}
</style>