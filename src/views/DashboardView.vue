
<template>
  <div class="dashboard-layout">
    <SidebarMenuView />

    <main class="shop-dashboard">
      <ShopTopbar />

      <!-- Dashboard Header -->
      <div class="dashboard-header">
        <div>
          <h2>Welcome, Admin</h2>
          <p>
            You have <strong>{{ summary.today_orders }} Orders</strong>, Today
          </p>
        </div>

        <!-- Date Filter -->
        <div class="dashboard-date-filter">
          <div class="date-input-group">
            <label>From</label>
            <input
              type="date"
              v-model="dateFrom"
              :max="dateTo || undefined"
              :disabled="loading"
            />
          </div>

          <div class="date-input-group">
            <label>To</label>
            <input
              type="date"
              v-model="dateTo"
              :min="dateFrom || undefined"
              :disabled="loading"
            />
          </div>

          <button
            class="date-apply-btn"
            :disabled="loading || !dateFrom || !dateTo"
            @click="applyDateFilter"
          >
            <i class="bi bi-funnel"></i>
            Apply
          </button>

          <button
            class="date-reset-btn"
            :disabled="loading"
            @click="resetDateFilter"
          >
            <i class="bi bi-arrow-counterclockwise"></i>
            Reset
          </button>
        </div>
      </div>

      <!-- Selected Date Range -->
      <div class="date-range-info">
        <i class="bi bi-calendar3"></i>
        <span>{{ dateRange }}</span>
      </div>

      <!-- Loading / Error -->
      <div v-if="loading" class="dashboard-message">
        <i class="bi bi-arrow-repeat spin"></i>
        Loading dashboard data...
      </div>

      <div v-if="error" class="dashboard-error">
        <i class="bi bi-exclamation-circle"></i>
        {{ error }}
        <button @click="fetchDashboard">Retry</button>
      </div>

      <template v-if="!loading && !error">

        <!-- Low Stock Alert -->
        <div v-if="showAlert && lowStockCount > 0" class="stock-alert">
          <i class="bi bi-exclamation-circle"></i>

          <span>
            <strong>{{ lowStockCount }} Products / Variants</strong>
            are running low on stock.

            <button @click="handleQuickAction('stock')">
              Manage Stock
            </button>
          </span>

          <button
            class="alert-close"
            aria-label="Close alert"
            @click="showAlert = false"
          >
            <i class="bi bi-x-lg"></i>
          </button>
        </div>

        <!-- Main Summary Cards -->
        <div class="summary-grid">
          <div
            v-for="card in summaryCards"
            :key="card.title"
            class="summary-card"
            :class="[
              card.color,
              { 'sales-clickable': card.title === 'Total Sales' }
            ]"
            :role="card.title === 'Total Sales' ? 'button' : undefined"
            :tabindex="card.title === 'Total Sales' ? 0 : undefined"
            @click="card.title === 'Total Sales' && openSalesModal()"
            @keydown.enter="card.title === 'Total Sales' && openSalesModal()"
            @keydown.space.prevent="card.title === 'Total Sales' && openSalesModal()"
          >
            <div class="summary-icon">
              <i :class="card.icon"></i>
            </div>

            <div class="summary-content">
              <span>{{ card.title }}</span>

              <div class="summary-bottom">
                <strong>{{ formatMoney(card.amount) }}</strong>
                <small>{{ card.description }}</small>
              </div>
            </div>
          </div>
        </div>

        <!-- Secondary Statistics -->
        <div class="secondary-grid">
          <div
            v-for="item in secondaryCards"
            :key="item.title"
            class="secondary-card"
            :class="{ 'cash-clickable': item.title === 'Current Cash' }"
            :role="item.title === 'Current Cash' ? 'button' : undefined"
            :tabindex="item.title === 'Current Cash' ? 0 : undefined"
            @click="item.title === 'Current Cash' && openCashModal()"
            @keydown.enter="item.title === 'Current Cash' && openCashModal()"
            @keydown.space.prevent="item.title === 'Current Cash' && openCashModal()"
          >
            <div class="secondary-top">
              <div>
                <h3>{{ formatMoney(item.amount) }}</h3>
                <p>{{ item.title }}</p>
              </div>

              <div class="secondary-icon" :class="item.color">
                <i :class="item.icon"></i>
              </div>
            </div>

            <div class="secondary-footer">
              <span>{{ item.description }}</span>

              <button
                v-if="item.title !== 'Current Cash'"
                @click.stop="viewDetails(item.title)"
              >
                View All
              </button>

              <button
                v-else
                class="cash-details-btn"
                @click.stop="openCashModal"
              >
                View Details
              </button>
            </div>
          </div>
        </div>

        <!-- Charts and Overview -->
        <div class="main-grid">

          <!-- Sales & Purchase Chart -->
          <section class="panel sales-panel">
            <div class="panel-header">
              <div class="panel-title">
                <span class="title-icon orange-icon">
                  <i class="bi bi-cart3"></i>
                </span>

                <h3>Sales &amp; Purchase</h3>
              </div>

              <div class="period-buttons">
                <button
                  v-for="period in periods"
                  :key="period"
                  :class="{ selected: selectedPeriod === period }"
                  :disabled="loading"
                  @click="selectedPeriod = period"
                >
                  {{ period }}
                </button>
              </div>
            </div>

            <div class="chart-content">
              <div class="chart-legends">
                <div class="legend-box">
                  <span class="legend-dot purchase-dot"></span>
                  <span>Total Purchase</span>
                  <strong>{{ formatMoney(chartTotals.purchase) }}</strong>
                </div>

                <div class="legend-box">
                  <span class="legend-dot sales-dot"></span>
                  <span>Total Sales</span>
                  <strong>{{ formatMoney(chartTotals.sales) }}</strong>
                </div>
              </div>

              <div class="bar-chart">
                <div class="y-axis">
                  <span>{{ formatCompact(chartMax) }}</span>
                  <span>{{ formatCompact(chartMax * 0.8) }}</span>
                  <span>{{ formatCompact(chartMax * 0.6) }}</span>
                  <span>{{ formatCompact(chartMax * 0.4) }}</span>
                  <span>{{ formatCompact(chartMax * 0.2) }}</span>
                  <span>0</span>
                </div>

                <div
                  v-if="chartData.length"
                  class="chart-plot"
                  :style="{
                    gridTemplateColumns: `repeat(${chartData.length}, minmax(0, 1fr))`
                  }"
                >
                  <div
                    v-for="month in chartData"
                    :key="month.year + '-' + month.label"
                    class="bar-column"
                  >
                    <div class="bar-pair">
                      <div
                        class="bar purchase-bar"
                        :style="{ height: month.purchaseHeight + '%' }"
                        :title="`Purchase: ${formatMoney(month.purchase)}`"
                      ></div>

                      <div
                        class="bar sales-bar"
                        :style="{ height: month.salesHeight + '%' }"
                        :title="`Sales: ${formatMoney(month.sales)}`"
                      ></div>
                    </div>

                    <span class="month-label">
                      {{ month.label }}
                    </span>
                  </div>
                </div>

                <div v-else class="chart-empty">
                  No sales or purchase data available.
                </div>
              </div>
            </div>
          </section>

          <!-- Overall Information -->
          <section class="panel overall-panel">
            <div class="panel-header">
              <div class="panel-title">
                <span class="title-icon blue-icon">
                  <i class="bi bi-bar-chart-line"></i>
                </span>

                <h3>Overall Information</h3>
              </div>
            </div>

            <div class="overall-content">
              <div class="overview-stats">

                <div class="overview-stat">
                  <i class="bi bi-box-seam stat-blue"></i>
                  <span>Products</span>
                  <strong>{{ summary.total_products }}</strong>
                </div>

                <div class="overview-stat">
                  <i class="bi bi-people stat-green"></i>
                  <span>Customers</span>
                  <strong>{{ summary.total_customers }}</strong>
                </div>

                <div class="overview-stat">
                  <i class="bi bi-truck stat-red"></i>
                  <span>Suppliers</span>
                  <strong>{{ summary.total_suppliers }}</strong>
                </div>

              </div>

              <div class="customer-section">
                <div class="customer-heading">
                  <h4>Customer Overview</h4>

                  <select v-model="customerPeriod" :disabled="loading">
                    <option value="Today">Today</option>
                    <option value="This Week">This Week</option>
                    <option value="This Month">This Month</option>
                    <option value="This Year">This Year</option>
                  </select>
                </div>

                <div class="customer-overview">
                  <div
                    class="donut-chart"
                    :style="{
                      background: `conic-gradient(
                        #168f7e 0% ${customerOverview.returning_percentage}%,
                        #df5a32 ${customerOverview.returning_percentage}% 100%
                      )`
                    }"
                  >
                    <div class="donut-inner"></div>
                  </div>

                  <div class="customer-numbers">
                    <div>
                      <strong>
                        {{ customerOverview.returning_percentage }}%
                      </strong>
                      <span>Returning</span>
                      <small>
                        {{ customerOverview.returning_customers }} Customers
                      </small>
                    </div>

                    <div>
                      <strong>
                        {{ customerOverview.new_percentage }}%
                      </strong>
                      <span>New</span>
                      <small>
                        {{ customerOverview.new_customers }} Customers
                      </small>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>

        <!-- Quick Actions -->
        <section class="quick-actions-section">
          <div class="section-heading">
            <div>
              <h3>Quick Actions</h3>
              <p>Frequently used shop operations</p>
            </div>
          </div>

          <div class="quick-actions">
            <button
              v-for="action in quickActions"
              :key="action.id"
              class="quick-action-card"
              @click="handleQuickAction(action.id)"
            >
              <span
                class="quick-action-icon"
                :class="action.color"
              >
                <i :class="action.icon"></i>
              </span>

              <span class="quick-action-text">
                <strong>{{ action.title }}</strong>
                <small>{{ action.description }}</small>
              </span>

              <i class="bi bi-arrow-up-right action-arrow"></i>
            </button>
          </div>
        </section>

        <!-- Quick Action Message -->
        <div v-if="activeQuickAction" class="action-message">
          <span>{{ actionMessage }}</span>

          <button
            aria-label="Close message"
            @click="activeQuickAction = ''"
          >
            <i class="bi bi-x-lg"></i>
          </button>
        </div>

      </template>

      <!-- Total Sales Modal -->
      <div
        v-if="showSalesModal"
        class="cash-modal-overlay"
        @click.self="closeSalesModal"
        @keydown.esc="closeSalesModal"
      >
        <div class="cash-modal sales-modal">
          <div class="cash-modal-header">
            <div>
              <h3>Total Sales Breakdown</h3>
              <p>Payment method-wise total sales</p>
            </div>

            <button
              class="cash-modal-close"
              aria-label="Close"
              @click="closeSalesModal"
            >
              <i class="bi bi-x-lg"></i>
            </button>
          </div>

          <div class="cash-modal-total">
            <span>Total Sales</span>
            <strong>{{ formatMoney(summary.total_sales) }}</strong>
          </div>

          <div class="cash-table-wrapper">
            <table class="cash-table">
              <thead>
                <tr>
                  <th>Payment Method</th>
                  <th>Total Sales</th>
                </tr>
              </thead>

              <tbody>
                <tr
                  v-for="method in salesMethodRows"
                  :key="method.key"
                >
                  <td>
                    <div class="cash-method-name">
                      <span :class="['method-dot', `dot-${method.key}`]"></span>
                      {{ method.label }}
                    </div>
                  </td>

                  <td class="cash-in">
                    {{ formatMoney(method.amount) }}
                  </td>
                </tr>
              </tbody>

              <tfoot>
                <tr>
                  <th>Total</th>
                  <th class="cash-in">
                    {{ formatMoney(salesBreakdownTotal) }}
                  </th>
                </tr>
              </tfoot>
            </table>
          </div>

          <div class="cash-modal-note">
            <i class="bi bi-info-circle"></i>
            This breakdown shows the full sale amount for each payment method, including unpaid amounts.
          </div>

          <div class="cash-modal-footer">
            <button @click="closeSalesModal">Close</button>
          </div>
        </div>
      </div>

      <!-- Current Cash Modal -->
      <div
        v-if="showCashModal"
        class="cash-modal-overlay"
        @click.self="closeCashModal"
        @keydown.esc="closeCashModal"
      >
        <div class="cash-modal">
          <div class="cash-modal-header">
            <div>
              <h3>Current Cash Breakdown</h3>
              <p>Payment method-wise cash in and cash out</p>
            </div>

            <button
              class="cash-modal-close"
              aria-label="Close"
              @click="closeCashModal"
            >
              <i class="bi bi-x-lg"></i>
            </button>
          </div>

          <div class="cash-modal-total">
            <span>Current Cash Balance</span>
            <strong>{{ formatMoney(summary.current_cash) }}</strong>
          </div>

          <div class="cash-table-wrapper">
            <table class="cash-table">
              <thead>
                <tr>
                  <th>Payment Method</th>
                  <th>Cash In</th>
                  <th>Cash Out</th>
                  <th>Balance</th>
                </tr>
              </thead>

              <tbody>
                <tr
                  v-for="method in cashMethodRows"
                  :key="method.key"
                >
                  <td>
                    <div class="cash-method-name">
                      <span :class="['method-dot', `dot-${method.key}`]"></span>
                      {{ method.label }}
                    </div>
                  </td>

                  <td class="cash-in">
                    {{ formatMoney(method.cash_in) }}
                  </td>

                  <td class="cash-out">
                    {{ formatMoney(method.cash_out) }}
                  </td>

                  <td
                    :class="method.balance >= 0 ? 'cash-positive' : 'cash-negative'"
                  >
                    {{ formatMoney(method.balance) }}
                  </td>
                </tr>
              </tbody>

              <tfoot>
                <tr>
                  <th>Total</th>
                  <th class="cash-in">{{ formatMoney(cashBreakdownTotals.cash_in) }}</th>
                  <th class="cash-out">{{ formatMoney(cashBreakdownTotals.cash_out) }}</th>
                  <th>{{ formatMoney(cashBreakdownTotals.balance) }}</th>
                </tr>
              </tfoot>
            </table>
          </div>

          <div class="cash-modal-note">
            <i class="bi bi-info-circle"></i>
            Others includes expenses and transactions without a recorded payment method.
          </div>

          <div class="cash-modal-footer">
            <button @click="closeCashModal">Close</button>
          </div>
        </div>
      </div>

    </main>
  </div>
</template>

<script setup>
import { computed, ref, watch, onMounted } from 'vue'
import { useRouter } from 'vue-router'

import api from '@/services/api'

import SidebarMenuView from './SidebarMenuView.vue'
import ShopTopbar from './ShopTopbar.vue'

const router = useRouter()

// --------------------------------------------------
// State
// --------------------------------------------------

const loading = ref(true)
const error = ref('')

const showAlert = ref(true)
const selectedPeriod = ref('1Y')
const customerPeriod = ref('Today')
const activeQuickAction = ref('')

const showCashModal = ref(false)
const showSalesModal = ref(false)

const dateRange = ref('Loading...')

const periods = ['1M', '3M', '6M', '1Y']

// Date Filter
const currentYear = new Date().getFullYear()

const dateFrom = ref(`${currentYear}-01-01`)
const dateTo = ref(`${currentYear}-12-31`)

const appliedDateFrom = ref(dateFrom.value)
const appliedDateTo = ref(dateTo.value)

// --------------------------------------------------
// Dashboard Data
// --------------------------------------------------

const summary = ref({
  total_sales: 0,
  total_discount: 0,
  sales_return: 0,

  // Product Exchange
  total_exchange_count: 0,
  total_exchange_difference: 0,

  net_sales: 0,
  total_purchase: 0,
  purchase_return: 0,
  total_profit: 0,
  gross_profit: 0,
  total_expenses: 0,
  payment_received: 0,
  customer_outstanding_due: 0,
  supplier_outstanding_due: 0,
  current_cash: 0,
  today_orders: 0,
  total_sale_count: 0,
  total_purchase_count: 0,
  total_products: 0,
  total_customers: 0,
  total_suppliers: 0,
})

const cashBreakdown = ref({})

// Total Sales payment method breakdown
const salesBreakdown = ref({
  cash: 0,
  card: 0,
  bkash: 0,
  nagad: 0,
})

const chartMonths = ref([])

const lowStockProducts = ref([])
const lowStockVariants = ref([])

const customerOverview = ref({
  new_customers: 0,
  returning_customers: 0,
  new_percentage: 0,
  returning_percentage: 0,
})

// --------------------------------------------------
// Format Helpers
// --------------------------------------------------

function formatMoney(value) {
  const amount = Number(value || 0)

  const formatted = Math.abs(amount).toLocaleString('en-BD', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })

  return amount < 0 ? `-৳${formatted}` : `৳${formatted}`
}

function formatCompact(value) {
  const amount = Number(value || 0)

  if (amount >= 10000000) {
    return (amount / 10000000).toFixed(1) + 'Cr'
  }

  if (amount >= 100000) {
    return (amount / 100000).toFixed(1) + 'L'
  }

  if (amount >= 1000) {
    return (amount / 1000).toFixed(1) + 'k'
  }

  return amount.toFixed(0)
}

function formatDate(date) {
  if (!date) return ''

  const parsed = new Date(date + 'T00:00:00')

  return parsed.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

// --------------------------------------------------
// Total Sales Modal
// --------------------------------------------------

const salesMethodRows = computed(() => {
  const methods = [
    { key: 'cash', label: 'Cash' },
    { key: 'card', label: 'Card' },
    { key: 'bkash', label: 'bKash' },
    { key: 'nagad', label: 'Nagad' },
  ]

  return methods.map(method => ({
    ...method,
    amount: Number(salesBreakdown.value?.[method.key] || 0),
  }))
})

const salesBreakdownTotal = computed(() => {
  return salesMethodRows.value.reduce(
    (total, method) => total + method.amount,
    0,
  )
})

function openSalesModal() {
  showSalesModal.value = true
}

function closeSalesModal() {
  showSalesModal.value = false
}

// --------------------------------------------------
// Current Cash Modal
// --------------------------------------------------

const cashMethodRows = computed(() => {
  const methods = [
    { key: 'cash', label: 'Cash' },
    { key: 'card', label: 'Card' },
    { key: 'bkash', label: 'bKash' },
    { key: 'nagad', label: 'Nagad' },
    { key: 'others', label: 'Others' },
  ]

  return methods.map(method => {
    const item = cashBreakdown.value?.[method.key] || {}

    return {
      ...method,
      cash_in: Number(item.cash_in || 0),
      cash_out: Number(item.cash_out || 0),
      balance: Number(item.balance || 0),
    }
  })
})

const cashBreakdownTotals = computed(() => {
  const totals = cashMethodRows.value.reduce(
    (result, method) => {
      result.cash_in += method.cash_in
      result.cash_out += method.cash_out
      result.balance += method.balance

      return result
    },
    {
      cash_in: 0,
      cash_out: 0,
      balance: 0,
    },
  )

  return {
    cash_in: totals.cash_in,
    cash_out: totals.cash_out,
    balance: totals.balance,
  }
})

function openCashModal() {
  showCashModal.value = true
}

function closeCashModal() {
  showCashModal.value = false
}

// --------------------------------------------------
// Date Filter Actions
// --------------------------------------------------

function applyDateFilter() {
  if (!dateFrom.value || !dateTo.value) {
    error.value = 'Please select both From Date and To Date.'
    return
  }

  if (dateFrom.value > dateTo.value) {
    error.value = 'From Date cannot be later than To Date.'
    return
  }

  appliedDateFrom.value = dateFrom.value
  appliedDateTo.value = dateTo.value

  fetchDashboard()
}

function resetDateFilter() {
  const year = new Date().getFullYear()

  dateFrom.value = `${year}-01-01`
  dateTo.value = `${year}-12-31`

  appliedDateFrom.value = dateFrom.value
  appliedDateTo.value = dateTo.value

  fetchDashboard()
}

// --------------------------------------------------
// Summary Cards
// --------------------------------------------------

const summaryCards = computed(() => [
  {
    title: 'Total Sales',
    amount: summary.value.total_sales,
    description: 'Selected period',
    icon: 'bi bi-cart-check',
    color: 'sales-color',
  },
  {
    title: 'Total Discount',
    amount: summary.value.total_discount,
    description: 'Selected period',
    icon: 'bi bi-percent',
    color: 'discount-color',
  },
  {
    title: 'Sales Return',
    amount: summary.value.sales_return,
    description: 'Selected period',
    icon: 'bi bi-arrow-return-left',
    color: 'return-color',
  },
  {
    title: 'Product Exchange',
    amount: summary.value.total_exchange_difference,
    description: `${Number(summary.value.total_exchange_count || 0)} Exchanges · Selected period`,
    icon: 'bi bi-arrow-left-right',
    color: 'exchange-color',
  },
  {
    title: 'Total Purchase',
    amount: summary.value.total_purchase,
    description: 'Selected period',
    icon: 'bi bi-bag-check',
    color: 'purchase-color',
  },
  {
    title: 'Purchase Return',
    amount: summary.value.purchase_return,
    description: 'Selected period',
    icon: 'bi bi-arrow-counterclockwise',
    color: 'purchase-return-color',
  },
])

// --------------------------------------------------
// Secondary Cards
// --------------------------------------------------

const secondaryCards = computed(() => [
  {
    title: 'Total Profit',
    amount: summary.value.total_profit,
    description: 'After expenses',
    icon: 'bi bi-graph-up-arrow',
    color: 'secondary-green',
  },
  {
    title: 'Total Expenses',
    amount: summary.value.total_expenses,
    description: 'Selected period',
    icon: 'bi bi-wallet2',
    color: 'secondary-orange',
  },
  {
    title: 'Payment Received',
    amount: summary.value.payment_received,
    description: 'Selected period',
    icon: 'bi bi-cash-stack',
    color: 'secondary-blue',
  },
  {
    title: 'Customer Due',
    amount: summary.value.customer_outstanding_due,
    description: 'Current outstanding',
    icon: 'bi bi-person-exclamation',
    color: 'secondary-red',
  },
  {
    title: 'Supplier Due',
    amount: summary.value.supplier_outstanding_due,
    description: 'Current payable',
    icon: 'bi bi-truck',
    color: 'secondary-purple',
  },
  {
    title: 'Current Cash',
    amount: summary.value.current_cash,
    description: 'Available shop balance',
    icon: 'bi bi-cash-coin',
    color: 'secondary-green',
  },
])

// --------------------------------------------------
// Chart
// --------------------------------------------------

const chartData = computed(() => {
  const months = chartMonths.value

  const maxValue = Math.max(
    1,
    ...months.map(month => Math.max(
      Number(month.sales || 0),
      Number(month.purchases || 0),
    )),
  )

  return months.map(month => ({
    label: month.month,
    year: month.year,
    sales: Number(month.sales || 0),
    purchase: Number(month.purchases || 0),

    salesHeight: Math.max(
      2,
      (Number(month.sales || 0) / maxValue) * 100,
    ),

    purchaseHeight: Math.max(
      2,
      (Number(month.purchases || 0) / maxValue) * 100,
    ),
  }))
})

const chartMax = computed(() => {
  return Math.max(
    1,
    ...chartMonths.value.map(month => Math.max(
      Number(month.sales || 0),
      Number(month.purchases || 0),
    )),
  )
})

const chartTotals = computed(() => ({
  sales: chartMonths.value.reduce(
    (total, month) => total + Number(month.sales || 0),
    0,
  ),

  purchase: chartMonths.value.reduce(
    (total, month) => total + Number(month.purchases || 0),
    0,
  ),
}))

// --------------------------------------------------
// Low Stock
// --------------------------------------------------

const lowStockCount = computed(() => {
  return lowStockProducts.value.length + lowStockVariants.value.length
})

// --------------------------------------------------
// Quick Actions
// --------------------------------------------------

const quickActions = [
  {
    id: 'sale',
    title: 'New Sale',
    description: 'Create a new sales invoice',
    icon: 'bi bi-cart-plus',
    color: 'quick-blue',
  },
  {
    id: 'product',
    title: 'Add Product',
    description: 'Add a new product to inventory',
    icon: 'bi bi-box-seam',
    color: 'quick-purple',
  },
  {
    id: 'stock',
    title: 'Manage Stock',
    description: 'Manage your product list',
    icon: 'bi bi-boxes',
    color: 'quick-blue',
  },
  {
    id: 'purchase',
    title: 'New Purchase',
    description: 'Create a new purchase',
    icon: 'bi bi-bag-plus',
    color: 'quick-purple',
  },
]

// --------------------------------------------------
// Fetch Dashboard API
// --------------------------------------------------

async function fetchDashboard() {
  loading.value = true
  error.value = ''

  try {
    const response = await api.get('/dashboard', {
      params: {
        date_from: appliedDateFrom.value,
        date_to: appliedDateTo.value,

        period: selectedPeriod.value.toLowerCase(),

        customer_period: customerPeriod.value
          .toLowerCase()
          .replace('this ', ''),
      },
    })

    const data = response.data

    if (!data.success) {
      throw new Error('Unable to load dashboard data.')
    }

    summary.value = {
      ...summary.value,
      ...data.summary,
    }

    // Total Sales Payment Method Breakdown
    salesBreakdown.value = {
      cash: Number(data.total_sales_breakdown?.cash || 0),
      card: Number(data.total_sales_breakdown?.card || 0),
      bkash: Number(data.total_sales_breakdown?.bkash || 0),
      nagad: Number(data.total_sales_breakdown?.nagad || 0),
    }

    // Current Cash Payment Method Breakdown
    cashBreakdown.value = data.current_cash_breakdown || {}

    chartMonths.value = data.chart?.months || []

    customerOverview.value = {
      ...customerOverview.value,
      ...(data.customer_overview || {}),
    }

    lowStockProducts.value = data.low_stock?.products || []
    lowStockVariants.value = data.low_stock?.variants || []

    if (data.date_range) {
      dateRange.value =
        `${formatDate(data.date_range.from)} - ${formatDate(data.date_range.to)}`
    }

  } catch (err) {
    console.error('Dashboard API Error:', err)

    error.value =
      err.response?.data?.message ||
      err.message ||
      'Dashboard data could not be loaded.'

  } finally {
    loading.value = false
  }
}

// --------------------------------------------------
// Watch Filters
// --------------------------------------------------

watch(
  [selectedPeriod, customerPeriod],
  () => {
    fetchDashboard()
  },
)

// --------------------------------------------------
// Quick Action Navigation
// --------------------------------------------------

function handleQuickAction(action) {
  activeQuickAction.value = action

  const routes = {
    sale: '/new-sale',
    product: '/productAdd',
    stock: '/stock',
    purchase: '/purchases/create',
  }

  if (routes[action]) {
    router.push(routes[action])
  }
}

function viewDetails(title) {
  const routes = {
    'Total Profit': '/reports/profit-loss',
    'Total Expenses': '/all-expenses',
    'Payment Received': '/reports/sales',
    'Customer Due': '/reports/due',
    'Supplier Due': '/reports/supplier-due',
  }

  if (routes[title]) {
    router.push(routes[title])
  }
}

const actionMessage = computed(() => {
  const messages = {
    sale: 'Opening New Sale...',
    product: 'Opening Add Product...',
    stock: 'Opening Stock Management...',
    purchase: 'Opening New Purchase...',
  }

  return messages[activeQuickAction.value] || ''
})

// --------------------------------------------------
// Initial Load
// --------------------------------------------------

onMounted(() => {
  fetchDashboard()
})
</script>

<style scoped>
.dashboard-layout {
  display: flex;
  min-height: 100vh;
  width: 100%;
  background: #f8f9fb;
}

.shop-dashboard {
  flex: 1;
  width: 100%;
  min-width: 0;
  margin: 0;
  padding: 24px;
  box-sizing: border-box;
  background: #f8f9fb;
  color: #202938;
  font-family: Arial, Helvetica, sans-serif;
}

.dashboard-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 26px;
}

.dashboard-header h2 {
  margin: 0 0 8px;
  font-size: 27px;
  font-weight: 700;
  letter-spacing: -0.7px;
}

.dashboard-header p {
  margin: 0;
  color: #777f8d;
  font-size: 13px;
}

.dashboard-header p strong {
  color: #f39a3d;
}

/* Date Filter */

.dashboard-date-filter {
  display: flex;
  align-items: flex-end;
  flex-wrap: wrap;
  gap: 9px;
  padding: 10px;
  border: 1px solid #e4e7ed;
  border-radius: 9px;
  background: #fff;
}

.date-input-group {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.date-input-group label {
  color: #697281;
  font-size: 10px;
  font-weight: 600;
}

.date-input-group input {
  width: 145px;
  min-width: 0;
  padding: 9px 8px;
  border: 1px solid #e4e7ed;
  border-radius: 7px;
  outline: none;
  color: #414a59;
  background: #fff;
  font-family: inherit;
  font-size: 11px;
}

.date-input-group input:focus {
  border-color: #3568e8;
}

.date-apply-btn,
.date-reset-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 10px 12px;
  border: 0;
  border-radius: 7px;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
}

.date-apply-btn {
  background: #3568e8;
  color: #fff;
}

.date-reset-btn {
  background: #f0f2f6;
  color: #525d6d;
}

.date-apply-btn:disabled,
.date-reset-btn:disabled {
  opacity: 0.5;
  cursor: wait;
}

.date-range-info {
  display: flex;
  align-items: center;
  gap: 7px;
  margin: -13px 0 20px;
  color: #697281;
  font-size: 11px;
}

.dashboard-message,
.dashboard-error {
  padding: 15px;
  margin-bottom: 20px;
  border-radius: 9px;
  font-size: 13px;
}

.dashboard-message {
  background: #fff;
  color: #526174;
}

.dashboard-error {
  display: flex;
  align-items: center;
  gap: 10px;
  background: #fff0ef;
  color: #c0392b;
}

.dashboard-error button {
  margin-left: auto;
  border: 0;
  background: transparent;
  color: #c0392b;
  cursor: pointer;
  font-weight: 700;
}

.spin {
  display: inline-block;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.stock-alert {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 13px 15px;
  margin-bottom: 23px;
  border: 1px solid #ffebe3;
  border-radius: 9px;
  background: #fff1ec;
  color: #656b75;
  font-size: 12px;
}

.stock-alert > i {
  color: #d9674b;
  font-size: 17px;
}

.stock-alert strong {
  color: #d64e3c;
}

.stock-alert button:not(.alert-close) {
  padding: 0;
  border: 0;
  background: none;
  color: #d64e3c;
  text-decoration: underline;
  cursor: pointer;
}

.alert-close {
  margin-left: auto;
  padding: 3px;
  border: 0;
  background: transparent;
  color: #747b86;
  cursor: pointer;
}

.summary-grid,
.secondary-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 18px;
  margin-bottom: 19px;
}

.summary-card {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  min-height: 88px;
  padding: 17px;
  border-radius: 9px;
  color: white;
}

.sales-color { background: #ff9f43; }
.discount-color { background: #8150d9; }
.return-color { background: #102c4c; }
.exchange-color { background: #6f42c1; }
.purchase-color { background: #119787; }
.purchase-return-color { background: #205ce9; }

/* Total Sales clickable card */
.sales-clickable {
  cursor: pointer;
  transition: box-shadow 0.2s, transform 0.2s;
}

.sales-clickable:hover {
  box-shadow: 0 5px 16px #ff9f4330;
  transform: translateY(-2px);
}

.sales-clickable:focus-visible {
  outline: 2px solid #3568e8;
  outline-offset: 3px;
}

.summary-icon {
  display: grid;
  place-items: center;
  flex: 0 0 42px;
  width: 42px;
  height: 42px;
  border-radius: 10px;
  background: #fff;
  color: #344256;
  font-size: 22px;
}

.summary-content {
  flex: 1;
  min-width: 0;
}

.summary-content > span {
  display: block;
  margin-bottom: 6px;
  font-size: 12px;
}

.summary-bottom {
  display: flex;
  flex-direction: column;
  gap: 5px;
  margin-top: 8px;
}

.summary-bottom > strong {
  font-size: 17px;
  overflow-wrap: anywhere;
}

.summary-bottom small {
  font-size: 10px;
  opacity: 0.9;
}

.secondary-card {
  min-width: 0;
  padding: 17px;
  border: 1px solid #e7eaf0;
  border-radius: 10px;
  background: #fff;
}

/* Current Cash clickable card */
.cash-clickable {
  cursor: pointer;
  transition: border-color 0.2s, box-shadow 0.2s, transform 0.2s;
}

.cash-clickable:hover {
  border-color: #138b78;
  box-shadow: 0 5px 16px #138b7815;
  transform: translateY(-2px);
}

.cash-clickable:focus-visible {
  outline: 2px solid #138b78;
  outline-offset: 3px;
}

.secondary-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.secondary-top h3 {
  margin: 0 0 6px;
  font-size: 20px;
  font-weight: 700;
  overflow-wrap: anywhere;
}

.secondary-top p {
  margin: 0;
  color: #737c8b;
  font-size: 12px;
}

.secondary-icon {
  display: grid;
  place-items: center;
  flex: 0 0 42px;
  width: 42px;
  height: 42px;
  border-radius: 10px;
  font-size: 20px;
}

.secondary-green { background: #e3f8ee; color: #138b78; }
.secondary-orange { background: #fff0df; color: #e28b2e; }
.secondary-blue { background: #eaf0ff; color: #3466e7; }
.secondary-red { background: #ffe8e8; color: #d84f50; }
.secondary-purple { background: #f1eaff; color: #8150d9; }

.secondary-footer {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-top: 17px;
  color: #8a92a0;
  font-size: 10px;
}

.secondary-footer button {
  margin-left: auto;
  padding: 0;
  border: 0;
  background: transparent;
  color: #3568e8;
  font-size: 11px;
  cursor: pointer;
}

.secondary-footer .cash-details-btn {
  color: #138b78;
  font-weight: 700;
}

.main-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr);
  gap: 19px;
  margin-bottom: 22px;
}

.panel {
  min-width: 0;
  overflow: hidden;
  border: 1px solid #e7eaf0;
  border-radius: 11px;
  background: #fff;
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 17px 18px;
  border-bottom: 1px solid #eef0f4;
}

.panel-title {
  display: flex;
  align-items: center;
  gap: 10px;
}

.panel-title h3 {
  margin: 0;
  font-size: 15px;
  font-weight: 700;
}

.title-icon {
  display: grid;
  place-items: center;
  flex: 0 0 29px;
  width: 29px;
  height: 29px;
  border-radius: 8px;
  font-size: 15px;
}

.orange-icon { background: #fff2e5; color: #f39b39; }
.blue-icon { background: #eaf0ff; color: #3466e7; }

.period-buttons {
  display: flex;
  flex-wrap: nowrap;
  overflow-x: auto;
  border: 1px solid #f0f1f4;
  border-radius: 7px;
}

.period-buttons button {
  padding: 8px 9px;
  border: 0;
  border-right: 1px solid #f0f1f4;
  background: #f8f9fb;
  color: #626a77;
  font-size: 10px;
  cursor: pointer;
}

.period-buttons button:last-child { border-right: 0; }
.period-buttons button.selected { background: #ed642d; color: white; }
.period-buttons button:disabled { opacity: 0.5; cursor: wait; }

.chart-content { padding: 19px 18px 15px; }

.chart-legends {
  display: flex;
  gap: 8px;
  margin-bottom: 20px;
}

.legend-box {
  display: grid;
  grid-template-columns: 7px auto;
  gap: 6px;
  align-items: center;
  padding: 10px 9px;
  border: 1px solid #e8ebf0;
  border-radius: 9px;
  color: #6f7785;
  font-size: 11px;
}

.legend-box strong {
  grid-column: 1 / -1;
  color: #202938;
  font-size: 15px;
  overflow-wrap: anywhere;
}

.legend-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
}

.purchase-dot { background: #ffe0c5; }
.sales-dot { background: #ff9f43; }

.bar-chart {
  display: flex;
  height: 255px;
  min-width: 0;
  padding-top: 5px;
}

.y-axis {
  display: flex;
  flex: 0 0 37px;
  flex-direction: column;
  justify-content: space-between;
  align-items: stretch;
  padding: 0 0 28px;
  color: #7c8490;
  font-size: 10px;
}

.chart-plot {
  display: grid;
  align-items: stretch;
  gap: 8px;
  flex: 1;
  min-width: 0;
  border-bottom: 1px solid #e4e7ec;
  background: repeating-linear-gradient(
    to bottom,
    transparent 0,
    transparent 39px,
    #f0f2f6 40px
  );
}

.bar-column {
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  min-width: 0;
  height: 100%;
}

.bar-pair {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: 3px;
  height: calc(100% - 23px);
}

.bar {
  width: 48%;
  max-width: 31px;
  min-height: 3px;
  border-radius: 6px 6px 0 0;
  transition: height 0.25s ease;
}

.purchase-bar { background: #ffe1c7; }
.sales-bar { background: #ff9f43; }

.month-label {
  height: 23px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #737b88;
  font-size: 10px;
  white-space: nowrap;
}

.chart-empty {
  display: grid;
  place-items: center;
  flex: 1;
  color: #929baa;
  font-size: 12px;
}

.overall-content { padding: 18px; }

.overview-stats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}

.overview-stat {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 9px;
  min-width: 0;
  padding: 16px 5px;
  border: 1px solid #e7e9ee;
  border-radius: 9px;
  background: #fcfcfd;
}

.overview-stat > i { font-size: 23px; }
.overview-stat > span { color: #697281; font-size: 10px; }
.overview-stat > strong { font-size: 15px; }

.stat-blue { color: #3263e8; }
.stat-red { color: #d84f50; }
.stat-green { color: #138b78; }

.customer-section {
  margin: 18px -18px -18px;
  padding: 17px 18px 18px;
  border-top: 1px solid #e9ebf0;
}

.customer-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 20px;
}

.customer-heading h4 {
  margin: 0;
  font-size: 12px;
  font-weight: 700;
}

.customer-heading select {
  max-width: 115px;
  padding: 8px 9px;
  border: 1px solid #e5e8ee;
  border-radius: 7px;
  background: white;
  font-size: 10px;
  color: #545e6e;
}

.customer-overview {
  display: flex;
  align-items: center;
  justify-content: space-around;
  gap: 12px;
}

.donut-chart {
  display: grid;
  place-items: center;
  width: 110px;
  height: 110px;
  flex: 0 0 110px;
  border-radius: 50%;
  position: relative;
}

.donut-inner {
  width: 76px;
  height: 76px;
  border-radius: 50%;
  background: white;
}

.customer-numbers {
  display: flex;
  gap: 15px;
}

.customer-numbers > div {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.customer-numbers > div + div {
  padding-left: 13px;
  border-left: 1px solid #e9ebf0;
}

.customer-numbers strong { font-size: 20px; }

.customer-numbers span {
  color: #c85e4b;
  font-size: 10px;
  white-space: nowrap;
}

.customer-numbers > div + div span { color: #258c7d; }

.customer-numbers small {
  align-self: flex-start;
  padding: 4px 6px;
  border-radius: 4px;
  background: #e1f6ec;
  color: #16875e;
  font-size: 9px;
}

.quick-actions-section { margin-bottom: 20px; }

.section-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 15px;
}

.section-heading h3 {
  margin: 0 0 5px;
  color: #202938;
  font-size: 17px;
}

.section-heading p {
  margin: 0;
  color: #7a8391;
  font-size: 12px;
}

.quick-actions {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 15px;
}

.quick-action-card {
  display: flex;
  align-items: center;
  gap: 11px;
  min-width: 0;
  padding: 17px 14px;
  border: 1px solid #e6e9ef;
  border-radius: 10px;
  background: white;
  text-align: left;
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
}

.quick-action-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 7px 20px #1c2b480c;
}

.quick-action-icon {
  display: grid;
  place-items: center;
  flex: 0 0 39px;
  width: 39px;
  height: 39px;
  border-radius: 10px;
  font-size: 18px;
}

.quick-blue { background: #eaf0ff; color: #3c68e7; }
.quick-purple { background: #f1eaff; color: #8150d9; }

.quick-action-text {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
}

.quick-action-text strong {
  color: #30394a;
  font-size: 12px;
}

.quick-action-text small {
  color: #7e8795;
  font-size: 10px;
  line-height: 1.4;
}

.action-arrow {
  margin-left: auto;
  color: #929baa;
  font-size: 13px;
}

.action-message {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 13px 16px;
  border: 1px solid #cfe0ff;
  border-radius: 9px;
  background: #eef4ff;
  color: #2f5fbf;
  font-size: 12px;
}

.action-message button {
  border: 0;
  background: transparent;
  color: #2f5fbf;
  cursor: pointer;
}

/* Modals: Total Sales and Current Cash */

.cash-modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 2000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 18px;
  background: rgba(20, 29, 45, 0.55);
}

.cash-modal {
  width: 100%;
  max-width: 780px;
  max-height: 90vh;
  overflow-y: auto;
  border-radius: 13px;
  background: #fff;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
}

.sales-modal {
  max-width: 620px;
}

.cash-modal-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 15px;
  padding: 22px 23px;
  border-bottom: 1px solid #e9edf2;
}

.cash-modal-header h3 {
  margin: 0 0 6px;
  color: #202938;
  font-size: 19px;
}

.cash-modal-header p {
  margin: 0;
  color: #7a8391;
  font-size: 12px;
}

.cash-modal-close {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  flex: 0 0 34px;
  border: 0;
  border-radius: 8px;
  background: #f1f3f6;
  color: #606a79;
  cursor: pointer;
}

.cash-modal-total {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
  margin: 20px 23px;
  padding: 17px 19px;
  border: 1px solid #d8eee5;
  border-radius: 10px;
  background: #f0faf5;
}

.cash-modal-total span {
  color: #477363;
  font-size: 13px;
  font-weight: 600;
}

.cash-modal-total strong {
  color: #138b78;
  font-size: 23px;
  overflow-wrap: anywhere;
}

.cash-table-wrapper {
  padding: 0 23px;
  overflow-x: auto;
}

.cash-table {
  width: 100%;
  border-collapse: collapse;
  white-space: nowrap;
}

.cash-table th,
.cash-table td {
  padding: 13px 12px;
  border-bottom: 1px solid #edf0f4;
  text-align: right;
  font-size: 12px;
}

.cash-table thead th {
  background: #f7f8fa;
  color: #687383;
  font-size: 11px;
  font-weight: 700;
}

.cash-table th:first-child,
.cash-table td:first-child {
  text-align: left;
}

.cash-table tbody td {
  color: #4e5969;
}

.cash-method-name {
  display: flex;
  align-items: center;
  gap: 9px;
  font-weight: 600;
  color: #30394a;
}

.method-dot {
  width: 9px;
  height: 9px;
  flex: 0 0 9px;
  border-radius: 50%;
}

.dot-cash { background: #138b78; }
.dot-card { background: #3466e7; }
.dot-bkash { background: #d84f87; }
.dot-nagad { background: #e28b2e; }
.dot-others { background: #929baa; }

.cash-in { color: #138b78 !important; }
.cash-out { color: #d45a50 !important; }
.cash-positive { color: #138b78 !important; font-weight: 700; }
.cash-negative { color: #d45a50 !important; font-weight: 700; }

.cash-table tfoot th {
  padding-top: 15px;
  padding-bottom: 15px;
  border-top: 2px solid #dfe4eb;
  border-bottom: 0;
  color: #30394a;
  font-size: 12px;
  font-weight: 700;
}

.cash-modal-note {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin: 17px 23px 0;
  color: #7a8391;
  font-size: 11px;
  line-height: 1.5;
}

.cash-modal-note i {
  color: #3466e7;
  font-size: 14px;
}

.cash-modal-footer {
  display: flex;
  justify-content: flex-end;
  padding: 18px 23px 22px;
}

.cash-modal-footer button {
  padding: 10px 22px;
  border: 0;
  border-radius: 7px;
  background: #3568e8;
  color: #fff;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}

/* Responsive */

@media (max-width: 1200px) {
  .shop-dashboard { padding: 20px; }

  .summary-grid,
  .secondary-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .quick-actions {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 950px) {
  .dashboard-layout { display: block; }

  .shop-dashboard {
    width: 100%;
    min-width: 0;
  }

  .main-grid { grid-template-columns: 1fr; }

  .dashboard-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .dashboard-date-filter {
    max-width: 100%;
  }
}

@media (max-width: 850px) {
  .shop-dashboard { padding: 16px; }
}

@media (max-width: 560px) {
  .shop-dashboard { padding: 12px; }

  .dashboard-header h2 { font-size: 22px; }

  .dashboard-date-filter {
    width: 100%;
    box-sizing: border-box;
  }

  .date-input-group {
    flex: 1;
    min-width: 0;
  }

  .date-input-group input {
    width: 100%;
    box-sizing: border-box;
  }

  .date-apply-btn,
  .date-reset-btn {
    flex: 1;
  }

  .summary-grid,
  .secondary-grid {
    grid-template-columns: 1fr;
    gap: 12px;
  }

  .summary-card {
    min-height: 78px;
    padding: 14px;
  }

  .summary-bottom > strong { font-size: 15px; }

  .secondary-card { padding: 13px 11px 11px; }

  .secondary-top {
    flex-direction: column-reverse;
    align-items: flex-start;
    min-height: 105px;
  }

  .secondary-top h3 { font-size: 17px; }
  .secondary-top p { font-size: 11px; }

  .secondary-icon {
    flex-basis: 34px;
    width: 34px;
    height: 34px;
    font-size: 16px;
  }

  .secondary-footer {
    flex-wrap: wrap;
    font-size: 10px;
    gap: 5px;
  }

  .panel-header {
    align-items: stretch;
    flex-direction: column;
    padding: 13px;
  }

  .panel-title h3 { font-size: 14px; }

  .period-buttons { width: 100%; }

  .period-buttons button {
    flex: 1;
    padding: 8px 5px;
  }

  .chart-content { padding: 14px 10px; }
  .chart-plot { gap: 4px; }

  .y-axis {
    flex-basis: 30px;
    font-size: 9px;
  }

  .month-label { font-size: 8px; }
  .bar-pair { gap: 2px; }

  .chart-legends { flex-wrap: wrap; }

  .customer-overview {
    flex-wrap: wrap;
    justify-content: center;
  }

  .customer-numbers { gap: 10px; }
  .customer-numbers strong { font-size: 17px; }

  .quick-actions {
    grid-template-columns: 1fr;
    gap: 10px;
  }

  .quick-action-card { padding: 14px 12px; }

  .cash-modal-overlay {
    align-items: flex-end;
    padding: 0;
  }

  .cash-modal {
    max-height: 88vh;
    border-radius: 14px 14px 0 0;
  }

  .cash-modal-header {
    padding: 18px 15px;
  }

  .cash-modal-header h3 { font-size: 16px; }

  .cash-modal-total {
    margin: 15px;
    padding: 14px;
  }

  .cash-modal-total strong { font-size: 18px; }

  .cash-table-wrapper { padding: 0 10px; }

  .cash-table th,
  .cash-table td {
    padding: 11px 8px;
    font-size: 10px;
  }

  .cash-modal-note {
    margin: 14px 15px 0;
  }

  .cash-modal-footer {
    padding: 15px;
  }
}
</style>
