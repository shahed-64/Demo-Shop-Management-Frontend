<template>
  <div class="shop-layout">
    <SidebarMenuView />

    <main class="main-content">
      <!-- PAGE HEADER -->
      <div class="page-header">
        <div>
          <div class="breadcrumb-text">
            Dashboard <i class="bi bi-chevron-right"></i> Products
            <i class="bi bi-chevron-right"></i> Barcode
          </div>
          <h2>Product Barcode</h2>
          <p>Generate, preview and print product barcodes.</p>
        </div>

        <button
          class="btn btn-primary"
          :disabled="previewProducts.length === 0"
          @click="printBarcodes"
        >
          <i class="bi bi-printer me-2"></i>Print Selected
        </button>
      </div>

      <!-- ERROR -->
      <div v-if="errorMessage" class="alert alert-danger">
        <i class="bi bi-exclamation-triangle me-2"></i>
        {{ errorMessage }}
        <button class="btn btn-sm btn-outline-danger ms-2" @click="loadData">
          Retry
        </button>
      </div>

      <!-- SUMMARY CARDS -->
      <div class="summary-grid">
        <div class="summary-card">
          <div class="summary-icon blue">
            <i class="bi bi-upc-scan"></i>
          </div>
          <div>
            <p>Total Products</p>
            <h3>{{ totalProducts }}</h3>
          </div>
        </div>

        <div class="summary-card">
          <div class="summary-icon green">
            <i class="bi bi-upc"></i>
          </div>
          <div>
            <p>With Barcode</p>
            <h3>{{ filteredProducts.filter(p => p.barcode).length }}</h3>
          </div>
        </div>

        <div class="summary-card">
          <div class="summary-icon orange">
            <i class="bi bi-check2-square"></i>
          </div>
          <div>
            <p>Selected Items</p>
            <h3>{{ selectedProducts.length }}</h3>
          </div>
        </div>

        <div class="summary-card">
          <div class="summary-icon purple">
            <i class="bi bi-printer"></i>
          </div>
          <div>
            <p>Labels to Print</p>
            <h3>{{ totalLabels }}</h3>
          </div>
        </div>
      </div>

      <!-- GENERATOR PANEL -->
      <section class="panel generator-panel">
        <div class="panel-heading">
          <div>
            <h5><i class="bi bi-magic me-2"></i>Barcode Generator</h5>
            <p>Select products or variants and configure the number of labels.</p>
          </div>

          <span class="status-badge">
            <i class="bi bi-check-circle me-1"></i>
            {{ loading ? 'Loading' : 'Ready' }}
          </span>
        </div>

        <div class="generator-grid">
          <div class="field-group">
            <label for="barcodeSearch">Search Product / Variant</label>
            <div class="input-with-icon">
              <i class="bi bi-search"></i>
              <input
                id="barcodeSearch"
                v-model="searchQuery"
                type="text"
                class="form-control"
                placeholder="Product name, variant, SKU or barcode..."
              />
            </div>
          </div>

          <div class="field-group">
            <label for="categoryFilter">Category</label>
            <select
              id="categoryFilter"
              v-model="categoryFilter"
              class="form-select"
            >
              <option value="">All Categories</option>
              <option
                v-for="category in categories"
                :key="category.id"
                :value="String(category.id)"
              >
                {{ category.name }}
              </option>
            </select>
          </div>

          <div class="field-group">
            <label for="labelQuantity">Labels per Item</label>
            <input
              id="labelQuantity"
              v-model.number="defaultQuantity"
              type="number"
              min="1"
              max="500"
              class="form-control"
            />
          </div>

          <div class="field-group">
            <label for="barcodeFormat">Barcode Format</label>
            <select
              id="barcodeFormat"
              v-model="barcodeFormat"
              class="form-select"
            >
              <option value="CODE128">CODE 128</option>
              <option value="EAN13">EAN-13</option>
              <option value="UPC">UPC-A</option>
            </select>
          </div>
        </div>

        <div class="generator-actions">
          <div class="selection-info">
            <i class="bi bi-info-circle me-1"></i>
            {{ selectedProducts.length }} item(s) selected
          </div>

          <div class="action-buttons">
            <button
              class="btn btn-light border"
              :disabled="loading || filteredProducts.length === 0"
              @click="selectAll"
            >
              <i class="bi bi-check2-all me-1"></i>Select All
            </button>

            <button class="btn btn-light border" @click="clearSelection">
              Clear Selection
            </button>

            <button
              class="btn btn-primary"
              :disabled="selectedProducts.length === 0"
              @click="generateBarcodes"
            >
              <i class="bi bi-upc-scan me-2"></i>Generate Preview
            </button>
          </div>
        </div>
      </section>

      <!-- PRODUCT TABLE -->
      <section class="panel">
        <div class="panel-heading table-heading">
          <div>
            <h5>Product & Variant List</h5>
            <p>Product Barcode and each Variant Barcode are listed separately.</p>
          </div>

          <span class="result-count">
            {{ filteredProducts.length }} barcode items
          </span>
        </div>

        <div v-if="loading" class="loading-state">
          <div class="spinner-border text-primary"></div>
          <span>Loading products...</span>
        </div>

        <div v-else class="table-responsive">
          <table class="table product-table align-middle mb-0">
            <thead>
              <tr>
                <th class="check-column">
                  <input
                    type="checkbox"
                    class="form-check-input"
                    :checked="allVisibleSelected"
                    @change="toggleVisibleSelection($event.target.checked)"
                    aria-label="Select all visible items"
                  />
                </th>
                <th>Product / Variant</th>
                <th>Type</th>
                <th>SKU</th>
                <th>Barcode</th>
                <th>Category</th>
                <th>Price</th>
                <th>Quantity</th>
                <th class="text-end">Action</th>
              </tr>
            </thead>

            <tbody>
              <tr
                v-for="product in filteredProducts"
                :key="product.id"
              >
                <td>
                  <input
                    v-model="selectedIds"
                    :value="product.id"
                    type="checkbox"
                    class="form-check-input"
                    :aria-label="`Select ${product.name} ${product.variant_name}`"
                  />
                </td>

                <td>
                  <div class="product-name-cell">
                    <div class="product-mini-icon">
                      <i :class="product.item_type === 'variant'
                        ? 'bi bi-tags'
                        : 'bi bi-box-seam'"></i>
                    </div>
                    <div>
                      <strong>{{ product.name }}</strong>
                      <small v-if="product.variant_name">
                        {{ product.variant_name }}
                      </small>
                      <small v-else>
                        {{ product.brand || 'Product barcode' }}
                      </small>
                    </div>
                  </div>
                </td>

                <td>
                  <span
                    class="category-pill"
                    :class="product.item_type === 'variant' ? 'variant-pill' : ''"
                  >
                    {{ product.item_type === 'variant' ? 'Variant' : 'Product' }}
                  </span>
                </td>

                <td>
                  <span class="sku-text">{{ product.sku || '—' }}</span>
                </td>

                <td>
                  <span
                    class="barcode-status"
                    :class="product.barcode ? 'barcode-exists' : 'barcode-missing'"
                  >
                    <i
                      :class="product.barcode
                        ? 'bi bi-check-circle'
                        : 'bi bi-dash-circle'"
                    ></i>
                    {{ product.barcode || 'No barcode' }}
                  </span>
                </td>

                <td>
                  <span class="category-pill">
                    {{ product.category }}
                  </span>
                </td>

                <td class="price-cell">
                  ৳{{ formatPrice(product.price) }}
                </td>

                <td>
                  <input
                    v-model.number="quantities[product.id]"
                    class="quantity-input"
                    type="number"
                    min="1"
                    max="500"
                    :aria-label="`Label quantity for ${product.name}`"
                  />
                </td>

                <td>
                  <div class="row-actions">
                    <button
                      class="icon-button"
                      title="Preview barcode"
                      aria-label="Preview barcode"
                      @click="previewSingle(product)"
                    >
                      <i class="bi bi-eye"></i>
                    </button>

                    <button
                      class="icon-button"
                      title="Select item"
                      aria-label="Select item"
                      @click="toggleProduct(product.id)"
                    >
                      <i
                        :class="selectedIds.includes(product.id)
                          ? 'bi bi-check-square-fill'
                          : 'bi bi-plus-square'"
                      ></i>
                    </button>
                  </div>
                </td>
              </tr>

              <tr v-if="filteredProducts.length === 0">
                <td colspan="9" class="empty-state">
                  <i class="bi bi-search"></i>
                  <strong>No products found</strong>
                  <span>Try another search or category.</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="table-footer">
          Showing {{ filteredProducts.length }} barcode item(s)
          <span>{{ selectedProducts.length }} selected</span>
        </div>
      </section>

      <!-- BARCODE PREVIEW -->
      <section v-if="showPreview" class="panel preview-panel">
        <div class="panel-heading">
          <div>
            <h5><i class="bi bi-upc-scan me-2"></i>Barcode Preview</h5>
            <p>Review the labels before printing.</p>
          </div>

          <button
            class="btn btn-primary"
            :disabled="previewProducts.length === 0"
            @click="printBarcodes"
          >
            <i class="bi bi-printer me-2"></i>Print Labels
          </button>
        </div>

        <div class="print-settings">
          <div class="field-group">
            <label for="labelWidth">Label Width (mm)</label>
            <input
              id="labelWidth"
              v-model.number="labelWidth"
              type="number"
              min="25"
              max="100"
              class="form-control"
            />
          </div>

          <div class="field-group">
            <label for="labelHeight">Label Height (mm)</label>
            <input
              id="labelHeight"
              v-model.number="labelHeight"
              type="number"
              min="15"
              max="70"
              class="form-control"
            />
          </div>

          <div class="field-group checkbox-field">
            <label>
              <input v-model="showProductName" type="checkbox" />
              Show product name
            </label>
            <label>
              <input v-model="showPrice" type="checkbox" />
              Show price
            </label>
            <label>
              <input v-model="showSku" type="checkbox" />
              Show SKU
            </label>
          </div>
        </div>

        <div class="barcode-preview-grid">
          <div
            v-for="product in previewProducts"
            :key="product.id"
            class="barcode-label"
            :style="{
              width: `${safeLabelWidth}mm`,
              minHeight: `${safeLabelHeight}mm`
            }"
          >
            <strong v-if="showProductName" class="label-product-name">
              {{ product.name }}
              <small v-if="product.variant_name">
                {{ product.variant_name }}
              </small>
              <small v-else>
                Product Barcode
              </small>
            </strong>

            <svg
              class="barcode-svg"
              :data-barcode-id="product.id"
              role="img"
              :aria-label="`Barcode for ${product.name}`"
            ></svg>

            <span class="barcode-number">
              {{ getBarcodeValue(product) }}
            </span>

            <div v-if="showSku || showPrice" class="label-footer">
              <span v-if="showSku">{{ product.sku }}</span>
              <strong v-if="showPrice">
                ৳{{ formatPrice(product.price) }}
              </strong>
            </div>
          </div>
        </div>

        <p v-if="previewProducts.length === 0" class="empty-preview">
          No preview available. Select products and generate a preview.
        </p>
      </section>

      <div v-if="toastMessage" class="toast-message">
        <i class="bi bi-check-circle-fill me-2"></i>{{ toastMessage }}
      </div>
    </main>
  </div>
</template>

<script setup>
import {
  ref,
  computed,
  nextTick,
  onMounted,
  onBeforeUnmount,
  watch
} from 'vue'

import SidebarMenuView from './SidebarMenuView.vue'
import api from '@/services/api'
import JsBarcode from 'jsbarcode'

const loading = ref(false)
const errorMessage = ref('')

const products = ref([])
const categories = ref([])

const searchQuery = ref('')
const categoryFilter = ref('')
const defaultQuantity = ref(1)
const barcodeFormat = ref('CODE128')

const selectedIds = ref([])
const quantities = ref({})

const showPreview = ref(false)
const previewIds = ref([])

const labelWidth = ref(50)
const labelHeight = ref(30)

const showProductName = ref(true)
const showPrice = ref(true)
const showSku = ref(true)

const toastMessage = ref('')
let toastTimer = null

// Product এবং Variant-কে আলাদা Barcode Item হিসেবে তৈরি করা।
const barcodeItems = computed(() => {
  const items = []

  products.value.forEach(product => {
    // Product-level barcode
    items.push({
      id: `product-${product.id}`,
      product_id: product.id,
      item_type: 'product',
      name: product.name,
      variant_name: '',
      brand: product.brand,
      sku: product.sku,
      barcode: product.barcode,
      category_id: product.category_id,
      category: product.category,
      price: product.price,
    })

    // প্রতিটি Active Variant-এর আলাদা barcode
    const activeVariants = (product.variants || []).filter(variant => {
      return variant.is_active !== false &&
        variant.is_active !== 0 &&
        variant.is_active !== '0'
    })

    activeVariants.forEach(variant => {
      const variantName = [
        variant.size,
        variant.color,
        variant.volume
      ].filter(Boolean).join(' / ')

      items.push({
        id: `variant-${variant.id}`,
        product_id: product.id,
        item_type: 'variant',
        name: product.name,
        variant_name: variantName || `Variant #${variant.id}`,
        brand: product.brand,
        sku: variant.sku || '',
        barcode: variant.barcode || '',
        category_id: product.category_id,
        category: product.category,
        price: Number(variant.sale_price ?? product.price ?? 0),
      })
    })
  })

  return items
})

const filteredProducts = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()

  return barcodeItems.value.filter(item => {
    const matchesSearch =
      !query ||
      item.name.toLowerCase().includes(query) ||
      item.variant_name.toLowerCase().includes(query) ||
      item.sku.toLowerCase().includes(query) ||
      item.barcode.toLowerCase().includes(query) ||
      item.brand.toLowerCase().includes(query)

    const matchesCategory =
      !categoryFilter.value ||
      String(item.category_id) === categoryFilter.value

    return matchesSearch && matchesCategory
  })
})

const totalProducts = computed(() =>
  new Set(filteredProducts.value.map(item => item.product_id)).size
)

const selectedProducts = computed(() =>
  barcodeItems.value.filter(item =>
    selectedIds.value.includes(item.id)
  )
)

const previewProducts = computed(() =>
  barcodeItems.value.filter(item =>
    previewIds.value.includes(item.id)
  )
)

const totalLabels = computed(() =>
  selectedProducts.value.reduce(
    (total, item) => total + getQuantity(item.id),
    0
  )
)

const allVisibleSelected = computed(() =>
  filteredProducts.value.length > 0 &&
  filteredProducts.value.every(item =>
    selectedIds.value.includes(item.id)
  )
)

const safeLabelWidth = computed(() =>
  Math.min(100, Math.max(25, Number(labelWidth.value) || 50))
)

const safeLabelHeight = computed(() =>
  Math.min(70, Math.max(15, Number(labelHeight.value) || 30))
)

// Load products and categories from Laravel API.
async function loadData() {
  loading.value = true
  errorMessage.value = ''

  try {
    const [productResponse, categoryResponse] = await Promise.all([
      api.get('/products', {
        params: {
          per_page: 100
        }
      }),
      api.get('/product-categories', {
        params: {
          per_page: 100
        }
      })
    ])

    const productData = productResponse.data
    const categoryData = categoryResponse.data

    const productRows = Array.isArray(productData)
      ? productData
      : productData.data || []

    const categoryRows = Array.isArray(categoryData)
      ? categoryData
      : categoryData.data || []

    products.value = productRows.map(product => ({
      id: product.id,
      name: product.name || '',
      brand: product.brand?.name || '',
      sku: product.sku || '',
      barcode: product.barcode || '',
      category_id: product.category_id,
      category: product.category?.name || 'Uncategorized',
      price: Number(product.sale_price || 0),
      variants: Array.isArray(product.variants)
        ? product.variants
        : [],
    }))

    categories.value = categoryRows.map(category => ({
      id: category.id,
      name: category.name || '',
    }))

    // Initialize quantities for product and variant barcode items.
    const newQuantities = {}

    barcodeItems.value.forEach(item => {
      newQuantities[item.id] =
        quantities.value[item.id] || defaultQuantity.value
    })

    quantities.value = newQuantities

    // Remove IDs that no longer exist.
    const validIds = barcodeItems.value.map(item => item.id)

    selectedIds.value = selectedIds.value.filter(id =>
      validIds.includes(id)
    )

    previewIds.value = previewIds.value.filter(id =>
      validIds.includes(id)
    )

  } catch (error) {
    console.error('Barcode page API error:', error)

    errorMessage.value =
      error.response?.data?.message ||
      'Products could not be loaded. Please check your API connection.'

  } finally {
    loading.value = false
  }
}

function getQuantity(id) {
  const value = Number(
    quantities.value[id] ?? defaultQuantity.value
  )

  if (!Number.isFinite(value)) return 1

  return Math.min(500, Math.max(1, Math.floor(value)))
}

// এখানে শুধু প্রকৃত Barcode ব্যবহার হবে, SKU নয়।
function getBarcodeValue(item) {
  return String(item.barcode || '').trim()
}

function formatPrice(value) {
  return Number(value || 0).toFixed(2)
}

function showToast(message) {
  toastMessage.value = message

  if (toastTimer) {
    clearTimeout(toastTimer)
  }

  toastTimer = setTimeout(() => {
    toastMessage.value = ''
  }, 2500)
}

function selectAll() {
  const ids = new Set(selectedIds.value)

  filteredProducts.value.forEach(item => {
    ids.add(item.id)
  })

  selectedIds.value = [...ids]
  showToast('Visible items selected.')
}

function clearSelection() {
  selectedIds.value = []
  previewIds.value = []
  showPreview.value = false
}

function toggleVisibleSelection(checked) {
  const visibleIds = filteredProducts.value.map(item => item.id)

  if (checked) {
    selectedIds.value = [
      ...new Set([...selectedIds.value, ...visibleIds])
    ]
  } else {
    selectedIds.value = selectedIds.value.filter(
      id => !visibleIds.includes(id)
    )
  }
}

function toggleProduct(id) {
  if (selectedIds.value.includes(id)) {
    selectedIds.value = selectedIds.value.filter(
      selectedId => selectedId !== id
    )
  } else {
    selectedIds.value.push(id)
  }
}

function generateBarcodes() {
  if (!selectedProducts.value.length) {
    showToast('Please select at least one item.')
    return
  }

  const invalidItems = selectedProducts.value.filter(item =>
    !getBarcodeValue(item)
  )

  if (invalidItems.length) {
    showToast(
      `${invalidItems.length} selected item(s) have no barcode. Add barcode first.`
    )
    return
  }

  previewIds.value = [...selectedIds.value]
  showPreview.value = true

  nextTick(() => {
    renderBarcodes()
    showToast('Barcode preview generated.')
  })
}

// একাধিকবার Eye বাটনে ক্লিক করলে সব Barcode Preview-তে থাকবে।
function previewSingle(item) {
  if (!getBarcodeValue(item)) {
    showToast('This item has no barcode.')
    return
  }

  selectedIds.value = [
    ...new Set([...selectedIds.value, item.id])
  ]

  // আগের Preview না মুছে নতুন Barcode যোগ করবে।
  previewIds.value = [
    ...new Set([...previewIds.value, item.id])
  ]

  showPreview.value = true

  nextTick(renderBarcodes)
}

function renderBarcodes() {
  previewProducts.value.forEach(item => {
    const element = document.querySelector(
      `svg[data-barcode-id="${item.id}"]`
    )

    if (!element) return

    const value = getBarcodeValue(item)

    if (!value) return

    const options = {
      width: 1.5,
      height: 35,
      margin: 2,
      displayValue: false,
      background: '#ffffff',
      lineColor: '#111827',
    }

    try {
      JsBarcode(element, value, {
        ...options,
        format: barcodeFormat.value,
      })
    } catch (error) {
      // EAN13 / UPC requires valid numeric lengths.
      // Fallback to CODE128 for this preview.
      try {
        JsBarcode(element, value, {
          ...options,
          format: 'CODE128',
        })
      } catch (fallbackError) {
        console.error('Barcode generation failed:', fallbackError)
      }
    }
  })
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  })[char])
}

function printBarcodes() {
  if (!previewProducts.value.length) {
    showToast('Generate a barcode preview first.')
    return
  }

  nextTick(() => {
    const labels = previewProducts.value.map(item => {
      const barcodeSvg = document.querySelector(
        `svg[data-barcode-id="${item.id}"]`
      )

      const barcodeMarkup = barcodeSvg
        ? barcodeSvg.outerHTML
        : ''

      const displayName = item.variant_name
        ? `${item.name} - ${item.variant_name}`
        : `${item.name} - Product`

      return `
        <div class="label">
          ${showProductName.value
            ? `<div class="name">${escapeHtml(displayName)}</div>`
            : ''}

          ${barcodeMarkup}

          <div class="barcode-number">
            ${escapeHtml(getBarcodeValue(item))}
          </div>

          <div class="footer">
            ${showSku.value
              ? `<span>${escapeHtml(item.sku)}</span>`
              : ''}

            ${showPrice.value
              ? `<strong>৳${formatPrice(item.price)}</strong>`
              : ''}
          </div>
        </div>
      `
    })

    const repeatedLabels = previewProducts.value.flatMap(
      (item, index) =>
        Array.from(
          { length: getQuantity(item.id) },
          () => labels[index]
        )
    )

    const printWindow = window.open(
      '',
      '_blank',
      'width=900,height=700'
    )

    if (!printWindow) {
      showToast('Please allow pop-ups to print barcode labels.')
      return
    }

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Product Barcode Labels</title>
          <meta charset="UTF-8">

          <style>
            @page {
              size: auto;
              margin: 8mm;
            }

            * {
              box-sizing: border-box;
            }

            body {
              margin: 0;
              font-family: Arial, sans-serif;
              color: #111827;
            }

            .labels {
              display: flex;
              flex-wrap: wrap;
              align-items: flex-start;
              gap: 3mm;
            }

            .label {
              width: ${safeLabelWidth.value}mm;
              min-height: ${safeLabelHeight.value}mm;
              padding: 2mm;
              border: 1px dashed #cbd5e1;
              display: flex;
              flex-direction: column;
              justify-content: center;
              align-items: center;
              overflow: hidden;
              break-inside: avoid;
            }

            .name {
              max-width: 100%;
              font-size: 9px;
              font-weight: bold;
              text-align: center;
              margin-bottom: 2px;
              overflow-wrap: anywhere;
            }

            svg {
              display: block;
              max-width: 100%;
              height: auto;
              max-height: 13mm;
            }

            .barcode-number {
              font-size: 8px;
              letter-spacing: 1px;
              margin-top: 1px;
            }

            .footer {
              display: flex;
              justify-content: space-between;
              width: 100%;
              gap: 3px;
              margin-top: 3px;
              font-size: 8px;
            }

            @media print {
              .label {
                border-color: transparent;
              }
            }
          </style>
        </head>

        <body>
          <div class="labels">
            ${repeatedLabels.join('')}
          </div>

          <script>
            window.onload = function() {
              window.print();
            };
          <\/script>
        </body>
      </html>
    `)

    printWindow.document.close()
  })
}

watch(barcodeFormat, () => {
  if (showPreview.value) {
    nextTick(renderBarcodes)
  }
})

watch([labelWidth, labelHeight], () => {
  if (showPreview.value) {
    nextTick(renderBarcodes)
  }
})

onMounted(() => {
  loadData()
})

onBeforeUnmount(() => {
  if (toastTimer) {
    clearTimeout(toastTimer)
  }
})
</script>

<style scoped>
.shop-layout {
  display: flex;
  align-items: flex-start;
  min-height: 100vh;
  background: #f5f7fb;
}

.main-content {
  flex: 1;
  min-width: 0;
  margin-left: 0;
  padding: 30px;
  color: #243047;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  margin-bottom: 26px;
}

.breadcrumb-text {
  color: #8490a5;
  font-size: 12px;
  margin-bottom: 9px;
}

.breadcrumb-text i {
  margin: 0 6px;
  font-size: 9px;
}

.page-header h2 {
  margin: 0;
  font-size: 27px;
  font-weight: 750;
  color: #182943;
  letter-spacing: -0.6px;
}

.page-header p,
.panel-heading p {
  color: #8a96a9;
  margin: 7px 0 0;
  font-size: 13px;
}

.btn {
  min-height: 40px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  padding: 10px 15px;
}

.btn-primary {
  background: #315bea;
  border-color: #315bea;
}

.btn-primary:hover {
  background: #2448c8;
  border-color: #2448c8;
}

.btn-primary:disabled {
  opacity: 0.55;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 17px;
  margin-bottom: 22px;
}

.summary-card {
  min-width: 0;
  background: #fff;
  border: 1px solid #edf0f6;
  border-radius: 13px;
  padding: 20px 18px;
  display: flex;
  align-items: center;
  gap: 14px;
  box-shadow: 0 3px 14px rgba(25, 42, 70, 0.025);
}

.summary-icon {
  width: 47px;
  height: 47px;
  flex-shrink: 0;
  border-radius: 12px;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 21px;
}

.summary-icon.blue {
  background: #edf2ff;
  color: #315bea;
}

.summary-icon.green {
  background: #e7f8ef;
  color: #15995b;
}

.summary-icon.orange {
  background: #fff3e6;
  color: #e58b20;
}

.summary-icon.purple {
  background: #f2ebff;
  color: #8954db;
}

.summary-card p {
  font-size: 12px;
  color: #8994a6;
  margin: 0 0 6px;
  white-space: nowrap;
}

.summary-card h3 {
  margin: 0;
  font-size: 25px;
  font-weight: 750;
  color: #1e2d45;
}

.panel {
  background: #fff;
  border: 1px solid #edf0f6;
  border-radius: 13px;
  margin-bottom: 22px;
  box-shadow: 0 3px 14px rgba(25, 42, 70, 0.025);
  overflow: hidden;
}

.generator-panel {
  padding: 23px;
}

.panel-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  padding: 21px 23px;
  border-bottom: 1px solid #eff2f7;
}

.generator-panel .panel-heading {
  padding: 0 0 20px;
  margin-bottom: 21px;
}

.panel-heading h5 {
  margin: 0;
  font-size: 16px;
  font-weight: 750;
  color: #1e2d45;
}

.status-badge {
  color: #14854d;
  background: #e8f8ef;
  border-radius: 20px;
  padding: 7px 11px;
  font-size: 11px;
  font-weight: 650;
  white-space: nowrap;
}

.generator-grid {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 1fr;
  gap: 17px;
}

.field-group {
  min-width: 0;
}

.field-group > label {
  display: block;
  color: #45536a;
  font-size: 12px;
  font-weight: 650;
  margin-bottom: 8px;
}

.form-control,
.form-select {
  min-height: 42px;
  border-color: #e2e7ef;
  border-radius: 8px;
  font-size: 12px;
  color: #344258;
  box-shadow: none !important;
}

.form-control:focus,
.form-select:focus {
  border-color: #91a8ff;
}

.input-with-icon {
  position: relative;
}

.input-with-icon > i {
  position: absolute;
  left: 12px;
  top: 13px;
  color: #8d98aa;
  z-index: 1;
  font-size: 13px;
}

.input-with-icon .form-control {
  padding-left: 35px;
}

.generator-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
  margin-top: 23px;
  padding-top: 19px;
  border-top: 1px solid #eff2f7;
}

.selection-info {
  color: #7d899c;
  font-size: 12px;
}

.action-buttons {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 9px;
}

.action-buttons .btn-light {
  background: #fff;
  color: #526078;
  border-color: #e2e7ef !important;
}

.result-count {
  color: #6c7b91;
  background: #f3f6fb;
  padding: 7px 11px;
  border-radius: 7px;
  font-size: 11px;
  white-space: nowrap;
}

.product-table {
  white-space: nowrap;
}

.product-table thead th {
  background: #f8faff;
  color: #8290a5;
  font-size: 10px;
  font-weight: 750;
  text-transform: uppercase;
  letter-spacing: 0.45px;
  padding: 15px 14px;
  border-bottom: 1px solid #edf0f6;
}

.product-table tbody td {
  color: #506078;
  font-size: 12px;
  padding: 14px;
  border-bottom: 1px solid #f0f2f7;
}

.product-table tbody tr:last-child td {
  border-bottom: none;
}

.product-table tbody tr:hover {
  background: #fbfcff;
}

.check-column {
  width: 42px;
  padding-left: 22px !important;
}

.form-check-input {
  width: 15px;
  height: 15px;
  margin-top: 0;
  cursor: pointer;
  border-color: #cbd4e2;
}

.product-name-cell {
  display: flex;
  align-items: center;
  gap: 11px;
}

.product-mini-icon {
  width: 36px;
  height: 36px;
  display: flex;
  justify-content: center;
  align-items: center;
  border-radius: 9px;
  color: #315bea;
  background: #edf2ff;
  font-size: 16px;
  flex-shrink: 0;
}

.product-name-cell strong {
  display: block;
  color: #263650;
  font-size: 12px;
  font-weight: 700;
}

.product-name-cell small {
  display: block;
  margin-top: 4px;
  color: #9aa4b5;
  font-size: 10px;
}

.sku-text {
  color: #6b7b92;
  font-size: 11px;
}

.barcode-status {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 10px;
}

.barcode-exists {
  color: #168b53;
}

.barcode-missing {
  color: #a0a8b6;
}

.category-pill {
  display: inline-block;
  background: #f1f4fa;
  color: #62728a;
  border-radius: 5px;
  padding: 5px 8px;
  font-size: 10px;
}

.variant-pill {
  background: #f2ebff;
  color: #8954db;
}

.price-cell {
  font-weight: 700;
  color: #2a3950 !important;
}

.quantity-input {
  width: 65px;
  min-height: 32px;
  padding: 5px 7px;
  border: 1px solid #e1e7f0;
  border-radius: 6px;
  font-size: 12px;
  color: #344258;
  outline: none;
}

.quantity-input:focus {
  border-color: #91a8ff;
}

.row-actions {
  display: flex;
  justify-content: flex-end;
  gap: 7px;
}

.icon-button {
  width: 31px;
  height: 31px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #e3e8f1;
  border-radius: 7px;
  color: #536782;
  background: #fff;
  font-size: 13px;
}

.icon-button:hover {
  color: #315bea;
  background: #edf2ff;
  border-color: #d5dfff;
}

.empty-state {
  height: 180px;
  text-align: center;
  color: #8c98aa !important;
}

.empty-state i,
.empty-state strong,
.empty-state span {
  display: block;
  margin-bottom: 8px;
}

.empty-state i {
  font-size: 24px;
}

.empty-state strong {
  color: #43536b;
}

.table-footer {
  padding: 15px 22px;
  border-top: 1px solid #eff2f7;
  display: flex;
  justify-content: space-between;
  color: #8490a4;
  font-size: 11px;
}

.table-footer span {
  color: #315bea;
  font-weight: 650;
}

.preview-panel {
  padding-bottom: 23px;
}

.print-settings {
  display: flex;
  align-items: flex-end;
  gap: 17px;
  flex-wrap: wrap;
  padding: 20px 23px 10px;
}

.print-settings .field-group {
  width: 145px;
}

.checkbox-field {
  display: flex;
  flex-wrap: wrap;
  gap: 13px;
  align-items: center;
  width: auto !important;
  padding-bottom: 11px;
}

.checkbox-field label {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  color: #66758c;
  white-space: nowrap;
}

.barcode-preview-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  padding: 15px 23px 5px;
  align-items: flex-start;
}

.barcode-label {
  background: #fff;
  border: 1px dashed #d5dce7;
  padding: 7px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  overflow: hidden;
  color: #111827;
}

.label-product-name {
  font-size: 10px;
  text-align: center;
  max-width: 100%;
  overflow-wrap: anywhere;
  margin-bottom: 3px;
}

.label-product-name small {
  display: block;
  margin-top: 2px;
  font-size: 8px;
  font-weight: 500;
}

.barcode-svg {
  max-width: 100%;
  height: auto;
}

.barcode-number {
  font-size: 9px;
  letter-spacing: 1px;
  margin-top: 3px;
}

.label-footer {
  display: flex;
  justify-content: space-between;
  gap: 6px;
  width: 100%;
  margin-top: 5px;
  font-size: 9px;
}

.label-footer span {
  overflow-wrap: anywhere;
}

.empty-preview {
  padding: 0 23px;
  color: #8a96a9;
  font-size: 12px;
}

.loading-state {
  min-height: 180px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  color: #8490a4;
  font-size: 12px;
}

.toast-message {
  position: fixed;
  bottom: 25px;
  right: 25px;
  z-index: 1000;
  padding: 14px 18px;
  background: #172b46;
  color: #fff;
  border-radius: 9px;
  font-size: 12px;
  box-shadow: 0 8px 25px rgba(20, 35, 58, 0.2);
}

@media (max-width: 1200px) {
  .summary-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .generator-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 950px) {
  .main-content {
    width: 100%;
    padding: 22px;
  }
}

@media (max-width: 600px) {
  .main-content {
    padding: 15px;
  }

  .page-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .page-header h2 {
    font-size: 23px;
  }

  .summary-grid {
    grid-template-columns: 1fr 1fr;
    gap: 10px;
  }

  .summary-card {
    padding: 13px 10px;
    gap: 9px;
  }

  .summary-icon {
    width: 37px;
    height: 37px;
    font-size: 17px;
  }

  .summary-card p {
    font-size: 10px;
  }

  .summary-card h3 {
    font-size: 21px;
  }

  .generator-panel {
    padding: 16px;
  }

  .generator-grid {
    grid-template-columns: 1fr;
  }

  .generator-actions {
    align-items: flex-start;
    flex-direction: column;
  }

  .action-buttons {
    width: 100%;
  }

  .action-buttons .btn {
    flex: 1;
  }

  .panel-heading {
    padding: 17px;
  }

  .print-settings {
    padding: 17px;
  }

  .barcode-preview-grid {
    padding: 12px 17px;
  }
}
</style>