
<template>
  <div class="app-layout">
    <SidebarMenuView />

    <div class="stock-report">
      <!-- Header -->
      <div class="page-header">
        <div>
          <h4 class="page-title">
            <i class="bi bi-box-seam me-2"></i>Stock Report
          </h4>
          <p class="page-subtitle">
            Monitor inventory levels, stock value and low-stock products.
          </p>
        </div>

        <button class="btn btn-export" @click="exportCSV" :disabled="loading || !filteredProducts.length">
          <i class="bi bi-download me-2"></i>Export CSV
        </button>
      </div>

      <!-- Filters -->
      <div class="report-card filter-card">
        <div class="row g-3 align-items-end">
          <div class="col-12 col-md-4">
            <label class="form-label">Search Product</label>
            <div class="search-box">
              <i class="bi bi-search"></i>
              <input
                v-model="search"
                type="text"
                class="form-control"
                placeholder="Product name, SKU or barcode..."
              />
            </div>
          </div>

          <div class="col-12 col-sm-6 col-md-3">
            <label class="form-label">Category</label>
            <select v-model="categoryFilter" class="form-select">
              <option value="all">All Categories</option>
              <option v-for="category in categories" :key="category" :value="category">
                {{ category }}
              </option>
            </select>
          </div>

          <div class="col-12 col-sm-6 col-md-3">
            <label class="form-label">Stock Status</label>
            <select v-model="stockFilter" class="form-select">
              <option value="all">All Stock</option>
              <option value="in">In Stock</option>
              <option value="low">Low Stock</option>
              <option value="out">Out of Stock</option>
            </select>
          </div>

          <div class="col-12 col-md-2">
            <button class="btn btn-reset w-100" @click="resetFilters">
              <i class="bi bi-arrow-counterclockwise me-1"></i>Reset
            </button>
          </div>
        </div>
      </div>

      <!-- Loading -->
      <div v-if="loading" class="report-card loading-state">
        <div class="spinner-border text-primary" role="status"></div>
        <p>Loading stock report...</p>
      </div>

      <!-- Error -->
      <div v-else-if="error" class="report-card error-state">
        <i class="bi bi-exclamation-triangle"></i>
        <h6>Unable to load stock report</h6>
        <p>{{ error }}</p>
        <button class="btn btn-export" @click="loadStockReport">
          <i class="bi bi-arrow-clockwise me-1"></i>Try Again
        </button>
      </div>

      <template v-else>
        <!-- Summary Cards -->
        <div class="row g-3 summary-row">
          <div class="col-12 col-sm-6 col-xl-3">
            <div class="summary-card">
              <div class="summary-top">
                <div>
                  <p class="summary-label">Total Products</p>
                  <h3>{{ formatNumber(totalProducts) }}</h3>
                </div>
                <div class="summary-icon icon-blue">
                  <i class="bi bi-box-seam"></i>
                </div>
              </div>
              <div class="summary-footer">
                <span>Unique product items</span>
                <span class="summary-badge blue-badge">Products</span>
              </div>
            </div>
          </div>

          <div class="col-12 col-sm-6 col-xl-3">
            <div class="summary-card">
              <div class="summary-top">
                <div>
                  <p class="summary-label">Total Stock Units</p>
                  <h3>{{ formatNumber(totalUnits) }}</h3>
                </div>
                <div class="summary-icon icon-green">
                  <i class="bi bi-stack"></i>
                </div>
              </div>
              <div class="summary-footer">
                <span>Available quantity</span>
                <span class="summary-badge green-badge">Quantity</span>
              </div>
            </div>
          </div>

          <div class="col-12 col-sm-6 col-xl-3">
            <div class="summary-card">
              <div class="summary-top">
                <div>
                  <p class="summary-label">Stock Cost Value</p>
                  <h3>{{ money(totalCostValue) }}</h3>
                </div>
                <div class="summary-icon icon-purple">
                  <i class="bi bi-currency-exchange"></i>
                </div>
              </div>
              <div class="summary-footer">
                <span>Quantity × cost price</span>
                <span class="summary-badge purple-badge">Cost</span>
              </div>
            </div>
          </div>

          <div class="col-12 col-sm-6 col-xl-3">
            <div class="summary-card">
              <div class="summary-top">
                <div>
                  <p class="summary-label">Potential Sale Value</p>
                  <h3>{{ money(totalSaleValue) }}</h3>
                </div>
                <div class="summary-icon icon-orange">
                  <i class="bi bi-graph-up-arrow"></i>
                </div>
              </div>
              <div class="summary-footer">
                <span>Quantity × selling price</span>
                <span class="summary-badge orange-badge">Retail</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Stock Alerts -->
        <div class="row g-3 alert-row">
          <div class="col-12 col-lg-6">
            <div class="stock-alert low-alert">
              <div class="alert-icon">
                <i class="bi bi-exclamation-triangle"></i>
              </div>
              <div class="alert-content">
                <h6>Low Stock Alert</h6>
                <p>{{ lowStockProducts.length }} items have reached their minimum stock level.</p>
              </div>
              <button class="alert-action" @click="stockFilter = 'low'">
                View Items <i class="bi bi-arrow-right ms-1"></i>
              </button>
            </div>
          </div>

          <div class="col-12 col-lg-6">
            <div class="stock-alert out-alert">
              <div class="alert-icon">
                <i class="bi bi-x-circle"></i>
              </div>
              <div class="alert-content">
                <h6>Out of Stock</h6>
                <p>{{ outOfStockProducts.length }} items currently have zero quantity.</p>
              </div>
              <button class="alert-action" @click="stockFilter = 'out'">
                View Items <i class="bi bi-arrow-right ms-1"></i>
              </button>
            </div>
          </div>
        </div>

        <!-- Stock Distribution -->
        <div class="row g-3 chart-row">
          <div class="col-12 col-lg-7">
            <div class="report-card chart-card">
              <div class="card-heading">
                <div>
                  <h5>Stock by Category</h5>
                  <p>Available inventory units across categories</p>
                </div>
                <i class="bi bi-bar-chart-line chart-heading-icon"></i>
              </div>

              <div v-if="categoryStock.length" class="category-chart">
                <div
                  v-for="item in categoryStock"
                  :key="item.name"
                  class="category-bar-row"
                >
                  <div class="category-bar-label">
                    <span>{{ item.name }}</span>
                    <strong>{{ formatNumber(item.quantity) }}</strong>
                  </div>
                  <div class="progress stock-progress">
                    <div
                      class="progress-bar"
                      :style="{ width: `${item.percentage}%` }"
                    ></div>
                  </div>
                </div>
              </div>

              <div v-else class="chart-empty">No stock data available.</div>

              <p class="chart-note">
                <i class="bi bi-info-circle me-1"></i>
                Based on the currently filtered inventory.
              </p>
            </div>
          </div>

          <div class="col-12 col-lg-5">
            <div class="report-card status-card">
              <div class="card-heading">
                <div>
                  <h5>Inventory Status</h5>
                  <p>Product availability overview</p>
                </div>
                <i class="bi bi-pie-chart chart-heading-icon"></i>
              </div>

              <div class="status-chart-area">
                <svg viewBox="0 0 220 220" class="donut-chart">
                  <circle
                    cx="110" cy="110" r="76"
                    fill="none" stroke="#edf0f5" stroke-width="23"
                  />
                  <circle
                    cx="110" cy="110" r="76"
                    fill="none" stroke="#22b573" stroke-width="23"
                    :stroke-dasharray="`${statusDash.in} ${circumference}`"
                    transform="rotate(-90 110 110)"
                  />
                  <circle
                    cx="110" cy="110" r="76"
                    fill="none" stroke="#f5a623" stroke-width="23"
                    :stroke-dasharray="`${statusDash.low} ${circumference}`"
                    :stroke-dashoffset="-statusDash.in"
                    transform="rotate(-90 110 110)"
                  />
                  <circle
                    cx="110" cy="110" r="76"
                    fill="none" stroke="#ef6262" stroke-width="23"
                    :stroke-dasharray="`${statusDash.out} ${circumference}`"
                    :stroke-dashoffset="-(statusDash.in + statusDash.low)"
                    transform="rotate(-90 110 110)"
                  />
                  <text x="110" y="105" text-anchor="middle" class="donut-title">
                    {{ filteredProducts.length }}
                  </text>
                  <text x="110" y="126" text-anchor="middle" class="donut-subtitle">
                    Items
                  </text>
                </svg>
              </div>

              <div class="status-legend">
                <div>
                  <span><i class="legend-dot green-dot"></i>In Stock</span>
                  <strong>{{ inStockProducts.length }}</strong>
                </div>
                <div>
                  <span><i class="legend-dot orange-dot"></i>Low Stock</span>
                  <strong>{{ lowStockProducts.length }}</strong>
                </div>
                <div>
                  <span><i class="legend-dot red-dot"></i>Out of Stock</span>
                  <strong>{{ outOfStockProducts.length }}</strong>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Stock Table -->
        <div class="report-card table-card">
          <div class="table-header">
            <div>
              <h5>Inventory Details</h5>
              <p>Review current quantities, prices and stock values.</p>
            </div>
            <span class="record-count">{{ filteredProducts.length }} Items</span>
          </div>

          <div class="table-responsive">
            <table class="table stock-table align-middle">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>SKU / Barcode</th>
                  <th>Category</th>
                  <th class="text-end">Cost Price</th>
                  <th class="text-end">Sale Price</th>
                  <th class="text-end">Stock Qty</th>
                  <th class="text-end">Stock Value</th>
                  <th>Status</th>
                  <th class="text-center">Action</th>
                </tr>
              </thead>

              <tbody>
                <tr v-for="product in filteredProducts" :key="product.id">
                  <td>
                    <div class="product-cell">
                      <div class="product-avatar">
                        <i :class="product.icon"></i>
                      </div>
                      <div>
                        <div class="product-name">{{ product.name }}</div>
                        <div class="product-unit">
                          Unit: {{ product.unit || 'N/A' }}
                        </div>
                      </div>
                    </div>
                  </td>

                  <td>
                    <div class="sku-code">{{ product.sku || 'N/A' }}</div>
                    <div class="barcode-text">{{ product.barcode || 'N/A' }}</div>
                  </td>

                  <td>
                    <span class="category-tag">{{ product.category || 'Uncategorized' }}</span>
                  </td>

                  <td class="text-end">{{ money(product.costPrice) }}</td>
                  <td class="text-end sale-price">{{ money(product.salePrice) }}</td>

                  <td class="text-end">
                    <strong :class="{ 'text-danger': product.quantity <= 0 }">
                      {{ formatNumber(product.quantity) }}
                    </strong>
                    <div class="min-stock">Min: {{ formatNumber(product.minStock) }}</div>
                  </td>

                  <td class="text-end stock-value">
                    {{ money(product.quantity * product.costPrice) }}
                  </td>

                  <td>
                    <span class="status-badge" :class="stockStatusClass(product)">
                      {{ stockStatus(product) }}
                    </span>
                  </td>

                  <td class="text-center">
                    <button
                      class="action-btn"
                      title="View stock details"
                      @click="selectedProduct = product"
                    >
                      <i class="bi bi-eye"></i>
                    </button>
                  </td>
                </tr>

                <tr v-if="filteredProducts.length === 0">
                  <td colspan="9" class="empty-state">
                    <i class="bi bi-inbox"></i>
                    <h6>No products found</h6>
                    <p>Try changing the search or stock filters.</p>
                  </td>
                </tr>
              </tbody>

              <tfoot v-if="filteredProducts.length">
                <tr>
                  <td colspan="5" class="text-end">Total Inventory</td>
                  <td class="text-end">{{ formatNumber(totalUnits) }}</td>
                  <td class="text-end">{{ money(totalCostValue) }}</td>
                  <td colspan="2"></td>
                </tr>
              </tfoot>
            </table>
          </div>

          <div class="table-footer">
            <span>Showing {{ filteredProducts.length }} items</span>
            <span>Stock values use cost price.</span>
          </div>
        </div>
      </template>

      <!-- Product Detail Modal -->
      <div
        v-if="selectedProduct"
        class="modal-backdrop-custom"
        @click.self="selectedProduct = null"
      >
        <div class="product-modal">
          <div class="modal-heading">
            <div>
              <h5>Stock Details</h5>
              <p>{{ selectedProduct.sku || 'No SKU' }}</p>
            </div>
            <button class="modal-close" @click="selectedProduct = null">
              <i class="bi bi-x-lg"></i>
            </button>
          </div>

          <div class="modal-body-content">
            <div class="modal-product-heading">
              <div class="product-avatar large-avatar">
                <i :class="selectedProduct.icon"></i>
              </div>
              <div>
                <h6>{{ selectedProduct.name }}</h6>
                <span>{{ selectedProduct.category || 'Uncategorized' }}</span>
              </div>
              <span class="status-badge" :class="stockStatusClass(selectedProduct)">
                {{ stockStatus(selectedProduct) }}
              </span>
            </div>

            <div class="detail-grid">
              <div>
                <span>SKU</span>
                <strong>{{ selectedProduct.sku || 'N/A' }}</strong>
              </div>
              <div>
                <span>Barcode</span>
                <strong>{{ selectedProduct.barcode || 'N/A' }}</strong>
              </div>
              <div>
                <span>Available Quantity</span>
                <strong>{{ formatNumber(selectedProduct.quantity) }} {{ selectedProduct.unit }}</strong>
              </div>
              <div>
                <span>Minimum Stock</span>
                <strong>{{ formatNumber(selectedProduct.minStock) }} {{ selectedProduct.unit }}</strong>
              </div>
              <div>
                <span>Cost Price</span>
                <strong>{{ money(selectedProduct.costPrice) }}</strong>
              </div>
              <div>
                <span>Selling Price</span>
                <strong>{{ money(selectedProduct.salePrice) }}</strong>
              </div>
              <div v-if="selectedProduct.variantLabel">
                <span>Variant</span>
                <strong>{{ selectedProduct.variantLabel }}</strong>
              </div>
            </div>

            <div class="modal-value-row">
              <span>Current Stock Cost Value</span>
              <strong>{{ money(selectedProduct.quantity * selectedProduct.costPrice) }}</strong>
            </div>
            <div class="modal-value-row">
              <span>Potential Sales Value</span>
              <strong class="text-success">
                {{ money(selectedProduct.quantity * selectedProduct.salePrice) }}
              </strong>
            </div>
          </div>

          <div class="modal-footer-custom">
            <button class="btn btn-light" @click="selectedProduct = null">Close</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import api from '@/services/api'
import SidebarMenuView from './SidebarMenuView.vue'

const search = ref('')
const categoryFilter = ref('all')
const stockFilter = ref('all')
const selectedProduct = ref(null)

const products = ref([])
const summaryData = ref(null)

const loading = ref(false)
const error = ref('')

const circumference = 2 * Math.PI * 76

// Product type অনুযায়ী icon
function getProductIcon(type) {
  const icons = {
    cosmetics: 'bi bi-droplet-half',
    clothing: 'bi bi-bag',
    fabric: 'bi bi-grid',
  }

  return icons[type] || 'bi bi-box-seam'
}

// Backend stock status normalize
function normalizeStatus(status, quantity, minStock) {
  if (quantity <= 0) return 'out'
  if (status === 'low_stock' || quantity <= minStock) return 'low'
  return 'in'
}

// API Product এবং Variant-কে table row-তে convert
function mapProduct(product) {
  const hasVariants = Array.isArray(product.variants) && product.variants.length > 0

  if (hasVariants) {
    return product.variants.map((variant) => {
      const quantity = Number(variant.stock ?? 0)
      const minStock = Number(variant.reorder_level ?? 0)

      const size = variant.size || ''
      const color = variant.color || ''

      const variantLabel = [size, color].filter(Boolean).join(' / ')

      return {
        id: `variant-${variant.id}`,
        parentId: product.id,

        name: variantLabel
          ? `${product.name} (${variantLabel})`
          : product.name,

        sku: variant.sku || product.sku || '',
        barcode: variant.barcode || product.barcode || '',

        category: product.category || 'Uncategorized',
        categoryId: product.category_id,

        unit: product.unit || 'Pcs',

        costPrice: Number(
          variant.purchase_price ?? product.purchase_price ?? 0,
        ),

        salePrice: Number(
          variant.sale_price ?? product.sale_price ?? 0,
        ),

        quantity,
        minStock,

        status: normalizeStatus(
          variant.stock_status,
          quantity,
          minStock,
        ),

        variantLabel,
        icon: getProductIcon(product.product_type),
      }
    })
  }

  const quantity = Number(product.stock ?? 0)
  const minStock = Number(product.reorder_level ?? 0)

  return [{
    id: `product-${product.id}`,
    parentId: product.id,

    name: product.name || 'Unnamed Product',
    sku: product.sku || '',
    barcode: product.barcode || '',

    category: product.category || 'Uncategorized',
    categoryId: product.category_id,

    unit: product.unit || 'Pcs',

    costPrice: Number(product.purchase_price ?? 0),
    salePrice: Number(product.sale_price ?? 0),

    quantity,
    minStock,

    status: normalizeStatus(
      product.stock_status,
      quantity,
      minStock,
    ),

    variantLabel: '',
    icon: getProductIcon(product.product_type),
  }]
}

// Stock API থেকে সব page load
async function fetchAllStockPages() {
  const firstResponse = await api.get('/stock', {
    params: {
      per_page: 100,
      page: 1,
    },
  })

  const firstPayload = firstResponse.data
  const allProducts = [...(firstPayload.data || [])]

  const lastPage = Number(firstPayload.meta?.last_page || 1)

  for (let page = 2; page <= lastPage; page++) {
    const response = await api.get('/stock', {
      params: {
        per_page: 100,
        page,
      },
    })

    allProducts.push(...(response.data.data || []))
  }

  return allProducts
}

// Load Stock Report
async function loadStockReport() {
  loading.value = true
  error.value = ''

  try {
    const [stockProducts, summaryResponse] = await Promise.all([
      fetchAllStockPages(),
      api.get('/stock/summary'),
    ])

    products.value = stockProducts.flatMap(mapProduct)
    summaryData.value = summaryResponse.data?.summary || null
  } catch (err) {
    console.error('Stock report loading error:', err)

    error.value =
      err.response?.data?.message ||
      err.message ||
      'Something went wrong while loading stock data.'
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadStockReport()
})

// Categories
const categories = computed(() => {
  return [...new Set(
    products.value
      .map((product) => product.category)
      .filter(Boolean),
  )].sort()
})

// Status labels
function stockStatus(product) {
  if (product.quantity <= 0) return 'Out of Stock'
  if (product.quantity <= product.minStock) return 'Low Stock'
  return 'In Stock'
}

function stockStatusClass(product) {
  if (product.quantity <= 0) return 'status-out'
  if (product.quantity <= product.minStock) return 'status-low'
  return 'status-in'
}

// Filtered products
const filteredProducts = computed(() => {
  const query = search.value.trim().toLowerCase()

  return products.value.filter((product) => {
    const matchesSearch =
      !query ||
      product.name.toLowerCase().includes(query) ||
      product.sku.toLowerCase().includes(query) ||
      product.barcode.toLowerCase().includes(query)

    const matchesCategory =
      categoryFilter.value === 'all' ||
      product.category === categoryFilter.value

    const matchesStock =
      stockFilter.value === 'all' ||
      (stockFilter.value === 'in' && product.status === 'in') ||
      (stockFilter.value === 'low' && product.status === 'low') ||
      (stockFilter.value === 'out' && product.status === 'out')

    return matchesSearch && matchesCategory && matchesStock
  })
})

// Unique parent product count
const totalProducts = computed(() => {
  const uniqueIds = new Set(
    filteredProducts.value.map((product) => product.parentId),
  )

  return uniqueIds.size
})

// Summary calculations
const totalUnits = computed(() => {
  return filteredProducts.value.reduce(
    (sum, product) => sum + product.quantity,
    0,
  )
})

const totalCostValue = computed(() => {
  return filteredProducts.value.reduce(
    (sum, product) => sum + product.quantity * product.costPrice,
    0,
  )
})

const totalSaleValue = computed(() => {
  return filteredProducts.value.reduce(
    (sum, product) => sum + product.quantity * product.salePrice,
    0,
  )
})

// Stock status groups
const inStockProducts = computed(() =>
  filteredProducts.value.filter((product) => product.status === 'in'),
)

const lowStockProducts = computed(() =>
  filteredProducts.value.filter((product) => product.status === 'low'),
)

const outOfStockProducts = computed(() =>
  filteredProducts.value.filter((product) => product.status === 'out'),
)

// Category chart
const categoryStock = computed(() => {
  const totals = new Map()

  filteredProducts.value.forEach((product) => {
    const category = product.category || 'Uncategorized'

    totals.set(
      category,
      (totals.get(category) || 0) + product.quantity,
    )
  })

  const items = [...totals.entries()].map(([name, quantity]) => ({
    name,
    quantity,
  }))

  const max = Math.max(1, ...items.map((item) => item.quantity))

  return items.map((item) => ({
    ...item,
    percentage: (item.quantity / max) * 100,
  }))
})

// Donut chart
const statusDash = computed(() => {
  const total = filteredProducts.value.length

  if (!total) {
    return { in: 0, low: 0, out: 0 }
  }

  return {
    in: (inStockProducts.value.length / total) * circumference,
    low: (lowStockProducts.value.length / total) * circumference,
    out: (outOfStockProducts.value.length / total) * circumference,
  }
})

// Formatting
function money(value) {
  return new Intl.NumberFormat('en-BD', {
    style: 'currency',
    currency: 'BDT',
    maximumFractionDigits: 2,
  }).format(Number(value) || 0)
}

function formatNumber(value) {
  return new Intl.NumberFormat('en-BD', {
    maximumFractionDigits: 3,
  }).format(Number(value) || 0)
}

// Reset filters
function resetFilters() {
  search.value = ''
  categoryFilter.value = 'all'
  stockFilter.value = 'all'
  selectedProduct.value = null
}

// CSV
function csvEscape(value) {
  return `"${String(value ?? '').replace(/"/g, '""')}"`
}

function exportCSV() {
  const headers = [
    'Product',
    'SKU',
    'Barcode',
    'Category',
    'Unit',
    'Cost Price',
    'Sale Price',
    'Stock Quantity',
    'Minimum Stock',
    'Stock Cost Value',
    'Potential Sale Value',
    'Status',
  ]

  const rows = filteredProducts.value.map((product) => [
    product.name,
    product.sku,
    product.barcode,
    product.category,
    product.unit,
    product.costPrice,
    product.salePrice,
    product.quantity,
    product.minStock,
    product.quantity * product.costPrice,
    product.quantity * product.salePrice,
    stockStatus(product),
  ])

  const csv = [headers, ...rows]
    .map((row) => row.map(csvEscape).join(','))
    .join('\n')

  const blob = new Blob(['\uFEFF' + csv], {
    type: 'text/csv;charset=utf-8;',
  })

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = 'stock-report.csv'

  document.body.appendChild(link)
  link.click()
  link.remove()

  URL.revokeObjectURL(url)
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

.stock-report {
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
  color: #596579;
  background: #fff;
  font-size: 12px;
}

.btn-reset:hover {
  background: #f6f8fc;
}

.loading-state,
.error-state {
  padding: 45px 20px;
  margin-bottom: 20px;
  text-align: center;
}

.loading-state p {
  margin: 13px 0 0;
  color: #8791a2;
  font-size: 13px;
}

.error-state > i {
  display: block;
  margin-bottom: 12px;
  color: #d64545;
  font-size: 32px;
}

.error-state h6 {
  color: #344054;
  font-weight: 700;
}

.error-state p {
  margin: 8px 0 17px;
  color: #8791a2;
  font-size: 12px;
}

.summary-row,
.alert-row,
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

.stock-alert {
  display: flex;
  align-items: center;
  gap: 13px;
  min-height: 95px;
  padding: 17px;
  border: 1px solid;
  border-radius: 12px;
}

.low-alert {
  border-color: #f4e3bd;
  background: #fffbf2;
}

.out-alert {
  border-color: #f4d5d5;
  background: #fff7f7;
}

.alert-icon {
  display: flex;
  flex: 0 0 42px;
  align-items: center;
  justify-content: center;
  width: 42px;
  height: 42px;
  border-radius: 10px;
  font-size: 19px;
}

.low-alert .alert-icon {
  background: #fff0cd;
  color: #c78a1a;
}

.out-alert .alert-icon {
  background: #ffe3e3;
  color: #d94d4d;
}

.alert-content {
  flex: 1;
  min-width: 0;
}

.alert-content h6 {
  margin: 0 0 5px;
  color: #344054;
  font-size: 13px;
  font-weight: 750;
}

.alert-content p {
  margin: 0;
  color: #8791a2;
  font-size: 11px;
  line-height: 1.6;
}

.alert-action {
  border: 0;
  background: transparent;
  color: #426fe8;
  font-size: 11px;
  font-weight: 700;
  white-space: nowrap;
}

.out-alert .alert-action {
  color: #d64545;
}

.chart-card,
.status-card {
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

.category-chart {
  display: flex;
  flex-direction: column;
  gap: 21px;
  margin-top: 28px;
}

.category-bar-label {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 8px;
  color: #657186;
  font-size: 12px;
}

.category-bar-label strong {
  color: #344054;
  font-size: 12px;
}

.stock-progress {
  height: 9px;
  overflow: hidden;
  border-radius: 10px;
  background: #eef1f6;
}

.stock-progress .progress-bar {
  border-radius: 10px;
  background: #4f7df3;
  transition: width 0.3s ease;
}

.chart-note {
  margin: 24px 0 0;
  color: #8a94a6;
  font-size: 11px;
}

.chart-empty {
  padding: 40px 0;
  text-align: center;
  color: #98a2b3;
  font-size: 12px;
}

.status-chart-area {
  display: flex;
  justify-content: center;
  padding: 6px 0 2px;
}

.donut-chart {
  width: 190px;
  max-width: 100%;
}

.donut-title {
  fill: #263247;
  font-size: 27px;
  font-weight: 750;
}

.donut-subtitle {
  fill: #8993a4;
  font-size: 12px;
}

.status-legend > div {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  padding: 11px 0;
  border-bottom: 1px solid #f0f2f6;
  font-size: 12px;
}

.status-legend > div:last-child {
  border-bottom: 0;
}

.status-legend span {
  color: #727e91;
}

.status-legend strong {
  color: #344054;
}

.legend-dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  margin-right: 7px;
  border-radius: 50%;
  vertical-align: middle;
}

.green-dot {
  background: #22b573;
}

.orange-dot {
  background: #f5a623;
}

.red-dot {
  background: #ef6262;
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

.stock-table {
  margin-bottom: 0;
  white-space: nowrap;
}

.stock-table thead th {
  padding: 13px 15px;
  border-top: 1px solid #edf0f5;
  border-bottom: 1px solid #edf0f5;
  background: #f8f9fc;
  color: #7c8799;
  font-size: 11px;
  font-weight: 700;
}

.stock-table tbody td {
  padding: 14px 15px;
  border-bottom: 1px solid #f0f2f6;
  color: #475467;
  font-size: 12px;
}

.stock-table tbody tr:hover {
  background: #fbfcff;
}

.product-cell {
  display: flex;
  align-items: center;
  gap: 10px;
}

.product-avatar {
  display: flex;
  flex: 0 0 37px;
  align-items: center;
  justify-content: center;
  width: 37px;
  height: 37px;
  border-radius: 9px;
  background: #edf3ff;
  color: #426fe8;
  font-size: 17px;
}

.product-name {
  color: #344054;
  font-size: 12px;
  font-weight: 650;
}

.product-unit {
  margin-top: 4px;
  color: #98a2b3;
  font-size: 10px;
}

.sku-code {
  color: #426fe8;
  font-size: 11px;
  font-weight: 700;
}

.barcode-text {
  margin-top: 4px;
  color: #98a2b3;
  font-size: 10px;
}

.category-tag {
  display: inline-block;
  padding: 5px 8px;
  border-radius: 5px;
  background: #f2f4f8;
  color: #596579;
  font-size: 10px;
}

.sale-price {
  color: #15965b !important;
  font-weight: 650;
}

.stock-value {
  color: #263247 !important;
  font-weight: 700;
}

.min-stock {
  margin-top: 4px;
  color: #98a2b3;
  font-size: 10px;
}

.status-badge {
  display: inline-block;
  padding: 5px 8px;
  border-radius: 5px;
  font-size: 10px;
  font-weight: 700;
}

.status-in {
  background: #e9f9f1;
  color: #15965b;
}

.status-low {
  background: #fff4e4;
  color: #bd790e;
}

.status-out {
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
  border-color: #d7e2ff;
  background: #edf3ff;
  color: #426fe8;
}

.stock-table tfoot td {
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
  gap: 12px;
  padding: 14px 21px;
  color: #8993a4;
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

.product-modal {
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

.modal-product-heading {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 24px;
}

.large-avatar {
  width: 48px;
  height: 48px;
  flex-basis: 48px;
  font-size: 21px;
}

.modal-product-heading > div:nth-child(2) {
  flex: 1;
  min-width: 0;
}

.modal-product-heading h6 {
  margin: 0 0 5px;
  color: #344054;
  font-size: 14px;
  font-weight: 750;
}

.modal-product-heading > div > span {
  color: #8a94a6;
  font-size: 11px;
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

.detail-grid > div > span {
  color: #8a94a6;
  font-size: 11px;
}

.detail-grid strong {
  color: #344054;
  font-size: 12px;
  overflow-wrap: anywhere;
}

.modal-value-row {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin-top: 20px;
  padding-top: 13px;
  border-top: 1px solid #edf0f5;
  color: #727e91;
  font-size: 12px;
}

.modal-value-row strong {
  color: #344054;
  text-align: right;
}

.modal-footer-custom {
  display: flex;
  justify-content: flex-end;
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
  .status-card {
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

  .stock-alert {
    flex-wrap: wrap;
  }

  .alert-action {
    margin-left: 54px;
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
  }
}
</style>
