
<template>
  <div class="return-layout">
    <SidebarMenuView />

    <main class="return-main">
      <div class="container-fluid py-4 px-3 px-lg-4">

        <!-- HEADER -->
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
          <div>
            <div class="d-flex align-items-center gap-2 mb-1">
              <button class="btn btn-light border back-btn" @click="goBack">
                <i class="bi bi-arrow-left"></i>
              </button>
              <h4 class="fw-bold mb-0">Purchase Return</h4>
            </div>
            <p class="text-secondary mb-0 ms-1">
              Return purchased products to your supplier.
            </p>
          </div>

          <div class="d-flex gap-2">
            <button class="btn btn-light border" @click="resetForm" :disabled="saving">
              <i class="bi bi-arrow-counterclockwise me-1"></i>
              Reset
            </button>
            <button class="btn btn-primary" @click="saveReturn" :disabled="saving">
              <span v-if="saving" class="spinner-border spinner-border-sm me-1"></span>
              <i v-else class="bi bi-check2-circle me-1"></i>
              {{ saving ? 'Saving...' : 'Save Return' }}
            </button>
          </div>
        </div>

        <!-- NOTICE -->
        <div
          v-if="notice.message"
          class="alert d-flex align-items-center gap-2"
          :class="notice.type === 'success' ? 'alert-success' : 'alert-danger'"
        >
          <i
            class="bi"
            :class="notice.type === 'success'
              ? 'bi-check-circle-fill'
              : 'bi-exclamation-triangle-fill'"
          ></i>
          {{ notice.message }}
        </div>

        <!-- LOADING -->
        <div v-if="loadingPurchases" class="text-center py-5">
          <div class="spinner-border text-primary"></div>
          <p class="text-secondary mt-2 mb-0">Loading purchases...</p>
        </div>

        <div v-else class="row g-4">

          <!-- LEFT -->
          <div class="col-12 col-xl-8">

            <!-- RETURN INFORMATION -->
            <section class="return-card mb-4">
              <div class="section-heading">
                <div class="heading-icon">
                  <i class="bi bi-receipt"></i>
                </div>
                <div>
                  <h6 class="fw-bold mb-1">Return Information</h6>
                  <p class="text-secondary small mb-0">
                    Select the original purchase and return date.
                  </p>
                </div>
              </div>

              <div class="row g-3">
                <div class="col-12 col-md-6">
                  <label class="form-label">Return Reference No.</label>
                  <input
                    value="Auto Generated"
                    type="text"
                    class="form-control bg-light"
                    readonly
                  />
                  <small class="text-secondary">Generated automatically after saving.</small>
                </div>

                <div class="col-12 col-md-6">
                  <label class="form-label">
                    Return Date <span class="text-danger">*</span>
                  </label>
                  <input
                    v-model="form.returnDate"
                    type="date"
                    class="form-control"
                  />
                </div>

                <div class="col-12">
                  <label class="form-label">
                    Original Purchase <span class="text-danger">*</span>
                  </label>
                  <select
                    v-model="form.purchaseId"
                    class="form-select"
                    @change="onPurchaseChange"
                  >
                    <option value="">Select original purchase</option>
                    <option
                      v-for="purchase in purchases"
                      :key="purchase.id"
                      :value="String(purchase.id)"
                    >
                      {{ purchase.purchase_no }} —
                      {{ purchase.supplier?.name || 'Unknown Supplier' }}
                      — {{ money(purchase.grand_total) }}
                    </option>
                  </select>
                  <small class="text-secondary d-block mt-2">
                    Only received purchases with returnable products are displayed.
                  </small>
                </div>

                <template v-if="selectedPurchase">
                  <div class="col-12 col-md-6">
                    <label class="form-label">Supplier</label>
                    <input
                      :value="selectedPurchase.supplier?.name || ''"
                      class="form-control bg-light"
                      readonly
                    />
                  </div>

                  <div class="col-12 col-md-6">
                    <label class="form-label">Original Invoice</label>
                    <input
                      :value="selectedPurchase.purchase_no"
                      class="form-control bg-light"
                      readonly
                    />
                  </div>
                </template>
              </div>
            </section>

            <!-- PRODUCTS -->
            <section class="return-card mb-4">
              <div class="section-heading">
                <div class="heading-icon">
                  <i class="bi bi-box-seam"></i>
                </div>
                <div>
                  <h6 class="fw-bold mb-1">Products to Return</h6>
                  <p class="text-secondary small mb-0">
                    Select the products and quantities being returned.
                  </p>
                </div>
              </div>

              <div v-if="loadingItems" class="text-center py-4">
                <div class="spinner-border spinner-border-sm text-primary"></div>
                <p class="text-secondary small mt-2 mb-0">Loading purchase products...</p>
              </div>

              <div v-else-if="!selectedPurchase" class="empty-state">
                <i class="bi bi-cart3"></i>
                <h6 class="fw-semibold mt-3">No Purchase Selected</h6>
                <p class="text-secondary small mb-0">
                  Select an original purchase above to load its products.
                </p>
              </div>

              <div v-else-if="!selectedPurchase.items?.length" class="empty-state">
                <i class="bi bi-box-seam"></i>
                <h6 class="fw-semibold mt-3">No Returnable Products</h6>
                <p class="text-secondary small mb-0">
                  This purchase has no remaining returnable products.
                </p>
              </div>

              <template v-else>
                <div
                  v-for="(item, index) in form.items"
                  :key="item.id"
                  class="return-item"
                >
                  <div class="d-flex justify-content-between align-items-center mb-3">
                    <span class="item-number">Product {{ index + 1 }}</span>

                    <button
                      type="button"
                      class="btn btn-sm btn-light text-danger"
                      :disabled="form.items.length === 1"
                      @click="removeItem(index)"
                    >
                      <i class="bi bi-trash3 me-1"></i>
                      Remove
                    </button>
                  </div>

                  <div class="row g-3">
                    <div class="col-12">
                      <label class="form-label">
                        Product <span class="text-danger">*</span>
                      </label>
                      <select
                        v-model="item.purchaseItemId"
                        class="form-select"
                        @change="onReturnProductChange(item)"
                      >
                        <option value="">Select purchased product</option>
                        <option
                          v-for="product in availablePurchaseItems(item)"
                          :key="product.purchase_item_id"
                          :value="String(product.purchase_item_id)"
                        >
                          {{ product.product_name }}
                          <template v-if="product.variant">
                            — {{ product.variant.size || '' }}
                            {{ product.variant.color || '' }}
                          </template>
                          — Purchased: {{ formatQuantity(product.quantity) }}
                          {{ product.unit || '' }}
                          — Already returned: {{ formatQuantity(product.already_returned) }}
                          {{ product.unit || '' }}
                        </option>
                      </select>
                    </div>

                    <template v-if="selectedPurchaseItem(item)">
                      <div class="col-12">
                        <div class="small text-secondary">
                          SKU: {{ selectedPurchaseItem(item).product_sku || 'N/A' }}
                          <template v-if="selectedPurchaseItem(item).variant?.sku">
                            | Variant SKU: {{ selectedPurchaseItem(item).variant.sku }}
                          </template>
                        </div>
                      </div>

                      <div class="col-12 col-md-4">
                        <label class="form-label">Purchased Quantity</label>
                        <input
                          :value="formatQuantity(selectedPurchaseItem(item).quantity)"
                          class="form-control bg-light"
                          readonly
                        />
                      </div>

                      <div class="col-12 col-md-4">
                        <label class="form-label">Previously Returned</label>
                        <input
                          :value="formatQuantity(selectedPurchaseItem(item).already_returned)"
                          class="form-control bg-light"
                          readonly
                        />
                      </div>

                      <div class="col-12 col-md-4">
                        <label class="form-label">Available to Return</label>
                        <input
                          :value="formatQuantity(returnableQuantity(item))"
                          class="form-control bg-light"
                          readonly
                        />
                      </div>

                      <div class="col-12 col-md-6">
                        <label class="form-label">
                          Return Quantity <span class="text-danger">*</span>
                        </label>
                        <input
                          v-model.number="item.quantity"
                          type="number"
                          min="0.001"
                          :max="returnableQuantity(item)"
                          step="0.001"
                          class="form-control"
                          placeholder="Enter quantity"
                        />
                      </div>

                      <div class="col-12 col-md-6">
                        <label class="form-label">Purchase Unit Price</label>
                        <div class="input-group">
                          <span class="input-group-text">৳</span>
                          <input
                            :value="selectedPurchaseItem(item).purchase_price"
                            class="form-control bg-light"
                            readonly
                          />
                        </div>
                      </div>

                      <div class="col-12">
                        <div class="item-subtotal">
                          <span>Return Value</span>
                          <strong>{{ money(itemTotal(item)) }}</strong>
                        </div>
                      </div>
                    </template>
                  </div>
                </div>

                <button
                  type="button"
                  class="btn btn-light border w-100"
                  @click="addItem"
                >
                  <i class="bi bi-plus-circle me-2"></i>
                  Add Another Product
                </button>
              </template>
            </section>

            <!-- REASON -->
            <section class="return-card mb-4">
              <div class="section-heading">
                <div class="heading-icon">
                  <i class="bi bi-chat-left-text"></i>
                </div>
                <div>
                  <h6 class="fw-bold mb-1">Return Reason</h6>
                  <p class="text-secondary small mb-0">
                    Record why the products are being returned.
                  </p>
                </div>
              </div>

              <div class="row g-3">
                <div class="col-12 col-md-6">
                  <label class="form-label">
                    Reason <span class="text-danger">*</span>
                  </label>
                  <select v-model="form.reason" class="form-select">
                    <option value="">Select reason</option>
                    <option value="damaged">Damaged Product</option>
                    <option value="defective">Defective Product</option>
                    <option value="wrong_product">Wrong Product Received</option>
                    <option value="excess">Excess Quantity</option>
                    <option value="quality">Quality Issue</option>
                    <option value="expired">Expired Product</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div class="col-12">
                  <label class="form-label">Additional Notes</label>
                  <textarea
                    v-model.trim="form.notes"
                    rows="3"
                    class="form-control"
                    placeholder="Describe the return details..."
                  ></textarea>
                </div>
              </div>
            </section>

            <!-- SETTLEMENT -->
            <section class="return-card">
              <div class="section-heading">
                <div class="heading-icon">
                  <i class="bi bi-wallet2"></i>
                </div>
                <div>
                  <h6 class="fw-bold mb-1">Supplier Settlement</h6>
                  <p class="text-secondary small mb-0">
                    Choose how the supplier will settle the returned amount.
                  </p>
                </div>
              </div>

              <div class="row g-3">
                <div class="col-12">
                  <label class="form-label">
                    Settlement Method <span class="text-danger">*</span>
                  </label>
                  <select v-model="form.settlementMethod" class="form-select">
                    <option value="cash">Cash / Money Refund</option>
                    <option value="adjust_due">Adjust Against Supplier Due</option>
                    <option value="other">Other Settlement</option>
                  </select>
                </div>

                <div class="col-12">
                  <div class="alert alert-info mb-0 small">
                    <i class="bi bi-info-circle me-1"></i>
                    The settlement amount will be calculated from the total return value.
                  </div>
                </div>
              </div>
            </section>
          </div>

          <!-- RIGHT SUMMARY -->
          <div class="col-12 col-xl-4">
            <div class="summary-card">
              <div class="summary-header">
                <div class="summary-icon">
                  <i class="bi bi-clipboard2-check"></i>
                </div>
                <div>
                  <h6 class="fw-bold mb-1">Return Summary</h6>
                  <small>Review before saving</small>
                </div>
              </div>

              <div class="summary-body">
                <div class="summary-row">
                  <span>Original Purchase</span>
                  <strong>{{ selectedPurchase?.purchase_no || 'Not selected' }}</strong>
                </div>

                <div class="summary-row">
                  <span>Supplier</span>
                  <strong>{{ selectedPurchase?.supplier?.name || '—' }}</strong>
                </div>

                <div class="summary-row">
                  <span>Products Selected</span>
                  <strong>{{ selectedItemCount }}</strong>
                </div>

                <div class="summary-row">
                  <span>Total Return Quantity</span>
                  <strong>{{ formatQuantity(totalReturnQuantity) }}</strong>
                </div>

                <div class="summary-divider"></div>

                <div class="summary-total">
                  <span>Total Return Value</span>
                  <strong>{{ money(returnTotal) }}</strong>
                </div>

                <div class="settlement-box">
                  <div>
                    <span>Settlement Method</span>
                    <strong>{{ settlementLabel }}</strong>
                  </div>
                  <div>
                    <span>Settlement Amount</span>
                    <strong>{{ money(returnTotal) }}</strong>
                  </div>
                </div>

                <div class="summary-note">
                  <i class="bi bi-info-circle me-1"></i>
                  Stock and supplier ledger will be updated by the backend
                  after the return is saved successfully.
                </div>

                <button
                  type="button"
                  class="btn btn-primary w-100 mt-4 py-2"
                  @click="saveReturn"
                  :disabled="saving"
                >
                  <span v-if="saving" class="spinner-border spinner-border-sm me-1"></span>
                  <i v-else class="bi bi-check2-circle me-2"></i>
                  {{ saving ? 'Saving...' : 'Save Return' }}
                </button>

                <button
                  type="button"
                  class="btn btn-light border w-100 mt-2 py-2"
                  @click="goBack"
                  :disabled="saving"
                >
                  Cancel
                </button>
              </div>
            </div>

            <div class="help-card mt-4">
              <div class="d-flex gap-3">
                <div class="help-icon">
                  <i class="bi bi-lightbulb"></i>
                </div>
                <div>
                  <h6 class="fw-bold mb-2">Important</h6>
                  <p class="text-secondary small mb-0">
                    You cannot return more than the quantity originally
                    purchased, minus any previously recorded returns.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- SUCCESS RESULT -->
        <div v-if="savedReturn" class="saved-overlay">
          <div class="saved-modal">
            <div class="saved-icon">
              <i class="bi bi-check-lg"></i>
            </div>

            <h5 class="fw-bold mb-2">Purchase Return Saved!</h5>
            <p class="text-secondary mb-4">
              The return has been successfully saved to the database.
            </p>

            <div class="saved-details">
              <div>
                <span>Return No.</span>
                <strong>{{ savedReturn.return_no }}</strong>
              </div>
              <div>
                <span>Original Purchase</span>
                <strong>{{ savedReturn.purchase?.purchase_no || selectedPurchase?.purchase_no || '—' }}</strong>
              </div>
              <div>
                <span>Supplier</span>
                <strong>{{ savedReturn.supplier?.name || selectedPurchase?.supplier?.name || '—' }}</strong>
              </div>
              <div>
                <span>Return Value</span>
                <strong>{{ money(savedReturn.grand_total) }}</strong>
              </div>
              <div>
                <span>Settlement</span>
                <strong>{{ settlementLabel }}</strong>
              </div>
            </div>

            <div class="d-flex flex-wrap gap-2 mt-4">
              <button class="btn btn-primary flex-fill" @click="startNewReturn">
                <i class="bi bi-plus-lg me-1"></i>
                New Return
              </button>
              <button class="btn btn-light border flex-fill" @click="closeSavedReturn">
                Close
              </button>
            </div>
          </div>
        </div>

      </div>
    </main>
  </div>
</template>

<script setup>
import { computed, reactive, ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import SidebarMenuView from './SidebarMenuView.vue'
import api from '../services/api'

const router = useRouter()

const purchases = ref([])
const loadingPurchases = ref(false)
const loadingItems = ref(false)
const saving = ref(false)

const savedReturn = ref(null)

const notice = reactive({
  message: '',
  type: 'success'
})

function today() {
  const date = new Date()
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function createItem() {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    purchaseItemId: '',
    quantity: 1
  }
}

function createForm() {
  return {
    returnDate: today(),
    purchaseId: '',
    items: [createItem()],
    reason: '',
    notes: '',
    settlementMethod: 'cash'
  }
}

const form = reactive(createForm())

const selectedPurchase = computed(() => {
  return purchases.value.find(
    purchase => String(purchase.id) === String(form.purchaseId)
  ) || null
})

function selectedPurchaseItem(item) {
  if (!selectedPurchase.value) return null

  return selectedPurchase.value.items?.find(
    product => String(product.purchase_item_id) === String(item.purchaseItemId)
  ) || null
}

function availablePurchaseItems(item) {
  if (!selectedPurchase.value) return []

  const selectedIds = form.items
    .filter(other => other.id !== item.id && other.purchaseItemId)
    .map(other => String(other.purchaseItemId))

  return (selectedPurchase.value.items || []).filter(product => {
    const remaining = Number(product.returnable_quantity ?? 0)

    return remaining > 0 &&
      !selectedIds.includes(String(product.purchase_item_id))
  })
}

function returnableQuantity(item) {
  const product = selectedPurchaseItem(item)

  if (!product) return 0

  return Math.max(0, Number(product.returnable_quantity || 0))
}

function onPurchaseChange() {
  form.items = [createItem()]
  notice.message = ''
  savedReturn.value = null

  if (form.purchaseId) {
    loadPurchaseDetails()
  }
}

async function loadPurchaseDetails() {
  if (!form.purchaseId) return

  loadingItems.value = true

  try {
    const response = await api.get('/purchase-returns/purchases')
    const list = response.data?.data || []

    const purchase = list.find(
      item => String(item.id) === String(form.purchaseId)
    )

    if (!purchase) {
      throw new Error('The selected purchase is no longer available for return.')
    }

    const index = purchases.value.findIndex(
      item => String(item.id) === String(purchase.id)
    )

    if (index !== -1) {
      purchases.value[index] = purchase
    }

    notice.message = ''
  } catch (error) {
    notice.type = 'error'
    notice.message = getErrorMessage(error)
  } finally {
    loadingItems.value = false
  }
}

function onReturnProductChange(item) {
  const product = selectedPurchaseItem(item)

  if (!product) {
    item.quantity = 1
    return
  }

  item.quantity = Math.min(1, returnableQuantity(item)) || 1
  notice.message = ''
}

function addItem() {
  if (!selectedPurchase.value) {
    showError('Please select an original purchase first.')
    return
  }

  const selectable = availablePurchaseItems(createItem())

  if (!selectable.length) {
    showError('No other returnable products are available in this purchase.')
    return
  }

  form.items.push(createItem())
  notice.message = ''
}

function removeItem(index) {
  if (form.items.length <= 1) return

  form.items.splice(index, 1)
  notice.message = ''
}

function nonNegative(value) {
  const number = Number(value)
  return Number.isFinite(number) ? Math.max(0, number) : 0
}

function money(value) {
  return `৳ ${nonNegative(value).toLocaleString('en-BD', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`
}

function formatQuantity(value) {
  return nonNegative(value).toLocaleString('en-BD', {
    maximumFractionDigits: 3
  })
}

function itemTotal(item) {
  const product = selectedPurchaseItem(item)

  if (!product) return 0

  return nonNegative(item.quantity) * nonNegative(product.purchase_price)
}

const selectedItemCount = computed(() => {
  return form.items.filter(item => selectedPurchaseItem(item)).length
})

const totalReturnQuantity = computed(() => {
  return form.items.reduce((sum, item) => {
    if (!selectedPurchaseItem(item)) return sum

    return sum + nonNegative(item.quantity)
  }, 0)
})

const returnTotal = computed(() => {
  return form.items.reduce((sum, item) => sum + itemTotal(item), 0)
})

const settlementLabel = computed(() => {
  const labels = {
    cash: 'Cash / Money Refund',
    adjust_due: 'Supplier Due Adjustment',
    other: 'Other Settlement'
  }

  return labels[form.settlementMethod] || 'Not selected'
})

function showError(message) {
  notice.type = 'error'
  notice.message = message
}

function validateReturn() {
  if (!form.returnDate) {
    showError('Please select the return date.')
    return false
  }

  if (!selectedPurchase.value) {
    showError('Please select the original purchase.')
    return false
  }

  if (!form.reason) {
    showError('Please select a return reason.')
    return false
  }

  if (!form.settlementMethod) {
    showError('Please select a settlement method.')
    return false
  }

  const selectedItems = form.items.filter(item => item.purchaseItemId)

  if (!selectedItems.length) {
    showError('Please select at least one product to return.')
    return false
  }

  for (const item of selectedItems) {
    const product = selectedPurchaseItem(item)

    if (!product) {
      showError('A selected product does not belong to this purchase.')
      return false
    }

    if (!Number.isFinite(Number(item.quantity)) || Number(item.quantity) <= 0) {
      showError(`Enter a valid return quantity for ${product.product_name}.`)
      return false
    }

    if (Number(item.quantity) > returnableQuantity(item)) {
      showError(`Return quantity for ${product.product_name} exceeds the available returnable quantity.`)
      return false
    }
  }

  if (returnTotal.value <= 0) {
    showError('The return value must be greater than zero.')
    return false
  }

  return true
}

function getErrorMessage(error) {
  const data = error.response?.data

  if (data?.errors) {
    const firstError = Object.values(data.errors).flat()[0]

    if (firstError) return firstError
  }

  return data?.message ||
    error.message ||
    'Something went wrong. Please try again.'
}

async function loadPurchases() {
  loadingPurchases.value = true

  try {
    const response = await api.get('/purchase-returns/purchases')

    purchases.value = response.data?.data || []
  } catch (error) {
    showError(getErrorMessage(error))
  } finally {
    loadingPurchases.value = false
  }
}

async function saveReturn() {
  notice.message = ''

  if (saving.value) return

  if (!validateReturn()) return

  const payload = {
    purchase_id: Number(form.purchaseId),
    return_date: form.returnDate,
    settlement_method: form.settlementMethod,
    reason: form.reason,
    notes: form.notes || null,
    items: form.items
      .filter(item => item.purchaseItemId)
      .map(item => ({
        purchase_item_id: Number(item.purchaseItemId),
        quantity: Number(item.quantity)
      }))
  }

  saving.value = true

  try {
    const response = await api.post('/purchase-returns', payload)

    savedReturn.value = response.data?.data || null

    notice.type = 'success'
    notice.message = response.data?.message || 'Purchase return saved successfully.'

    // Reload purchases so returned quantities are refreshed.
    await loadPurchases()
  } catch (error) {
    showError(getErrorMessage(error))
  } finally {
    saving.value = false
  }
}

function resetForm() {
  Object.assign(form, createForm())
  notice.message = ''
  notice.type = 'success'
  savedReturn.value = null
}

function startNewReturn() {
  resetForm()
}

function closeSavedReturn() {
  savedReturn.value = null
}

function goBack() {
  if (window.history.length > 1) {
    router.back()
  } else {
    router.push('/purchases')
  }
}

onMounted(() => {
  loadPurchases()
})
</script>

<style scoped>
.return-layout {
  display: flex;
  min-height: 100vh;
  background: #f5f7fb;
}

.return-main {
  flex: 1;
  min-width: 0;
}

.return-card,
.summary-card,
.help-card {
  background: #fff;
  border: 1px solid #e8edf4;
  border-radius: 14px;
  box-shadow: 0 3px 14px rgba(30, 45, 75, 0.035);
}

.return-card {
  padding: 24px;
}

.section-heading {
  display: flex;
  align-items: center;
  gap: 13px;
  margin-bottom: 24px;
}

.heading-icon,
.summary-icon,
.help-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  border-radius: 11px;
}

.heading-icon {
  width: 44px;
  height: 44px;
  background: #edf4ff;
  color: #2563eb;
  font-size: 20px;
}

.form-label {
  font-size: 13px;
  font-weight: 600;
  color: #344054;
  margin-bottom: 8px;
}

.form-control,
.form-select,
.input-group-text {
  min-height: 43px;
  border-color: #dfe5ee;
  border-radius: 8px;
  font-size: 14px;
}

.form-control:focus,
.form-select:focus {
  border-color: #86aefb;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.09);
}

.input-group .input-group-text {
  border-radius: 8px 0 0 8px;
  background: #f8fafc;
}

.input-group .form-control {
  border-radius: 0 8px 8px 0;
}

.back-btn {
  width: 38px;
  height: 38px;
  display: inline-flex;
  justify-content: center;
  align-items: center;
  border-radius: 9px;
}

.return-item {
  padding: 20px;
  margin-bottom: 16px;
  border: 1px solid #e5eaf2;
  border-radius: 12px;
  background: #fbfcfe;
}

.item-number {
  display: inline-flex;
  align-items: center;
  padding: 5px 11px;
  border-radius: 6px;
  background: #edf4ff;
  color: #245cc5;
  font-size: 12px;
  font-weight: 700;
}

.item-subtotal {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 14px;
  border-radius: 8px;
  background: #f1f5f9;
  font-size: 13px;
}

.item-subtotal strong {
  color: #1d2939;
  font-size: 15px;
}

.empty-state {
  padding: 40px 20px;
  text-align: center;
  border: 1px dashed #d5deeb;
  border-radius: 12px;
  background: #fbfcfe;
}

.empty-state > i {
  font-size: 35px;
  color: #94a3b8;
}

.summary-card {
  position: sticky;
  top: 20px;
  overflow: hidden;
}

.summary-header {
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 22px;
  background: #f8faff;
  border-bottom: 1px solid #e9edf5;
}

.summary-icon {
  width: 44px;
  height: 44px;
  background: #e7efff;
  color: #245cc5;
  font-size: 20px;
}

.summary-header small {
  color: #667085;
}

.summary-body {
  padding: 22px;
}

.summary-row,
.summary-total,
.settlement-box > div {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.summary-row {
  padding: 10px 0;
  font-size: 13px;
  color: #667085;
}

.summary-row strong {
  color: #344054;
  font-size: 13px;
  text-align: right;
  overflow-wrap: anywhere;
}

.summary-divider {
  border-top: 1px dashed #d7deea;
  margin: 13px 0;
}

.summary-total {
  font-size: 14px;
  font-weight: 600;
}

.summary-total strong {
  color: #245cc5;
  font-size: 22px;
}

.settlement-box {
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin-top: 22px;
  padding: 15px;
  background: #f8fafc;
  border: 1px solid #e9edf5;
  border-radius: 10px;
}

.settlement-box > div {
  font-size: 12px;
}

.settlement-box span {
  color: #667085;
}

.settlement-box strong {
  text-align: right;
  font-size: 13px;
}

.summary-note {
  margin-top: 20px;
  padding: 12px;
  border-radius: 8px;
  background: #eff6ff;
  color: #475569;
  font-size: 12px;
  line-height: 1.6;
}

.help-card {
  padding: 20px;
}

.help-icon {
  width: 40px;
  height: 40px;
  background: #fff7e6;
  color: #c47b09;
  font-size: 19px;
}

.saved-overlay {
  position: fixed;
  inset: 0;
  z-index: 1055;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: rgba(16, 24, 40, 0.52);
}

.saved-modal {
  width: 100%;
  max-width: 470px;
  padding: 28px;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 20px 70px rgba(0, 0, 0, 0.2);
  text-align: center;
}

.saved-icon {
  width: 56px;
  height: 56px;
  margin: 0 auto 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: #dcfce7;
  color: #15803d;
  font-size: 28px;
}

.saved-details {
  padding: 15px;
  border: 1px solid #e5eaf2;
  border-radius: 10px;
  text-align: left;
}

.saved-details > div {
  display: flex;
  justify-content: space-between;
  gap: 14px;
  padding: 8px 0;
  font-size: 13px;
}

.saved-details > div + div {
  border-top: 1px solid #f0f2f6;
}

.saved-details span {
  color: #667085;
}

.saved-details strong {
  text-align: right;
  overflow-wrap: anywhere;
}

@media (max-width: 1199.98px) {
  .summary-card {
    position: static;
  }
}

@media (max-width: 767.98px) {
  .return-layout {
    display: block;
  }

  .return-card {
    padding: 17px;
  }

  .summary-body,
  .summary-header {
    padding: 18px;
  }

  .return-item {
    padding: 14px;
  }
}

@media (max-width: 480px) {
  .return-card {
    padding: 14px;
  }

  .section-heading {
    gap: 10px;
  }

  .heading-icon {
    width: 38px;
    height: 38px;
    font-size: 17px;
  }

  .section-heading h6 {
    font-size: 14px;
  }

  .saved-modal {
    padding: 20px;
  }
}
</style>
