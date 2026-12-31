<template>
  <div class="app-layout">
    <SidebarMenuView />
  <div class="product-layout">
    <main class="product-main">
      <div class="container-fluid py-4 px-3 px-lg-4">

        <!-- Header -->
        <div class="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
          <div>
            <h4 class="fw-bold mb-1">Sales Return Details</h4>
            <p class="text-muted mb-0">View complete return information.</p>
          </div>

          <div class="d-flex gap-2">
            <button class="btn btn-light border" @click="goBack">
              <i class="bi bi-arrow-left me-2"></i>Back
            </button>

            <button class="btn btn-primary" @click="printReturn" :disabled="!returnData">
              <i class="bi bi-printer me-2"></i>Print
            </button>
          </div>
        </div>

        <!-- Loading -->
        <div v-if="loading" class="card border-0 shadow-sm">
          <div class="card-body text-center py-5">
            <div class="spinner-border text-primary"></div>
            <p class="text-muted mt-2 mb-0">Loading return details...</p>
          </div>
        </div>

        <!-- Error -->
        <div v-else-if="error" class="alert alert-danger">
          {{ error }}
        </div>

        <template v-else-if="returnData">

          <!-- Return Header -->
          <div class="card border-0 shadow-sm mb-4">
            <div class="card-body p-4">
              <div class="row g-4">

                <div class="col-md-3">
                  <small class="text-muted d-block mb-1">Return Number</small>
                  <h5 class="fw-bold text-primary mb-0">
                    {{ returnData.return_no }}
                  </h5>
                </div>

                <div class="col-md-3">
                  <small class="text-muted d-block mb-1">Original Invoice</small>
                  <h6 class="fw-bold mb-0">
                    {{ returnData.sale?.invoice_no || 'N/A' }}
                  </h6>
                </div>

                <div class="col-md-3">
                  <small class="text-muted d-block mb-1">Return Date</small>
                  <h6 class="fw-bold mb-0">
                    {{ formatDate(returnData.return_date) }}
                  </h6>
                </div>

                <div class="col-md-3">
                  <small class="text-muted d-block mb-1">Status</small>
                  <span
                    class="badge"
                    :class="returnData.status === 'completed'
                      ? 'bg-success-subtle text-success'
                      : 'bg-danger-subtle text-danger'"
                  >
                    {{ returnData.status }}
                  </span>
                </div>

              </div>
            </div>
          </div>

          <!-- Customer Information -->
          <div class="card border-0 shadow-sm mb-4">
            <div class="card-header bg-white py-3">
              <h6 class="fw-bold mb-0">Customer Information</h6>
            </div>

            <div class="card-body">
              <div class="row g-3">

                <div class="col-md-4">
                  <small class="text-muted d-block">Customer Name</small>
                  <strong>
                    {{ returnData.customer?.name || 'Walk-in Customer' }}
                  </strong>
                </div>

                <div class="col-md-4">
                  <small class="text-muted d-block">Phone</small>
                  <strong>
                    {{ returnData.customer?.phone || 'N/A' }}
                  </strong>
                </div>

                <div class="col-md-4">
                  <small class="text-muted d-block">Refund Method</small>
                  <strong>{{ methodLabel(returnData.refund_method) }}</strong>
                </div>

              </div>
            </div>
          </div>

          <!-- Returned Products -->
          <div class="card border-0 shadow-sm mb-4">
            <div class="card-header bg-white py-3">
              <h6 class="fw-bold mb-0">Returned Products</h6>
            </div>

            <div class="table-responsive">
              <table class="table table-hover align-middle mb-0">
                <thead class="table-light">
                  <tr>
                    <th class="ps-3">Product</th>
                    <th>SKU</th>
                    <th>Variant</th>
                    <th>Condition</th>
                    <th>Quantity</th>
                    <th>Unit Price</th>
                    <th>Discount</th>
                    <th class="text-end">Total</th>
                  </tr>
                </thead>

                <tbody>
                  <tr v-for="item in returnData.items" :key="item.id">
                    <td class="ps-3 fw-semibold">
                      {{ item.product_name }}
                    </td>

                    <td>{{ item.sku || 'N/A' }}</td>

                    <td>{{ item.variant_name || 'N/A' }}</td>

                    <td>
                      <span
                        class="badge"
                        :class="item.condition === 'good'
                          ? 'bg-success-subtle text-success'
                          : 'bg-danger-subtle text-danger'"
                      >
                        {{ item.condition }}
                      </span>
                    </td>

                    <td>{{ item.quantity }}</td>

                    <td>{{ money(item.unit_price) }}</td>

                    <td>{{ money(item.discount) }}</td>

                    <td class="text-end fw-semibold">
                      {{ money(item.total) }}
                    </td>
                  </tr>

                  <tr v-if="!returnData.items?.length">
                    <td colspan="8" class="text-center py-4 text-muted">
                      No return items found.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- Calculation -->
          <div class="row g-4">

            <div class="col-lg-7">
              <div class="card border-0 shadow-sm h-100">
                <div class="card-header bg-white py-3">
                  <h6 class="fw-bold mb-0">Return Information</h6>
                </div>

                <div class="card-body">

                  <div class="mb-3">
                    <small class="text-muted d-block mb-1">Return Reason</small>
                    <p class="mb-0">
                      {{ returnData.reason || 'No reason provided' }}
                    </p>
                  </div>

                  <div>
                    <small class="text-muted d-block mb-1">Notes</small>
                    <p class="mb-0">
                      {{ returnData.notes || 'No additional notes' }}
                    </p>
                  </div>

                </div>
              </div>
            </div>

            <div class="col-lg-5">
              <div class="card border-0 shadow-sm">
                <div class="card-header bg-white py-3">
                  <h6 class="fw-bold mb-0">Refund Summary</h6>
                </div>

                <div class="card-body">

                  <div class="calculation-row">
                    <span>Return Subtotal</span>
                    <strong>{{ money(returnData.subtotal) }}</strong>
                  </div>

                  <div class="calculation-row">
                    <span>Discount</span>
                    <strong class="text-danger">
                      - {{ money(returnData.discount) }}
                    </strong>
                  </div>

                  <div class="calculation-row border-top pt-3 mt-2">
                    <span class="fw-semibold">Return Amount</span>
                    <strong class="fs-5">
                      {{ money(returnData.total_refund) }}
                    </strong>
                  </div>

                  <div class="calculation-row mt-3">
                    <span>Due Adjustment</span>
                    <strong class="text-warning">
                      {{ money(returnData.due_adjusted) }}
                    </strong>
                  </div>

                  <div class="calculation-row border-top pt-3 mt-2">
                    <span class="fw-semibold">Refund Paid</span>
                    <strong class="fs-4 text-success">
                      {{ money(returnData.refund_paid) }}
                    </strong>
                  </div>

                  <div class="alert alert-success mt-3 mb-0">
                    <strong>Payment Method:</strong>
                    {{ methodLabel(returnData.refund_method) }}
                  </div>

                </div>
              </div>
            </div>

          </div>

        </template>

      </div>
    </main>
  </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import api from '@/services/api'
import SidebarMenuView from './SidebarMenuView.vue'
const route = useRoute()
const router = useRouter()

const returnData = ref(null)
const loading = ref(false)
const error = ref('')

const money = (value) => {
  return '৳' + Number(value || 0).toLocaleString('en-BD', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })
}

const formatDate = (date) => {
  if (!date) return 'N/A'

  return new Date(date).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })
}

const methodLabel = (method) => {
  const methods = {
    cash: 'Cash',
    bkash: 'bKash',
    nagad: 'Nagad',
    store_credit: 'Store Credit'
  }

  return methods[method] || method || 'N/A'
}

const fetchReturn = async () => {
  loading.value = true
  error.value = ''

  try {
    const response = await api.get(`/sales-returns/${route.params.id}`)

    returnData.value = response.data.return

  } catch (err) {
    error.value =
      err.response?.data?.message || 'Failed to load return details.'

  } finally {
    loading.value = false
  }
}

const goBack = () => {
  router.push('/sales-returns')
}

const printReturn = () => {
  window.print()
}

onMounted(() => {
  fetchReturn()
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
.product-layout {
  min-height: 100vh;
  background: #f6f8fb;
  width:100%;
}

.product-main {
  min-width: 0;
  widows: 100%;
}

.card {
  border-radius: 12px;
}

.table {
  font-size: 13px;
}

.table th {
  font-size: 12px;
  font-weight: 600;
  color: #596579;
  white-space: nowrap;
  padding: 14px 12px;
}

.table td {
  padding: 13px 12px;
  white-space: nowrap;
}

.calculation-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 13px;
  font-size: 14px;
}

.calculation-row span {
  color: #647084;
}

@media (max-width: 991px) {
  .product-main {
    margin-left: 0;
  }
}

@media print {
  .product-main {
    margin-left: 0 !important;
  }

  button {
    display: none !important;
  }

  body {
    background: white !important;
  }

  .card {
    box-shadow: none !important;
    border: 1px solid #ddd !important;
  }
}
</style>