<template>
  <div class="stock-layout">
    <SidebarMenuView />

    <main class="stock-main">
      <div class="container-fluid py-4 px-3 px-lg-4">

        <!-- Page Header -->
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
          <div>
            <h4 class="fw-bold mb-1">Stock Management</h4>
            <p class="text-muted mb-0">Monitor product stock and inventory levels.</p>
          </div>

          <button class="btn btn-outline-primary" @click="loadStock">
            <i class="bi bi-arrow-clockwise me-2"></i>
            Refresh Stock
          </button>
        </div>

        <div v-if="errorMessage" class="alert alert-danger">
          {{ errorMessage }}
        </div>

        <!-- Summary Cards -->
        <div class="row g-3 mb-4">

          <!-- Total Products -->
          <div class="col-12 col-sm-6 col-xl-3">
            <div class="stock-summary-card">
              <div class="d-flex justify-content-between">
                <div>
                  <p>Total Products</p>
                  <h3>{{ summary.total_products }}</h3>
                </div>
                <div class="summary-icon blue">
                  <i class="bi bi-box-seam"></i>
                </div>
              </div>
              <small>Active products</small>
            </div>
          </div>

          <!-- Total Stock Items -->
          <div class="col-12 col-sm-6 col-xl-3">
            <div class="stock-summary-card">
              <div class="d-flex justify-content-between">
                <div>
                  <p>Total Stock Items</p>
                  <h3>{{ summary.total_stock_items }}</h3>
                </div>
                <div class="summary-icon green">
                  <i class="bi bi-boxes"></i>
                </div>
              </div>
              <small>Products / Variants with stock</small>
            </div>
          </div>

          <!-- Low Stock -->
          <div class="col-12 col-sm-6 col-xl-3">
            <div class="stock-summary-card">
              <div class="d-flex justify-content-between">
                <div>
                  <p>Low Stock</p>
                  <h3 class="text-warning">{{ summary.low_stock_count }}</h3>
                </div>
                <div class="summary-icon orange">
                  <i class="bi bi-exclamation-triangle"></i>
                </div>
              </div>
              <small>Needs restocking</small>
            </div>
          </div>

          <!-- Out of Stock -->
          <div class="col-12 col-sm-6 col-xl-3">
            <div class="stock-summary-card">
              <div class="d-flex justify-content-between">
                <div>
                  <p>Out of Stock</p>
                  <h3 class="text-danger">{{ summary.out_of_stock_count }}</h3>
                </div>
                <div class="summary-icon red">
                  <i class="bi bi-x-circle"></i>
                </div>
              </div>
              <small>Currently unavailable</small>
            </div>
          </div>

        </div>

        <!-- Filters -->
        <div class="stock-filter-card mb-4">
          <div class="row g-3 align-items-end">

            <div class="col-12 col-md-4">
              <label class="form-label">Search Product</label>
              <div class="input-group">
                <span class="input-group-text bg-white">
                  <i class="bi bi-search"></i>
                </span>
                <input
                  v-model="filters.search"
                  type="text"
                  class="form-control"
                  placeholder="Product name, SKU, barcode..."
                  @keyup.enter="searchStock"
                />
              </div>
            </div>

            <div class="col-12 col-md-2">
              <label class="form-label">Category</label>
              <select v-model="filters.category_id" class="form-select">
                <option value="">All Categories</option>
                <option
                  v-for="category in categories"
                  :key="category.id"
                  :value="category.id"
                >
                  {{ category.name }}
                </option>
              </select>
            </div>

            <div class="col-12 col-md-2">
              <label class="form-label">Brand</label>
              <select v-model="filters.brand_id" class="form-select">
                <option value="">All Brands</option>
                <option
                  v-for="brand in brands"
                  :key="brand.id"
                  :value="brand.id"
                >
                  {{ brand.name }}
                </option>
              </select>
            </div>

            <div class="col-12 col-md-2">
              <label class="form-label">Stock Status</label>
              <select v-model="filters.stock_status" class="form-select">
                <option value="">All Status</option>
                <option value="in_stock">In Stock</option>
                <option value="low_stock">Low Stock</option>
                <option value="out_of_stock">Out of Stock</option>
              </select>
            </div>

            <div class="col-12 col-md-2 d-flex gap-2">
              <button class="btn btn-primary flex-grow-1" @click="searchStock">
                <i class="bi bi-filter me-1"></i> Filter
              </button>
              <button class="btn btn-light border" @click="resetFilters">
                <i class="bi bi-arrow-counterclockwise"></i>
              </button>
            </div>

          </div>
        </div>

        <!-- Stock Table -->
        <div class="stock-table-card">

          <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 p-3 border-bottom">
            <div>
              <h6 class="fw-bold mb-1">Product Stock List</h6>
              <small class="text-muted">
                Showing {{ stockItems.length }} of {{ pagination.total }} products
              </small>
            </div>

            <button
              class="btn btn-sm btn-outline-warning"
              @click="showLowStock"
            >
              <i class="bi bi-exclamation-circle me-1"></i>
              Low Stock Items
            </button>
          </div>

          <div v-if="loading" class="text-center py-5">
            <div class="spinner-border text-primary"></div>
            <p class="text-muted mt-2 mb-0">Loading stock...</p>
          </div>

          <div v-else-if="stockItems.length === 0" class="text-center py-5">
            <i class="bi bi-box-seam display-5 text-muted"></i>
            <h6 class="mt-3">No Stock Found</h6>
            <p class="text-muted mb-0">No matching products available.</p>
          </div>

          <div v-else class="table-responsive">
            <table class="table stock-table align-middle mb-0">

              <thead>
                <tr>
                  <th>Product</th>
                  <th>SKU / Barcode</th>
                  <th>Category</th>
                  <th>Brand</th>
                  <th>Stock</th>
                  <th>Reorder Level</th>
                  <th>Status</th>
                  <th class="text-center">Details</th>
                </tr>
              </thead>

              <tbody>
                <template v-for="product in stockItems" :key="product.id">

                  <tr>
                    <td>
                      <div class="fw-semibold">{{ product.name }}</div>
                      <small class="text-muted">{{ product.product_type || 'General' }}</small>
                    </td>

                    <td>
                      <div>{{ product.sku || '—' }}</div>
                      <small class="text-muted">{{ product.barcode || '—' }}</small>
                    </td>

                    <td>{{ product.category || '—' }}</td>

                    <td>{{ product.brand || '—' }}</td>

                    <td>
                      <span v-if="!product.has_variants" class="fw-bold">
                        {{ quantity(product.stock) }}
                        <small class="text-muted">{{ product.unit || '' }}</small>
                      </span>

                      <span v-else class="fw-bold">
                        {{ quantity(product.total_variant_stock) }}
                        <small class="text-muted">{{ product.unit || '' }}</small>
                      </span>
                    </td>

                    <td>
                      <span v-if="!product.has_variants">
                        {{ quantity(product.reorder_level) }}
                      </span>
                      <span v-else class="text-muted">Variant-wise</span>
                    </td>

                    <td>
                      <span
                        v-if="!product.has_variants"
                        class="status-badge"
                        :class="statusClass(product.stock_status)"
                      >
                        {{ statusLabel(product.stock_status) }}
                      </span>

                      <span v-else class="status-badge status-variant">
                        Variant Based
                      </span>
                    </td>

                    <td class="text-center">
                      <button
                        v-if="product.has_variants"
                        class="btn btn-sm btn-light border"
                        @click="toggleVariants(product.id)"
                      >
                        <i
                          class="bi"
                          :class="expandedProducts.includes(product.id)
                            ? 'bi-chevron-up'
                            : 'bi-chevron-down'"
                        ></i>
                      </button>
                      <span v-else class="text-muted">—</span>
                    </td>
                  </tr>

                  <!-- Variant Rows -->
                  <tr
                    v-if="product.has_variants && expandedProducts.includes(product.id)"
                    class="variant-row"
                  >
                    <td colspan="8">
                      <div class="variant-container">
                        <div class="fw-semibold mb-2">
                          <i class="bi bi-diagram-3 me-1"></i>
                          Variant Stock
                        </div>

                        <div class="table-responsive">
                          <table class="table table-sm mb-0">
                            <thead>
                              <tr>
                                <th>Size</th>
                                <th>Color</th>
                                <th>SKU</th>
                                <th>Barcode</th>
                                <th>Stock</th>
                                <th>Reorder Level</th>
                                <th>Status</th>
                              </tr>
                            </thead>

                            <tbody>
                              <tr
                                v-for="variant in product.variants"
                                :key="variant.id"
                              >
                                <td>{{ variant.size || '—' }}</td>
                                <td>{{ variant.color || '—' }}</td>
                                <td>{{ variant.sku || '—' }}</td>
                                <td>{{ variant.barcode || '—' }}</td>
                                <td class="fw-semibold">
                                  {{ quantity(variant.stock) }}
                                  <small class="text-muted">{{ product.unit || '' }}</small>
                                </td>
                                <td>
                                  {{ quantity(variant.reorder_level) }}
                                  <small class="text-muted">{{ product.unit || '' }}</small>
                                </td>
                                <td>
                                  <span
                                    class="status-badge"
                                    :class="statusClass(variant.stock_status)"
                                  >
                                    {{ statusLabel(variant.stock_status) }}
                                  </span>
                                </td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </td>
                  </tr>

                </template>
              </tbody>

            </table>
          </div>

          <!-- Pagination -->
          <div
            v-if="pagination.last_page > 1"
            class="d-flex justify-content-between align-items-center flex-wrap gap-2 p-3 border-top"
          >
            <small class="text-muted">
              Page {{ pagination.current_page }} of {{ pagination.last_page }}
            </small>

            <div class="d-flex gap-2">
              <button
                class="btn btn-sm btn-outline-secondary"
                :disabled="pagination.current_page <= 1 || loading"
                @click="changePage(pagination.current_page - 1)"
              >
                Previous
              </button>

              <button
                class="btn btn-sm btn-outline-primary"
                :disabled="pagination.current_page >= pagination.last_page || loading"
                @click="changePage(pagination.current_page + 1)"
              >
                Next
              </button>
            </div>
          </div>

        </div>

        <!-- Low Stock Modal -->
        <div
          v-if="showLowStockModal"
          class="custom-modal-overlay"
          @click.self="showLowStockModal = false"
        >
          <div class="custom-modal">

            <div class="d-flex justify-content-between align-items-center p-3 border-bottom">
              <div>
                <h5 class="fw-bold mb-0">Low Stock Items</h5>
                <small class="text-muted">Products requiring restock</small>
              </div>

              <button
                class="btn-close"
                @click="showLowStockModal = false"
              ></button>
            </div>

            <div v-if="lowStockLoading" class="text-center py-5">
              <div class="spinner-border text-warning"></div>
            </div>

            <div v-else-if="lowStockItems.length === 0" class="text-center py-5">
              <i class="bi bi-check-circle text-success display-5"></i>
              <p class="mt-2 mb-0">No low stock items found.</p>
            </div>

            <div v-else class="table-responsive">
              <table class="table table-hover align-middle mb-0">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Variant</th>
                    <th>Stock</th>
                    <th>Reorder Level</th>
                  </tr>
                </thead>

                <tbody>
                  <tr v-for="(item, index) in lowStockItems" :key="index">
                    <td>
                      <div class="fw-semibold">{{ item.product_name }}</div>
                      <small class="text-muted">{{ item.product_sku || '—' }}</small>
                    </td>
                    <td>
                      <span v-if="item.variant">
                        {{ item.variant.size || '' }}
                        {{ item.variant.color || '' }}
                      </span>
                      <span v-else>—</span>
                    </td>
                    <td class="text-warning fw-bold">
                      {{ quantity(item.stock) }}
                    </td>
                    <td>{{ quantity(item.reorder_level) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>

          </div>
        </div>

      </div>
    </main>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import SidebarMenuView from './SidebarMenuView.vue'
import api from '../services/api'

const loading = ref(false)
const lowStockLoading = ref(false)
const showLowStockModal = ref(false)

const errorMessage = ref('')

const stockItems = ref([])
const lowStockItems = ref([])
const expandedProducts = ref([])

const categories = ref([])
const brands = ref([])

const summary = reactive({
  total_products: 0,
  total_stock_items: 0,
  low_stock_count: 0,
  out_of_stock_count: 0,
})

const filters = reactive({
  search: '',
  category_id: '',
  brand_id: '',
  stock_status: '',
})

const pagination = reactive({
  current_page: 1,
  last_page: 1,
  per_page: 10,
  total: 0,
})

const quantity = value =>
  Number(value || 0).toLocaleString('en-BD', {
    maximumFractionDigits: 3,
  })

const statusLabel = status => ({
  in_stock: 'In Stock',
  low_stock: 'Low Stock',
  out_of_stock: 'Out of Stock',
}[status] || status || '—')

const statusClass = status => ({
  in_stock: 'status-in',
  low_stock: 'status-low',
  out_of_stock: 'status-out',
}[status] || '')

const loadSummary = async () => {
  try {
    const response = await api.get('/stock/summary')
    const data = response.data?.summary || {}

    summary.total_products = Number(data.total_products || 0)
    summary.total_stock_items = Number(data.total_stock_items || 0)
    summary.low_stock_count = Number(data.low_stock_count || 0)
    summary.out_of_stock_count = Number(data.out_of_stock_count || 0)
  } catch (error) {
    console.error('Stock summary error:', error)
  }
}

const loadStock = async () => {
  loading.value = true
  errorMessage.value = ''

  try {
    const params = {
      search: filters.search || undefined,
      category_id: filters.category_id || undefined,
      brand_id: filters.brand_id || undefined,
      stock_status: filters.stock_status || undefined,
      page: pagination.current_page,
      per_page: pagination.per_page,
    }

    const response = await api.get('/stock', { params })

    stockItems.value = Array.isArray(response.data?.data)
      ? response.data.data
      : []

    const meta = response.data?.meta || {}

    pagination.current_page = Number(meta.current_page || 1)
    pagination.last_page = Number(meta.last_page || 1)
    pagination.per_page = Number(meta.per_page || 10)
    pagination.total = Number(meta.total || 0)

    await loadSummary()
  } catch (error) {
    console.error('Stock loading error:', error)

    errorMessage.value =
      error.response?.data?.message ||
      'Unable to load stock information.'
  } finally {
    loading.value = false
  }
}

const searchStock = () => {
  pagination.current_page = 1
  loadStock()
}

const resetFilters = () => {
  filters.search = ''
  filters.category_id = ''
  filters.brand_id = ''
  filters.stock_status = ''

  pagination.current_page = 1
  loadStock()
}

const changePage = page => {
  if (
    page < 1 ||
    page > pagination.last_page ||
    loading.value
  ) return

  pagination.current_page = page
  loadStock()
}

const toggleVariants = productId => {
  if (expandedProducts.value.includes(productId)) {
    expandedProducts.value =
      expandedProducts.value.filter(id => id !== productId)
  } else {
    expandedProducts.value.push(productId)
  }
}

const showLowStock = async () => {
  showLowStockModal.value = true
  lowStockLoading.value = true
  lowStockItems.value = []

  try {
    const response = await api.get('/stock/low-stock', {
      params: { per_page: 100 },
    })

    lowStockItems.value = Array.isArray(response.data?.data)
      ? response.data.data
      : []
  } catch (error) {
    console.error('Low stock loading error:', error)
  } finally {
    lowStockLoading.value = false
  }
}

const loadDropdowns = async () => {
  try {
    const [categoryResponse, brandResponse] = await Promise.all([
      api.get('/product-categories'),
      api.get('/brands'),
    ])

    categories.value = categoryResponse.data?.data || []
    brands.value = brandResponse.data?.data || []
  } catch (error) {
    console.error('Stock filter loading error:', error)
  }
}

onMounted(async () => {
  await Promise.all([
    loadStock(),
    loadDropdowns(),
  ])
})
</script>

<style scoped>
.stock-layout {
  display: flex;
  min-height: 100vh;
  background: #f6f8fc;
}

.stock-main {
  flex: 1;
  min-width: 0;
}

.stock-summary-card,
.stock-filter-card,
.stock-table-card {
  background: #fff;
  border: 1px solid #e9edf4;
  border-radius: 12px;
}

.stock-summary-card {
  padding: 20px;
  height: 100%;
}

.stock-summary-card p {
  color: #64748b;
  font-size: 13px;
  margin-bottom: 8px;
}

.stock-summary-card h3 {
  font-size: 25px;
  font-weight: 700;
  margin-bottom: 7px;
}

.stock-summary-card small {
  color: #94a3b8;
}

.summary-icon {
  width: 44px;
  height: 44px;
  border-radius: 11px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
}

.summary-icon.blue {
  background: #eaf2ff;
  color: #2563eb;
}

.summary-icon.green {
  background: #e8f8ef;
  color: #16a34a;
}

.summary-icon.orange {
  background: #fff5e6;
  color: #f59e0b;
}

.summary-icon.red {
  background: #fff0f0;
  color: #dc2626;
}

.stock-filter-card {
  padding: 18px;
}

.stock-filter-card .form-label {
  font-size: 13px;
  font-weight: 600;
  color: #475569;
}

.stock-table-card {
  overflow: hidden;
}

.stock-table {
  font-size: 13px;
}

.stock-table thead th {
  background: #f8fafc;
  color: #64748b;
  font-weight: 600;
  font-size: 12px;
  white-space: nowrap;
  padding: 14px 12px;
}

.stock-table tbody td {
  padding: 14px 12px;
}

.status-badge {
  display: inline-block;
  padding: 5px 10px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
}

.status-in {
  background: #e9f8ef;
  color: #15803d;
}

.status-low {
  background: #fff4df;
  color: #b7791f;
}

.status-out {
  background: #feecec;
  color: #dc2626;
}

.status-variant {
  background: #eef2ff;
  color: #4f46e5;
}

.variant-row td {
  background: #f8faff;
  padding: 15px 25px !important;
}

.variant-container {
  background: #fff;
  border: 1px solid #e8edf5;
  border-radius: 8px;
  padding: 15px;
}

.variant-container table {
  font-size: 12px;
}

.variant-container thead th {
  background: #f8fafc;
  color: #64748b;
  font-size: 11px;
  padding: 10px;
}

.variant-container tbody td {
  padding: 10px;
}

.custom-modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.55);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 2000;
  padding: 15px;
}

.custom-modal {
  background: #fff;
  width: 100%;
  max-width: 850px;
  max-height: 85vh;
  overflow-y: auto;
  border-radius: 12px;
  box-shadow: 0 15px 50px rgba(0, 0, 0, 0.15);
}

@media (max-width: 991px) {
  .stock-main {
    margin-left: 0;
  }
}

@media (max-width: 575px) {
  .stock-summary-card {
    padding: 15px;
  }

  .stock-summary-card h3 {
    font-size: 21px;
  }
}
</style>