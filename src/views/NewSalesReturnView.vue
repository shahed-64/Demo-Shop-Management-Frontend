
<template>
  <div class="app-layout">
    <SidebarMenuView />
    <div class="product-main">
      <div class="container-fluid py-4 px-3 px-lg-4">

        <!-- Header -->
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
          <div>
            <h4 class="fw-bold mb-1">Create Sales Return</h4>
            <p class="text-muted mb-0">Select an invoice and return products</p>
          </div>

          <button class="btn btn-outline-secondary" @click="goBack">
            <i class="bi bi-arrow-left me-2"></i>Back
          </button>
        </div>

        <!-- Error / Success -->
        <div v-if="errorMessage" class="alert alert-danger">
          {{ errorMessage }}
        </div>

        <div v-if="successMessage" class="alert alert-success">
          {{ successMessage }}
        </div>

        <!-- Invoice Selection -->
        <div class="card border-0 shadow-sm mb-4">
          <div class="card-header bg-white py-3">
            <h6 class="fw-bold mb-0">
              <i class="bi bi-receipt me-2"></i>Invoice Information
            </h6>
          </div>

          <div class="card-body">
            <div class="row g-3">

              <div class="col-lg-6 position-relative">
                <label class="form-label fw-semibold">
                  Search Invoice <span class="text-danger">*</span>
                </label>

                <div class="input-group">
                  <span class="input-group-text bg-white">
                    <i class="bi bi-search"></i>
                  </span>

                  <input
                    type="text"
                    class="form-control"
                    v-model="invoiceSearch"
                    placeholder="Search invoice number, customer name or phone number..."
                    autocomplete="off"
                    @focus="showInvoiceDropdown = true"
                    @input="handleInvoiceSearch"
                    @keydown.esc="showInvoiceDropdown = false"
                  />

                  <button
                    v-if="selectedSale"
                    type="button"
                    class="btn btn-outline-secondary"
                    @click="clearSelectedInvoice"
                    title="Clear invoice"
                  >
                    <i class="bi bi-x-lg"></i>
                  </button>
                </div>

                <!-- Searchable Dropdown -->
                <div
                  v-if="showInvoiceDropdown && !selectedSale"
                  class="invoice-dropdown shadow"
                >
                  <div v-if="invoiceLoading" class="p-3 text-center text-muted">
                    <span class="spinner-border spinner-border-sm me-2"></span>
                    Searching invoices...
                  </div>

                  <div
                    v-else-if="invoiceSearch.trim().length < 1"
                    class="p-3 text-muted text-center"
                  >
                    Type invoice number, customer name or phone number
                  </div>

                  <div
                    v-else-if="invoiceResults.length === 0"
                    class="p-3 text-muted text-center"
                  >
                    No matching invoice found.
                  </div>

                  <button
                    v-for="invoice in invoiceResults"
                    :key="invoice.id"
                    type="button"
                    class="invoice-option"
                    @click="selectInvoice(invoice)"
                  >
                    <div class="d-flex justify-content-between gap-2">
                      <strong>{{ invoice.invoice_no }}</strong>
                      <span class="badge bg-success-subtle text-success">
                        {{ invoice.payment_status || 'Sale' }}
                      </span>
                    </div>

                    <div class="small text-muted mt-1">
                      {{ invoice.customer?.name || 'Walk-in Customer' }}

                      <span v-if="invoice.customer?.phone">
                        · {{ invoice.customer.phone }}
                      </span>
                    </div>

                    <div class="d-flex justify-content-between small mt-2">
                      <span class="text-muted">
                        {{ formatDate(invoice.sale_date) }}
                      </span>
                      <span class="fw-semibold">
                        {{ money(invoice.total_amount) }}
                      </span>
                    </div>
                  </button>
                </div>

                <small class="text-muted">
                  Search by invoice number, customer name or phone number.
                </small>
              </div>

              <div class="col-lg-6">
                <label class="form-label fw-semibold">Return Date</label>
                <input
                  type="date"
                  class="form-control"
                  v-model="returnDate"
                />
              </div>

            </div>
          </div>
        </div>

        <!-- Selected Sale Information -->
        <div v-if="selectedSale">

          <div class="card border-0 shadow-sm mb-4">
            <div class="card-header bg-white py-3">
              <h6 class="fw-bold mb-0">
                <i class="bi bi-person-lines-fill me-2"></i>Customer & Sale Details
              </h6>
            </div>

            <div class="card-body">
              <div class="row g-3">

                <div class="col-md-3">
                  <div class="info-box">
                    <small>Invoice Number</small>
                    <h6>{{ selectedSale.invoice_no }}</h6>
                  </div>
                </div>

                <div class="col-md-3">
                  <div class="info-box">
                    <small>Customer Name</small>
                    <h6>{{ selectedSale.customer?.name || 'Walk-in Customer' }}</h6>
                  </div>
                </div>

                <div class="col-md-3">
                  <div class="info-box">
                    <small>Phone</small>
                    <h6>{{ selectedSale.customer?.phone || 'N/A' }}</h6>
                  </div>
                </div>

                <div class="col-md-3">
                  <div class="info-box">
                    <small>Sale Date</small>
                    <h6>{{ formatDate(selectedSale.sale_date) }}</h6>
                  </div>
                </div>

                <div class="col-md-4">
                  <div class="info-box">
                    <small>Sale Total</small>
                    <h6>{{ money(selectedSale.total_amount) }}</h6>
                  </div>
                </div>

                <div class="col-md-4">
                  <div class="info-box">
                    <small>Paid Amount</small>
                    <h6 class="text-success">{{ money(selectedSale.paid_amount) }}</h6>
                  </div>
                </div>

                <div class="col-md-4">
                  <div class="info-box">
                    <small>Previous Due</small>
                    <h6 class="text-danger">{{ money(selectedSale.due_amount) }}</h6>
                  </div>
                </div>

              </div>
            </div>
          </div>

          <!-- Products -->
          <div class="card border-0 shadow-sm mb-4">
            <div class="card-header bg-white py-3">
              <h6 class="fw-bold mb-0">
                <i class="bi bi-box-seam me-2"></i>Return Products
              </h6>
            </div>

            <div class="card-body p-0">
              <div class="table-responsive">
                <table class="table table-hover align-middle mb-0">
                  <thead class="table-light">
                    <tr>
                      <th style="min-width: 220px;">Product</th>
                      <th>Sold Qty</th>
                      <th>Returned</th>
                      <th>Available</th>
                      <th style="min-width: 130px;">Return Qty</th>
                      <th>Unit Price</th>
                      <th>Return Amount</th>
                      <th>Select</th>
                    </tr>
                  </thead>

                  <tbody>
                    <tr
                      v-for="item in selectedSale.items"
                      :key="item.id"
                    >
                      <td>
                        <div class="fw-semibold">
                          {{ item.product_name || item.product?.name || 'Product' }}
                        </div>
                        <small class="text-muted">
                          {{ item.sku || item.product?.sku || '' }}
                          {{ item.variant_name ? ' | ' + item.variant_name : '' }}
                        </small>
                      </td>

                      <td>{{ quantity(item.quantity) }}</td>
                      <td>{{ quantity(item.returned_quantity) }}</td>

                      <td>
                        <span
                          :class="Number(item.returnable_quantity) > 0
                            ? 'text-success fw-semibold'
                            : 'text-danger fw-semibold'"
                        >
                          {{ quantity(item.returnable_quantity) }}
                        </span>
                      </td>

                      <td>
                        <input
                          type="number"
                          class="form-control form-control-sm"
                          min="0"
                          :max="item.returnable_quantity"
                          step="0.001"
                          :disabled="Number(item.returnable_quantity) <= 0"
                          :value="getReturnQty(item.id)"
                          @input="updateReturnQty(item.id, $event.target.value)"
                        />
                      </td>

                      <td>{{ money(item.unit_price) }}</td>

                      <td class="fw-semibold">
                        {{ money(getItemTotal(item)) }}
                      </td>

                      <td>
                        <input
                          type="checkbox"
                          class="form-check-input"
                          :disabled="Number(item.returnable_quantity) <= 0"
                          :checked="isItemSelected(item.id)"
                          @change="toggleItem(item, $event.target.checked)"
                        />
                      </td>
                    </tr>

                    <tr v-if="!selectedSale.items?.length">
                      <td colspan="8" class="text-center py-4 text-muted">
                        No products found in this invoice.
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <!-- Return Information -->
          <div class="row g-4">

            <div class="col-lg-7">
              <div class="card border-0 shadow-sm h-100">
                <div class="card-header bg-white py-3">
                  <h6 class="fw-bold mb-0">Return Information</h6>
                </div>

                <div class="card-body">

                  <div class="mb-3">
                    <label class="form-label fw-semibold">Return Reason</label>
                    <select class="form-select" v-model="reason">
                      <option value="">Select reason</option>
                      <option value="Customer changed mind">Customer changed mind</option>
                      <option value="Wrong product">Wrong product</option>
                      <option value="Damaged product">Damaged product</option>
                      <option value="Quality issue">Quality issue</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div class="mb-3">
                    <label class="form-label fw-semibold">Refund Method</label>
                    <select class="form-select" v-model="refundMethod">
                      <option value="cash">Cash</option>
                      <option value="bkash">bKash</option>
                      <option value="nagad">Nagad</option>
                      <option value="store_credit">Store Credit</option>
                    </select>
                  </div>

                  <div>
                    <label class="form-label fw-semibold">Notes</label>
                    <textarea
                      class="form-control"
                      rows="3"
                      v-model="notes"
                      placeholder="Additional notes..."
                    ></textarea>
                  </div>

                </div>
              </div>
            </div>

            <!-- Calculation -->
            <div class="col-lg-5">
              <div class="card border-0 shadow-sm">
                <div class="card-header bg-white py-3">
                  <h6 class="fw-bold mb-0">Return Calculation</h6>
                </div>

                <div class="card-body">

                  <div class="summary-row">
                    <span>Return Subtotal</span>
                    <strong>{{ money(returnSubtotal) }}</strong>
                  </div>

                  <div class="summary-row">
                    <span>Discount Adjustment</span>
                    <strong class="text-danger">
                      - {{ money(discountAdjustment) }}
                    </strong>
                  </div>

                  <hr />

                  <div class="summary-row">
                    <span>Return Amount</span>
                    <strong>{{ money(totalReturn) }}</strong>
                  </div>

                  <div class="summary-row">
                    <span>Previous Due</span>
                    <strong class="text-danger">
                      {{ money(selectedSale.due_amount) }}
                    </strong>
                  </div>

                  <div class="summary-row">
                    <span>Due Adjustment</span>
                    <strong class="text-primary">
                      {{ money(dueAdjusted) }}
                    </strong>
                  </div>

                  <hr />

                  <div class="refund-box">
                    <div class="d-flex justify-content-between align-items-center">
                      <span>Customer Refund</span>
                      <h4 class="mb-0 fw-bold text-success">
                        {{ money(refundPaid) }}
                      </h4>
                    </div>

                    <small class="text-muted">
                      Return amount remaining after adjusting previous due.
                    </small>
                  </div>

                  <button
                    class="btn btn-primary w-100 mt-4 py-2"
                    :disabled="submitting || selectedItems.length === 0 || totalReturn <= 0"
                    @click="submitReturn"
                  >
                    <span
                      v-if="submitting"
                      class="spinner-border spinner-border-sm me-2"
                    ></span>

                    <i v-else class="bi bi-check-circle me-2"></i>

                    {{ submitting ? 'Processing...' : 'Complete Return' }}
                  </button>

                </div>
              </div>
            </div>

          </div>

        </div>

        <div
          v-else
          class="card border-0 shadow-sm text-center py-5"
        >
          <div class="card-body">
            <i class="bi bi-receipt-cutoff display-4 text-muted"></i>
            <h5 class="mt-3">Select an Invoice</h5>
            <p class="text-muted mb-0">
              Search and select an invoice to start the return process.
            </p>
          </div>
        </div>

      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import api from '@/services/api'
import SidebarMenuView from './SidebarMenuView.vue'

const router = useRouter()

// --------------------------------------------------
// State
// --------------------------------------------------

const invoiceSearch = ref('')
const invoiceResults = ref([])
const invoiceLoading = ref(false)
const showInvoiceDropdown = ref(false)

const selectedSale = ref(null)
const selectedItems = ref([])

const returnDate = ref(new Date().toISOString().slice(0, 10))
const reason = ref('')
const refundMethod = ref('cash')
const notes = ref('')

const submitting = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

let searchTimer = null

// --------------------------------------------------
// Invoice Search
// --------------------------------------------------

function handleInvoiceSearch() {
  clearTimeout(searchTimer)

  selectedSale.value = null
  selectedItems.value = []
  invoiceResults.value = []

  showInvoiceDropdown.value = true

  const search = invoiceSearch.value.trim()

  if (!search) {
    invoiceLoading.value = false
    return
  }

  searchTimer = setTimeout(() => {
    fetchInvoices(search)
  }, 350)
}

async function fetchInvoices(search) {
  invoiceLoading.value = true
  errorMessage.value = ''

  try {
    const response = await api.get('/sales-returns/search-sale', {
      params: { search }
    })

    invoiceResults.value = response.data.sales || []
  } catch (error) {
    invoiceResults.value = []
    errorMessage.value =
      error.response?.data?.message || 'Unable to search invoices.'
  } finally {
    invoiceLoading.value = false
  }
}

// --------------------------------------------------
// Select Invoice
// --------------------------------------------------

async function selectInvoice(invoice) {
  showInvoiceDropdown.value = false
  invoiceSearch.value = invoice.invoice_no
  invoiceLoading.value = true
  errorMessage.value = ''

  try {
    const response = await api.get('/sales-returns/search-sale', {
      params: {
        invoice_no: invoice.invoice_no
      }
    })

    selectedSale.value = response.data.sale
    selectedItems.value = []
  } catch (error) {
    selectedSale.value = null
    errorMessage.value =
      error.response?.data?.message || 'Unable to load invoice details.'
  } finally {
    invoiceLoading.value = false
  }
}

function clearSelectedInvoice() {
  selectedSale.value = null
  selectedItems.value = []
  invoiceSearch.value = ''
  invoiceResults.value = []
  errorMessage.value = ''
  showInvoiceDropdown.value = true
}

// --------------------------------------------------
// Product Selection
// --------------------------------------------------

function isItemSelected(itemId) {
  return selectedItems.value.some(
    item => Number(item.sale_item_id) === Number(itemId)
  )
}

function getReturnQty(itemId) {
  const selected = selectedItems.value.find(
    item => Number(item.sale_item_id) === Number(itemId)
  )

  return selected ? selected.quantity : 0
}

function toggleItem(item, checked) {
  if (checked) {
    if (!isItemSelected(item.id)) {
      selectedItems.value.push({
        sale_item_id: item.id,
        quantity: 1,
        condition: 'good',
        notes: ''
      })
    }
  } else {
    selectedItems.value = selectedItems.value.filter(
      selected => Number(selected.sale_item_id) !== Number(item.id)
    )
  }
}

function updateReturnQty(itemId, value) {
  const saleItem = selectedSale.value?.items?.find(
    item => Number(item.id) === Number(itemId)
  )

  if (!saleItem) return

  const maxQuantity = Number(saleItem.returnable_quantity)
  const inputQuantity = Number(value)

  if (!Number.isFinite(inputQuantity) || inputQuantity <= 0) {
    selectedItems.value = selectedItems.value.filter(
      item => Number(item.sale_item_id) !== Number(itemId)
    )
    return
  }

  const quantityValue = Math.min(inputQuantity, maxQuantity)

  const existing = selectedItems.value.find(
    item => Number(item.sale_item_id) === Number(itemId)
  )

  if (existing) {
    existing.quantity = quantityValue
  } else {
    selectedItems.value.push({
      sale_item_id: saleItem.id,
      quantity: quantityValue,
      condition: 'good',
      notes: ''
    })
  }
}

// --------------------------------------------------
// Calculations
// --------------------------------------------------

function getSelectedSaleItem(selected) {
  return selectedSale.value?.items?.find(
    item => Number(item.id) === Number(selected.sale_item_id)
  )
}

function getItemSubtotal(selected) {
  const item = getSelectedSaleItem(selected)
  if (!item) return 0

  return Number(selected.quantity) * Number(item.unit_price || 0)
}

const returnSubtotal = computed(() => {
  return selectedItems.value.reduce(
    (total, item) => total + getItemSubtotal(item),
    0
  )
})

const discountAdjustment = computed(() => {
  if (!selectedSale.value) return 0

  const saleSubtotal = Number(selectedSale.value.subtotal || 0)
  const saleDiscount = Number(selectedSale.value.discount || 0)

  if (saleSubtotal <= 0) return 0

  return returnSubtotal.value * (saleDiscount / saleSubtotal)
})

const totalReturn = computed(() => {
  return Math.max(0, returnSubtotal.value - discountAdjustment.value)
})

const dueAdjusted = computed(() => {
  if (!selectedSale.value) return 0

  const previousDue = Number(selectedSale.value.due_amount || 0)

  return Math.min(previousDue, totalReturn.value)
})

const refundPaid = computed(() => {
  return Math.max(0, totalReturn.value - dueAdjusted.value)
})

function getItemTotal(item) {
  const selected = selectedItems.value.find(
    selectedItem => Number(selectedItem.sale_item_id) === Number(item.id)
  )

  if (!selected) return 0

  const saleSubtotal = Number(selectedSale.value?.subtotal || 0)
  const saleDiscount = Number(selectedSale.value?.discount || 0)

  const subtotal = Number(selected.quantity) * Number(item.unit_price || 0)

  const discount = saleSubtotal > 0
    ? subtotal * (saleDiscount / saleSubtotal)
    : 0

  return Math.max(0, subtotal - discount)
}

// --------------------------------------------------
// Submit Return
// --------------------------------------------------

async function submitReturn() {
  errorMessage.value = ''
  successMessage.value = ''

  if (!selectedSale.value) {
    errorMessage.value = 'Please select an invoice.'
    return
  }

  if (selectedItems.value.length === 0) {
    errorMessage.value = 'Please select at least one product.'
    return
  }

  if (totalReturn.value <= 0) {
    errorMessage.value = 'Return amount must be greater than zero.'
    return
  }

  const confirmed = window.confirm(
    `Complete this return?\n\nReturn Amount: ${money(totalReturn.value)}\nDue Adjustment: ${money(dueAdjusted.value)}\nCustomer Refund: ${money(refundPaid.value)}`
  )

  if (!confirmed) return

  submitting.value = true

  try {
    const payload = {
      sale_id: selectedSale.value.id,
      return_date: returnDate.value,
      refund_method: refundMethod.value,
      reason: reason.value,
      notes: notes.value,

      items: selectedItems.value.map(item => ({
        sale_item_id: item.sale_item_id,
        quantity: Number(item.quantity),
        condition: item.condition,
        notes: item.notes
      }))
    }

    const response = await api.post('/sales-returns', payload)

    successMessage.value =
      response.data.message || 'Sales return completed successfully.'

    const returnId = response.data.return?.id

    if (returnId) {
      router.push(`/sales-returns/${returnId}`)
    } else {
      router.push('/sales-returns')
    }

  } catch (error) {
    errorMessage.value =
      error.response?.data?.message ||
      Object.values(error.response?.data?.errors || {}).flat().join(' ') ||
      'Failed to complete sales return.'
  } finally {
    submitting.value = false
  }
}

// --------------------------------------------------
// Helpers
// --------------------------------------------------

function money(value) {
  return '৳' + Number(value || 0).toLocaleString('en-BD', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })
}

function quantity(value) {
  return Number(value || 0).toLocaleString('en-BD', {
    maximumFractionDigits: 3
  })
}

function formatDate(value) {
  if (!value) return 'N/A'

  return new Date(value).toLocaleDateString('en-GB')
}

function goBack() {
  router.push('/sales-returns')
}

function handleOutsideClick(event) {
  if (!event.target.closest('.position-relative')) {
    showInvoiceDropdown.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleOutsideClick)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleOutsideClick)
  clearTimeout(searchTimer)
})
</script>

<style scoped>
.app-layout {
  display: flex;
  min-height: 100vh;
  width: 100%;
  background: #f5f7fb;
  color: #202938;
}

.product-main {
  min-height: 100vh;
  background: #f5f7fb;
  width: 100%;
}

.card {
  border-radius: 12px;
}

.invoice-dropdown {
  position: absolute;
  top: 100%;
  left: 12px;
  right: 12px;
  z-index: 1050;
  max-height: 320px;
  overflow-y: auto;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  margin-top: 4px;
}

.invoice-option {
  display: block;
  width: 100%;
  padding: 12px 14px;
  text-align: left;
  background: #fff;
  border: 0;
  border-bottom: 1px solid #f0f0f0;
  color: #212529;
}

.invoice-option:hover {
  background: #f1f5ff;
}

.invoice-option:last-child {
  border-bottom: 0;
}

.info-box {
  background: #f8f9fc;
  padding: 14px;
  border-radius: 8px;
  height: 100%;
}

.info-box small {
  display: block;
  color: #6c757d;
  margin-bottom: 7px;
}

.info-box h6 {
  font-weight: 600;
  margin-bottom: 0;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
  font-size: 14px;
}

.refund-box {
  background: #f0fdf4;
  border: 1px solid #bbf7d0;
  padding: 16px;
  border-radius: 10px;
}

@media (max-width: 991px) {
  .product-main {
    margin-left: 0;
  }
}

@media print {
  .product-main {
    margin-left: 0;
  }

  button {
    display: none !important;
  }
}
</style>
