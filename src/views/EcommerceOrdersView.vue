
<template>
  <div class="ecommerce-orders-layout">

    <!-- SIDEBAR -->
    <aside class="sidebar">
      <SidebarMenuView />
    </aside>

    <!-- MAIN CONTENT -->
    <main class="ecommerce-orders-page">

      <!-- PAGE HEADER -->
      <div class="page-header">
        <div>
          <h2>E-commerce Orders</h2>
          <p>Manage customer orders from Bastro Kutir website.</p>
        </div>

        <button class="refresh-btn" @click="fetchOrders" :disabled="loading">
          <i class="bi bi-arrow-clockwise"></i>
          Refresh
        </button>
      </div>

      <!-- ORDER STATS -->
      <div class="order-stats">
        <div class="stat-card">
          <span>Total Orders</span>
          <h3>{{ orders.length }}</h3>
        </div>

        <div class="stat-card pending">
          <span>Pending</span>
          <h3>{{ countStatus('pending') }}</h3>
        </div>

        <div class="stat-card confirmed">
          <span>Confirmed</span>
          <h3>{{ countStatus('confirmed') }}</h3>
        </div>

        <div class="stat-card delivered">
          <span>Delivered</span>
          <h3>{{ countStatus('delivered') }}</h3>
        </div>
      </div>

      <!-- ORDERS TABLE -->
      <div class="orders-card">

        <div class="orders-toolbar">
          <h4>All Orders</h4>

          <div class="filters">
            <input
              v-model="search"
              type="text"
              placeholder="Search order / customer / phone..."
            />

            <select v-model="statusFilter">
              <option value="">All Status</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="processing">Processing</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        <!-- LOADING -->
        <div v-if="loading" class="loading-state">
          <i class="bi bi-arrow-repeat"></i>
          Loading orders...
        </div>

        <!-- ERROR -->
        <div v-else-if="error" class="error-state">
          {{ error }}
          <button @click="fetchOrders">Try Again</button>
        </div>

        <!-- EMPTY -->
        <div v-else-if="filteredOrders.length === 0" class="empty-state">
          <i class="bi bi-inbox"></i>
          <h4>No Orders Found</h4>
          <p>Customer orders will appear here.</p>
        </div>

        <!-- TABLE -->
        <template v-else>

          <div class="table-responsive">
            <table>
              <thead>
                <tr>
                  <th>Order Number</th>
                  <th>Customer</th>
                  <th>Phone</th>
                  <th>Date</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                <tr v-for="order in paginatedOrders" :key="order.id">

                  <td>
                    <strong>{{ order.order_number }}</strong>
                  </td>

                  <td>{{ order.customer_name }}</td>

                  <td>{{ order.phone }}</td>

                  <td>{{ formatDate(order.created_at) }}</td>

                  <td>{{ order.items?.length || 0 }}</td>

                  <td class="amount">
                    ৳{{ Number(order.total_amount).toLocaleString() }}
                  </td>

                  <td>
                    <span
                      class="payment-status"
                      :class="order.payment_status"
                    >
                      {{ order.payment_status }}
                    </span>
                  </td>

                  <td>
                    <span
                      class="status-badge"
                      :class="order.order_status"
                    >
                      {{ order.order_status }}
                    </span>
                  </td>

                  <td>
                    <button
                      class="view-btn"
                      @click="openOrderDetails(order)"
                    >
                      <i class="bi bi-eye"></i>
                      View
                    </button>
                  </td>

                </tr>
              </tbody>
            </table>
          </div>

          <!-- PAGINATION -->
          <div class="pagination-wrapper">

            <div class="pagination-info">
              Showing
              <strong>{{ startItem }}</strong>
              to
              <strong>{{ endItem }}</strong>
              of
              <strong>{{ filteredOrders.length }}</strong>
              orders
            </div>

            <div class="pagination">

              <button
                class="page-btn"
                :disabled="currentPage === 1"
                @click="currentPage--"
              >
                <i class="bi bi-chevron-left"></i>
                Previous
              </button>

              <button
                v-for="page in visiblePages"
                :key="page"
                class="page-number"
                :class="{ active: currentPage === page }"
                @click="currentPage = page"
              >
                {{ page }}
              </button>

              <button
                class="page-btn"
                :disabled="currentPage === totalPages"
                @click="currentPage++"
              >
                Next
                <i class="bi bi-chevron-right"></i>
              </button>

            </div>
          </div>

        </template>
      </div>

      <!-- ORDER DETAILS MODAL -->
      <div
        v-if="selectedOrder"
        class="modal-overlay"
        @click.self="closeModal"
      >

        <div class="order-modal">

          <!-- MODAL HEADER -->
          <div class="modal-header">
            <div>
              <h3>Order Details</h3>
              <p>{{ selectedOrder.order_number }}</p>
            </div>

            <button
              class="close-btn"
              @click="closeModal"
              :disabled="actionLoading"
            >
              &times;
            </button>
          </div>

          <!-- MODAL BODY -->
          <div class="modal-body">

            <div class="detail-grid">

              <div>
                <small>Customer Name</small>
                <strong>{{ selectedOrder.customer_name }}</strong>
              </div>

              <div>
                <small>Phone</small>
                <strong>{{ selectedOrder.phone }}</strong>
              </div>

              <div>
                <small>Email</small>
                <strong>{{ selectedOrder.email || 'N/A' }}</strong>
              </div>

              <div>
                <small>Payment Method</small>
                <strong>{{ selectedOrder.payment_method }}</strong>
              </div>

              <div>
                <small>Payment Status</small>
                <strong
                  class="payment-detail"
                  :class="selectedOrder.payment_status"
                >
                  {{ selectedOrder.payment_status }}
                </strong>
              </div>

              <div>
                <small>Order Date</small>
                <strong>{{ formatDate(selectedOrder.created_at) }}</strong>
              </div>

            </div>

            <!-- ADDRESS -->
            <div class="address-box">
              <small>Delivery Address</small>
              <p>{{ selectedOrder.shipping_address }}</p>
            </div>

            <!-- PRODUCTS -->
            <h4>Ordered Products</h4>

            <div
              v-for="item in selectedOrder.items"
              :key="item.id"
              class="modal-product"
            >

              <div>
                <strong>{{ item.product_name }}</strong>

                <p>
                  {{ item.variant_name || 'Default Variant' }}
                  <span v-if="item.sku"> | SKU: {{ item.sku }}</span>
                </p>

                <small>
                  ৳{{ Number(item.unit_price).toLocaleString() }}
                  × {{ item.quantity }}
                </small>
              </div>

              <strong>
                ৳{{ Number(item.total).toLocaleString() }}
              </strong>

            </div>

            <!-- TOTALS -->
            <div class="modal-total">
              <span>Subtotal</span>
              <strong>
                ৳{{ Number(selectedOrder.subtotal).toLocaleString() }}
              </strong>
            </div>

            <div class="modal-total">
              <span>Discount</span>
              <strong>
                ৳{{ Number(selectedOrder.discount || 0).toLocaleString() }}
              </strong>
            </div>

            <div class="modal-total">
              <span>Shipping Charge</span>
              <strong>
                ৳{{ Number(selectedOrder.shipping_charge || 0).toLocaleString() }}
              </strong>
            </div>

            <div class="modal-total">
              <span>Grand Total</span>
              <strong class="grand-total">
                ৳{{ Number(selectedOrder.total_amount).toLocaleString() }}
              </strong>
            </div>

            <!-- NOTES -->
            <div class="address-box" v-if="selectedOrder.notes">
              <small>Order Notes</small>
              <p>{{ selectedOrder.notes }}</p>
            </div>

          </div>

          <!-- MODAL FOOTER -->
          <div class="modal-footer">

            <div class="footer-actions">

              <!-- POS RECEIPT DOWNLOAD -->
              <button
                class="download-btn pos-download-btn"
                @click="downloadInvoice('pos')"
                :disabled="actionLoading"
              >
                <i class="bi bi-receipt"></i>
                POS Receipt
              </button>

              <!-- A4 INVOICE DOWNLOAD -->
              <button
                class="download-btn a4-download-btn"
                @click="downloadInvoice('a4')"
                :disabled="actionLoading"
              >
                <i class="bi bi-file-earmark-pdf"></i>
                A4 Invoice
              </button>

              <span
                class="status-badge"
                :class="selectedOrder.order_status"
              >
                {{ selectedOrder.order_status }}
              </span>

              <!-- CONFIRM -->
              <button
                v-if="selectedOrder.order_status === 'pending'"
                class="confirm-btn"
                :disabled="actionLoading"
                @click="updateOrderStatus('confirm')"
              >
                <i class="bi bi-check-circle"></i>
                {{ actionLoading ? 'Processing...' : 'Confirm Order' }}
              </button>

              <!-- PROCESSING -->
              <button
                v-if="selectedOrder.order_status === 'confirmed'"
                class="processing-btn"
                :disabled="actionLoading"
                @click="updateOrderStatus('processing')"
              >
                <i class="bi bi-gear"></i>
                Processing
              </button>

              <!-- SHIPPED -->
              <button
                v-if="selectedOrder.order_status === 'processing'"
                class="shipped-btn"
                :disabled="actionLoading"
                @click="updateOrderStatus('shipped')"
              >
                <i class="bi bi-truck"></i>
                Shipped
              </button>

              <!-- DELIVERED -->
              <button
                v-if="selectedOrder.order_status === 'shipped'"
                class="delivered-btn"
                :disabled="actionLoading"
                @click="updateOrderStatus('delivered')"
              >
                <i class="bi bi-check2-circle"></i>
                Delivered
              </button>

              <!-- MARK AS PAID -->
              <button
                v-if="
                  selectedOrder.order_status === 'delivered' &&
                  selectedOrder.payment_method === 'cod' &&
                  selectedOrder.payment_status !== 'paid'
                "
                class="paid-btn"
                :disabled="actionLoading"
                @click="markAsPaid"
              >
                <i class="bi bi-cash-coin"></i>
                {{ actionLoading ? 'Processing...' : 'Mark as Paid' }}
              </button>

              <!-- ALREADY PAID -->
              <span
                v-if="
                  selectedOrder.payment_status === 'paid' &&
                  selectedOrder.payment_method === 'cod'
                "
                class="paid-label"
              >
                <i class="bi bi-check-circle-fill"></i>
                Payment Received
              </span>

              <!-- CANCEL -->
              <button
                v-if="['pending', 'confirmed'].includes(selectedOrder.order_status)"
                class="cancel-order-btn"
                :disabled="actionLoading"
                @click="updateOrderStatus('cancel')"
              >
                <i class="bi bi-x-circle"></i>
                Cancel Order
              </button>

              <!-- CLOSE -->
              <button
                class="close-modal-btn"
                :disabled="actionLoading"
                @click="closeModal"
              >
                Close
              </button>

            </div>

            <p v-if="actionError" class="action-error">
              {{ actionError }}
            </p>

            <p v-if="actionMessage" class="action-success">
              {{ actionMessage }}
            </p>

          </div>
        </div>
      </div>

    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import SidebarMenuView from './SidebarMenuView.vue'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL

const orders = ref([])
const loading = ref(false)
const error = ref('')

const search = ref('')
const statusFilter = ref('')

const selectedOrder = ref(null)

const actionLoading = ref(false)
const actionError = ref('')
const actionMessage = ref('')

// PAGINATION
const currentPage = ref(1)
const itemsPerPage = 10

const token =
  localStorage.getItem('shop_token') ||
  sessionStorage.getItem('shop_token')

// FILTER ORDERS
const filteredOrders = computed(() => {
  return orders.value.filter(order => {

    const keyword = search.value.toLowerCase().trim()

    const matchesSearch =
      !keyword ||
      order.order_number?.toLowerCase().includes(keyword) ||
      order.customer_name?.toLowerCase().includes(keyword) ||
      order.phone?.toLowerCase().includes(keyword)

    const matchesStatus =
      !statusFilter.value ||
      order.order_status === statusFilter.value

    return matchesSearch && matchesStatus
  })
})

// TOTAL PAGES
const totalPages = computed(() => {
  return Math.max(
    1,
    Math.ceil(filteredOrders.value.length / itemsPerPage)
  )
})

// PAGINATED ORDERS
const paginatedOrders = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage

  return filteredOrders.value.slice(
    start,
    start + itemsPerPage
  )
})

// START ITEM
const startItem = computed(() => {
  if (!filteredOrders.value.length) return 0

  return (currentPage.value - 1) * itemsPerPage + 1
})

// END ITEM
const endItem = computed(() => {
  return Math.min(
    currentPage.value * itemsPerPage,
    filteredOrders.value.length
  )
})

// VISIBLE PAGE NUMBERS
const visiblePages = computed(() => {
  const pages = []
  const total = totalPages.value

  let start = Math.max(1, currentPage.value - 2)
  let end = Math.min(total, currentPage.value + 2)

  if (end - start < 4) {
    if (start === 1) {
      end = Math.min(total, start + 4)
    } else {
      start = Math.max(1, end - 4)
    }
  }

  for (let i = start; i <= end; i++) {
    pages.push(i)
  }

  return pages
})

// RESET PAGINATION WHEN SEARCH/FILTER CHANGES
watch([search, statusFilter], () => {
  currentPage.value = 1
})

// KEEP CURRENT PAGE VALID
watch(totalPages, (total) => {
  if (currentPage.value > total) {
    currentPage.value = total
  }
})

// COUNT STATUS
function countStatus(status) {
  return orders.value.filter(
    order => order.order_status === status
  ).length
}

// FORMAT DATE
function formatDate(date) {
  if (!date) return 'N/A'

  return new Date(date).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })
}

// OPEN MODAL
function openOrderDetails(order) {
  selectedOrder.value = order
  actionError.value = ''
  actionMessage.value = ''
}

// CLOSE MODAL
function closeModal() {
  if (actionLoading.value) return

  selectedOrder.value = null
  actionError.value = ''
  actionMessage.value = ''
}

// FETCH ORDERS
async function fetchOrders() {
  loading.value = true
  error.value = ''

  try {
    const response = await fetch(
      `${API_BASE_URL}/orders`,
      {
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`
        }
      }
    )

    const result = await response.json()

    if (!response.ok) {
      throw new Error(
        result.message || 'Failed to load orders.'
      )
    }

    orders.value = Array.isArray(result.data)
      ? result.data
      : result.data?.data || []

    // UPDATE SELECTED ORDER
    if (selectedOrder.value) {
      const updatedOrder = orders.value.find(
        item => item.id === selectedOrder.value.id
      )

      if (updatedOrder) {
        selectedOrder.value = updatedOrder
      }
    }

  } catch (err) {
    console.error('Orders Error:', err)

    error.value =
      err.message || 'Unable to load orders.'

  } finally {
    loading.value = false
  }
}

// ------------------------------------------
// INVOICE DOWNLOAD / PRINT FUNCTIONS
// ------------------------------------------

// ESCAPE HTML TO PROTECT INVOICE CONTENT
function escapeInvoiceHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  })[char])
}

// FORMAT MONEY
function invoiceMoney(value) {
  return Number(value || 0).toLocaleString('en-BD', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })
}

// DOWNLOAD / PRINT INVOICE
function downloadInvoice(type) {
  const order = selectedOrder.value

  if (!order) return

  actionError.value = ''

  const isPOS = type === 'pos'
  const items = Array.isArray(order.items) ? order.items : []

  // A4 PRODUCT ROWS
  const productRows = items.map(item => `
    <tr>
      <td class="product-cell">
        <strong>${escapeInvoiceHtml(item.product_name)}</strong>
        <small>
          ${escapeInvoiceHtml(item.variant_name || 'Default Variant')}
          ${item.sku ? ` | SKU: ${escapeInvoiceHtml(item.sku)}` : ''}
        </small>
      </td>
      <td class="center">${escapeInvoiceHtml(item.quantity)}</td>
      <td class="right">৳${invoiceMoney(item.unit_price)}</td>
      <td class="right">৳${invoiceMoney(item.total)}</td>
    </tr>
  `).join('')

  // POS PRODUCT ROWS
  const productsPOS = items.map(item => `
    <div class="pos-product">
      <strong>${escapeInvoiceHtml(item.product_name)}</strong>

      <small>
        ${escapeInvoiceHtml(item.variant_name || 'Default Variant')}
        ${item.sku ? ` | SKU: ${escapeInvoiceHtml(item.sku)}` : ''}
      </small>

      <div class="pos-product-total">
        <span>
          ${escapeInvoiceHtml(item.quantity)}
          × ৳${invoiceMoney(item.unit_price)}
        </span>

        <strong>৳${invoiceMoney(item.total)}</strong>
      </div>
    </div>
  `).join('')

  // POS INVOICE
  const posInvoice = `
    <div class="pos-invoice">

      <div class="brand">BASTRO KUTIR</div>
      <div class="subtitle">ORDER INVOICE</div>

      <div class="divider"></div>

      <div class="info-line">
        <span>Order No:</span>
        <strong>${escapeInvoiceHtml(order.order_number)}</strong>
      </div>

      <div class="info-line">
        <span>Date:</span>
        <strong>${escapeInvoiceHtml(formatDate(order.created_at))}</strong>
      </div>

      <div class="divider"></div>

      <div class="customer">
        <strong>CUSTOMER DETAILS</strong>

        <p>${escapeInvoiceHtml(order.customer_name)}</p>
        <p>${escapeInvoiceHtml(order.phone)}</p>
        <p>${escapeInvoiceHtml(order.email || 'N/A')}</p>
        <p>${escapeInvoiceHtml(order.shipping_address || 'N/A')}</p>
      </div>

      <div class="divider"></div>

      <strong>ORDERED PRODUCTS</strong>

      ${productsPOS}

      <div class="divider"></div>

      <div class="total-line">
        <span>Subtotal</span>
        <strong>৳${invoiceMoney(order.subtotal)}</strong>
      </div>

      <div class="total-line">
        <span>Discount</span>
        <strong>৳${invoiceMoney(order.discount)}</strong>
      </div>

      <div class="total-line">
        <span>Shipping</span>
        <strong>৳${invoiceMoney(order.shipping_charge)}</strong>
      </div>

      <div class="divider"></div>

      <div class="grand-total">
        <span>GRAND TOTAL</span>
        <strong>৳${invoiceMoney(order.total_amount)}</strong>
      </div>

      <div class="divider"></div>

      <div class="payment-info">
        <p>Payment: ${escapeInvoiceHtml(order.payment_method)}</p>
        <p>Payment Status: ${escapeInvoiceHtml(order.payment_status)}</p>
        <p>Order Status: ${escapeInvoiceHtml(order.order_status)}</p>
      </div>

      ${order.notes ? `
        <div class="divider"></div>
        <p>
          <strong>Note:</strong>
          ${escapeInvoiceHtml(order.notes)}
        </p>
      ` : ''}

      <div class="divider"></div>

      <div class="thank-you">
        Thank you for shopping with us!
        <strong>BASTRO KUTIR</strong>
      </div>

    </div>
  `

  // A4 INVOICE
  const a4Invoice = `
    <div class="a4-invoice">

      <header class="a4-header">

        <div>
          <h1>BASTRO KUTIR</h1>
          <p>ORDER INVOICE</p>
        </div>

        <div class="invoice-label">
          <strong>INVOICE</strong>
          <span>${escapeInvoiceHtml(order.order_number)}</span>
          <span>${escapeInvoiceHtml(formatDate(order.created_at))}</span>
        </div>

      </header>

      <div class="a4-divider"></div>

      <section class="customer-grid">

        <div>
          <h3>BILL TO</h3>

          <strong>${escapeInvoiceHtml(order.customer_name)}</strong>

          <p>${escapeInvoiceHtml(order.phone)}</p>
          <p>${escapeInvoiceHtml(order.email || 'N/A')}</p>
        </div>

        <div>
          <h3>DELIVERY ADDRESS</h3>
          <p>${escapeInvoiceHtml(order.shipping_address || 'N/A')}</p>
        </div>

      </section>

      <section class="payment-grid">

        <div>
          <span>Payment Method</span>
          <strong>${escapeInvoiceHtml(order.payment_method)}</strong>
        </div>

        <div>
          <span>Payment Status</span>
          <strong>${escapeInvoiceHtml(order.payment_status)}</strong>
        </div>

        <div>
          <span>Order Status</span>
          <strong>${escapeInvoiceHtml(order.order_status)}</strong>
        </div>

      </section>

      <h3 class="section-heading">ORDERED PRODUCTS</h3>

      <table class="invoice-table">

        <thead>
          <tr>
            <th>Product</th>
            <th class="center">Qty</th>
            <th class="right">Unit Price</th>
            <th class="right">Total</th>
          </tr>
        </thead>

        <tbody>
          ${productRows}
        </tbody>

      </table>

      <div class="a4-totals">

        <div>
          <span>Subtotal</span>
          <strong>৳${invoiceMoney(order.subtotal)}</strong>
        </div>

        <div>
          <span>Discount</span>
          <strong>৳${invoiceMoney(order.discount)}</strong>
        </div>

        <div>
          <span>Shipping Charge</span>
          <strong>৳${invoiceMoney(order.shipping_charge)}</strong>
        </div>

        <div class="a4-grand-total">
          <span>Grand Total</span>
          <strong>৳${invoiceMoney(order.total_amount)}</strong>
        </div>

      </div>

      ${order.notes ? `
        <div class="a4-notes">
          <strong>Order Notes:</strong>
          <p>${escapeInvoiceHtml(order.notes)}</p>
        </div>
      ` : ''}

      <footer class="a4-footer">
        <strong>Thank you for shopping with Bastro Kutir!</strong>
        <p>We appreciate your trust and support.</p>
      </footer>

    </div>
  `

  // OPEN PRINT WINDOW
  const printWindow = window.open('', '_blank')

  if (!printWindow) {
    actionError.value =
      'Please allow pop-ups in your browser and try again.'
    return
  }

  const pageTitle = `Invoice-${order.order_number}`

  // WRITE INVOICE HTML
  printWindow.document.open()

  printWindow.document.write(`
    <!DOCTYPE html>
    <html lang="en">

    <head>
      <meta charset="UTF-8">

      <meta
        name="viewport"
        content="width=device-width, initial-scale=1.0"
      >

      <title>${escapeInvoiceHtml(pageTitle)}</title>

      <style>

        * {
          box-sizing: border-box;
        }

        body {
          margin: 0;
          padding: 0;
          font-family: Arial, Helvetica, sans-serif;
          color: #222;
          background: #fff;
          font-size: 13px;
        }

        /* POS RECEIPT */

        .pos-invoice {
          width: 100%;
          padding: 4px;
          font-size: 12px;
          overflow-wrap: anywhere;
        }

        .brand {
          text-align: center;
          font-size: 22px;
          font-weight: 800;
          letter-spacing: 1px;
        }

        .subtitle {
          text-align: center;
          font-size: 12px;
          margin-top: 5px;
        }

        .divider {
          border-top: 1px dashed #777;
          margin: 12px 0;
        }

        .info-line,
        .total-line,
        .pos-product-total,
        .grand-total {
          display: flex;
          justify-content: space-between;
          gap: 8px;
          margin: 7px 0;
        }

        .customer p {
          margin: 5px 0;
          overflow-wrap: anywhere;
        }

        .pos-product {
          padding: 9px 0;
          border-bottom: 1px dashed #ccc;
          break-inside: avoid;
        }

        .pos-product small {
          display: block;
          margin-top: 4px;
          overflow-wrap: anywhere;
        }

        .pos-product-total {
          margin-top: 7px;
        }

        .grand-total {
          font-size: 16px;
          font-weight: 800;
        }

        .payment-info p {
          margin: 5px 0;
          text-transform: capitalize;
        }

        .thank-you {
          text-align: center;
          margin-top: 20px;
          line-height: 1.8;
        }

        .thank-you strong {
          display: block;
        }

        /* A4 INVOICE */

        .a4-invoice {
          padding: 30px;
          min-height: 100%;
        }

        .a4-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 20px;
        }

        .a4-header h1 {
          font-size: 27px;
          margin: 0 0 7px;
          letter-spacing: 1px;
        }

        .a4-header p {
          color: #777;
          margin: 0;
          letter-spacing: 2px;
        }

        .invoice-label {
          display: flex;
          flex-direction: column;
          text-align: right;
          gap: 6px;
        }

        .invoice-label strong {
          font-size: 20px;
        }

        .a4-divider {
          border-top: 2px solid #333;
          margin: 25px 0;
        }

        .customer-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 25px;
          margin-bottom: 28px;
        }

        .customer-grid h3,
        .section-heading {
          font-size: 12px;
          letter-spacing: 1px;
          margin-bottom: 12px;
        }

        .customer-grid p {
          margin: 6px 0;
          overflow-wrap: anywhere;
        }

        .payment-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 15px;
          margin-bottom: 28px;
          padding: 15px;
          background: #f7f7f7;
          border-radius: 5px;
        }

        .payment-grid div {
          display: flex;
          flex-direction: column;
          gap: 7px;
          overflow-wrap: anywhere;
        }

        .payment-grid span {
          color: #777;
          font-size: 11px;
        }

        .invoice-table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 15px;
        }

        .invoice-table th {
          background: #f2f2f2;
          padding: 12px 9px;
          text-align: left;
          font-size: 11px;
        }

        .invoice-table td {
          padding: 13px 9px;
          border-bottom: 1px solid #e5e5e5;
          vertical-align: top;
        }

        .invoice-table .product-cell small {
          display: block;
          color: #777;
          margin-top: 5px;
          overflow-wrap: anywhere;
        }

        .center {
          text-align: center !important;
        }

        .right {
          text-align: right !important;
        }

        .a4-totals {
          width: 300px;
          max-width: 100%;
          margin: 25px 0 0 auto;
        }

        .a4-totals div {
          display: flex;
          justify-content: space-between;
          gap: 15px;
          padding: 8px 0;
          border-bottom: 1px solid #eee;
        }

        .a4-grand-total {
          font-size: 17px;
          font-weight: 800;
          border-bottom: 2px solid #333 !important;
        }

        .a4-notes {
          margin-top: 30px;
          padding: 14px;
          background: #f7f7f7;
        }

        .a4-notes p {
          margin-bottom: 0;
        }

        .a4-footer {
          text-align: center;
          margin-top: 70px;
          padding-top: 20px;
          border-top: 1px solid #ddd;
        }

        .a4-footer p {
          color: #777;
        }

        /* PAGE SETTINGS */

        @page {
          size: ${isPOS ? '80mm auto' : 'A4'};
          margin: ${isPOS ? '3mm' : '12mm'};
        }

        @media print {

          body {
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }

          .pos-invoice {
            width: 100%;
          }

          .a4-invoice {
            padding: 0;
          }

          .pos-product,
          .invoice-table tr {
            break-inside: avoid;
          }

        }

      </style>

    </head>

    <body>

      ${isPOS ? posInvoice : a4Invoice}

      <script>
        window.onload = function() {
          setTimeout(function() {
            window.focus();
            window.print();
          }, 500);
        };

        window.onafterprint = function() {
          window.close();
        };
      <\/script>

    </body>
    </html>
  `)

  printWindow.document.close()
}

// ------------------------------------------
// WHATSAPP MESSAGE FUNCTIONS
// ------------------------------------------

// CONVERT BANGLADESHI PHONE NUMBER
function formatWhatsAppNumber(phone) {
  let number = String(phone || '').replace(/\D/g, '')

  // 00880XXXXXXXXXX -> 880XXXXXXXXXX
  if (number.startsWith('00880')) {
    number = number.substring(2)
  }

  // 01XXXXXXXXX -> 8801XXXXXXXXX
  else if (number.startsWith('0')) {
    number = '88' + number
  }

  // 1XXXXXXXXX -> 8801XXXXXXXXX
  else if (number.startsWith('1') && number.length === 10) {
    number = '880' + number
  }

  // Already has Bangladesh country code
  if (number.startsWith('880') && number.length >= 13) {
    return number
  }

  return number
}

// CREATE WHATSAPP MESSAGE
function createWhatsAppMessage(order, action) {
  const customerName = order.customer_name || 'প্রিয় গ্রাহক'
  const orderNumber = order.order_number || 'N/A'

  const totalAmount = Number(
    order.total_amount || 0
  ).toLocaleString('en-BD')

  const messages = {

    confirm:
`আসসালামু আলাইকুম ${customerName},

Bastro Kutir থেকে আপনাকে ধন্যবাদ।

আপনার অর্ডারটি সফলভাবে নিশ্চিত করা হয়েছে।

অর্ডার নম্বর: ${orderNumber}
মোট মূল্য: ৳${totalAmount}

আমরা খুব শীঘ্রই আপনার অর্ডারটি প্রস্তুত করার কাজ শুরু করব।

আমাদের সাথে থাকার জন্য ধন্যবাদ।
Bastro Kutir`,

    processing:
`আসসালামু আলাইকুম ${customerName},

আপনার Bastro Kutir-এর অর্ডারটি বর্তমানে প্রস্তুত করা হচ্ছে।

অর্ডার নম্বর: ${orderNumber}

আমরা যত্নসহকারে আপনার পণ্যগুলো প্যাকেজিংয়ের জন্য প্রস্তুত করছি।

আপনার ধৈর্য ও বিশ্বাসের জন্য ধন্যবাদ।
Bastro Kutir`,

    shipped:
`আসসালামু আলাইকুম ${customerName},

সুসংবাদ! আপনার Bastro Kutir-এর অর্ডারটি কুরিয়ার সার্ভিসের কাছে হস্তান্তর করা হয়েছে।

অর্ডার নম্বর: ${orderNumber}

খুব শীঘ্রই আপনার ঠিকানায় পণ্যটি পৌঁছে যাবে, ইনশাআল্লাহ।

আমাদের সাথে থাকার জন্য ধন্যবাদ।
Bastro Kutir`,

    paid:
`আসসালামু আলাইকুম ${customerName},

আপনার Bastro Kutir-এর অর্ডারের সম্পূর্ণ পেমেন্ট সফলভাবে গ্রহণ করা হয়েছে।

অর্ডার নম্বর: ${orderNumber}
পরিশোধিত অর্থ: ৳${totalAmount}

আপনার পেমেন্ট সম্পূর্ণ হয়েছে।

Bastro Kutir-এর উপর আস্থা রাখার জন্য আন্তরিক ধন্যবাদ।

আবারও আমাদের সাথে কেনাকাটা করার আমন্ত্রণ রইল।
Bastro Kutir`

  }

  return messages[action] || ''
}

// CREATE WHATSAPP URL
function getWhatsAppUrl(order, action) {
  const phone = formatWhatsAppNumber(order.phone)

  if (!phone || phone.length < 10) {
    return ''
  }

  const message = createWhatsAppMessage(order, action)

  if (!message) {
    return ''
  }

  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`
}

// OPEN EMPTY TAB BEFORE API REQUEST
function reserveWhatsAppTab(order, action) {
  const url = getWhatsAppUrl(order, action)

  if (!url) {
    return {
      tab: null,
      url: '',
      error: 'কাস্টমারের সঠিক WhatsApp নম্বর পাওয়া যায়নি।'
    }
  }

  const tab = window.open('about:blank', '_blank')

  return {
    tab,
    url,
    error: ''
  }
}

// OPEN WHATSAPP AFTER SUCCESSFUL API ACTION
function openWhatsAppDraft(whatsapp, action) {
  if (!whatsapp) return ''

  if (whatsapp.error) {
    return whatsapp.error
  }

  if (whatsapp.tab && !whatsapp.tab.closed) {
    whatsapp.tab.location.href = whatsapp.url

    return 'WhatsApp-এ মেসেজ প্রস্তুত করা হয়েছে। Send চাপুন।'
  }

  // Fallback if the browser blocked the new tab
  const newTab = window.open(whatsapp.url, '_blank')

  if (newTab) {
    return 'WhatsApp-এ মেসেজ প্রস্তুত করা হয়েছে। Send চাপুন।'
  }

  return 'Browser popup বন্ধ রেখেছে। Pop-ups Allow করে আবার চেষ্টা করুন।'
}

// ------------------------------------------
// CONFIRM / CANCEL / DELIVERY STATUS
// ------------------------------------------

async function updateOrderStatus(action) {
  if (!selectedOrder.value || actionLoading.value) return

  const order = selectedOrder.value

  const isConfirm = action === 'confirm'
  const isCancel = action === 'cancel'

  let confirmationMessage = ''

  if (isConfirm) {
    confirmationMessage =
      `Are you sure you want to confirm order ${order.order_number}? Stock will be deducted.`
  } else if (isCancel) {
    confirmationMessage =
      `Are you sure you want to cancel order ${order.order_number}?`
  } else {
    confirmationMessage =
      `Are you sure you want to change order ${order.order_number} status to ${action}?`
  }

  if (!window.confirm(confirmationMessage)) {
    return
  }

  // WhatsApp messages only for these three actions
  const whatsapp =
    ['confirm', 'processing', 'shipped'].includes(action)
      ? reserveWhatsAppTab(order, action)
      : null

  actionLoading.value = true
  actionError.value = ''
  actionMessage.value = ''

  try {
    let url = ''
    let method = 'POST'
    let body = undefined

    if (isConfirm || isCancel) {
      url = `${API_BASE_URL}/orders/${order.id}/${action}`
    } else {
      url = `${API_BASE_URL}/orders/${order.id}/status`
      method = 'PATCH'

      body = JSON.stringify({
        status: action
      })
    }

    const response = await fetch(url, {
      method,

      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
        ...(body ? { 'Content-Type': 'application/json' } : {})
      },

      body
    })

    const result = await response.json()

    if (!response.ok) {
      const validationErrors = result.errors
        ? Object.values(result.errors).flat().join(' ')
        : ''

      throw new Error(
        validationErrors ||
        result.message ||
        'Failed to update order.'
      )
    }

    actionMessage.value =
      result.message || 'Order updated successfully.'

    // OPEN WHATSAPP ONLY AFTER SUCCESSFUL API RESPONSE
    if (whatsapp) {
      const whatsappResult = openWhatsAppDraft(
        whatsapp,
        action
      )

      actionMessage.value += ' ' + whatsappResult
    }

    await fetchOrders()

  } catch (err) {
    // Close reserved tab if API request fails
    if (whatsapp?.tab && !whatsapp.tab.closed) {
      whatsapp.tab.close()
    }

    console.error('Order Action Error:', err)

    actionError.value =
      err.message || 'Unable to update order status.'

  } finally {
    actionLoading.value = false
  }
}

// ------------------------------------------
// MARK COD PAYMENT AS PAID
// ------------------------------------------

async function markAsPaid() {
  if (!selectedOrder.value || actionLoading.value) return

  const order = selectedOrder.value

  if (
    order.order_status !== 'delivered' ||
    order.payment_method !== 'cod' ||
    order.payment_status === 'paid'
  ) {
    return
  }

  const confirmed = window.confirm(
    `Have you received ৳${Number(order.total_amount).toLocaleString()} from the customer for order ${order.order_number}?`
  )

  if (!confirmed) return

  // Reserve WhatsApp tab before API request
  const whatsapp = reserveWhatsAppTab(order, 'paid')

  actionLoading.value = true
  actionError.value = ''
  actionMessage.value = ''

  try {
    const response = await fetch(
      `${API_BASE_URL}/orders/${order.id}/mark-paid`,
      {
        method: 'POST',

        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`
        }
      }
    )

    const result = await response.json()

    if (!response.ok) {
      const validationErrors = result.errors
        ? Object.values(result.errors).flat().join(' ')
        : ''

      throw new Error(
        validationErrors ||
        result.message ||
        'Failed to update payment status.'
      )
    }

    actionMessage.value =
      result.message || 'Payment successfully received.'

    // OPEN WHATSAPP ONLY AFTER PAYMENT SUCCESS
    const whatsappResult = openWhatsAppDraft(
      whatsapp,
      'paid'
    )

    actionMessage.value += ' ' + whatsappResult

    await fetchOrders()

  } catch (err) {
    if (whatsapp?.tab && !whatsapp.tab.closed) {
      whatsapp.tab.close()
    }

    console.error('Payment Error:', err)

    actionError.value =
      err.message || 'Unable to update payment status.'

  } finally {
    actionLoading.value = false
  }
}

onMounted(fetchOrders)
</script>

<style scoped>

/* MAIN LAYOUT */
.ecommerce-orders-layout {
  display: flex;
  width: 100%;
  min-height: 100vh;
  background: #f7f8fa;
}

/* SIDEBAR */
.sidebar {
  width: 230px;
  min-width: 230px;
  min-height: 100vh;
  background: #fff;
  border-right: 1px solid #e8e8e8;
}

/* MAIN BODY */
.ecommerce-orders-page {
  flex: 1;
  min-width: 0;
  padding: 25px 25px 25px 35px;
  color: #292929;
}

/* HEADER */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 25px;
  gap: 15px;
}

.page-header h2 {
  font-size: 24px;
  font-weight: 750;
  margin: 0 0 6px;
}

.page-header p {
  color: #888;
  font-size: 13px;
  margin: 0;
}

.refresh-btn,
.view-btn {
  border: 1px solid #e5e5e5;
  background: #fff;
  padding: 9px 15px;
  border-radius: 6px;
  cursor: pointer;
}

.refresh-btn:hover,
.view-btn:hover {
  background: #f7f7f7;
}

.refresh-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* ORDER STATS */
.order-stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 17px;
  margin-bottom: 25px;
}

.stat-card {
  background: #fff;
  border: 1px solid #eee;
  border-radius: 9px;
  padding: 20px;
}

.stat-card span {
  font-size: 12px;
  color: #888;
}

.stat-card h3 {
  margin: 9px 0 0;
  font-size: 27px;
  font-weight: 750;
}

.stat-card.pending h3 {
  color: #d18a25;
}

.stat-card.confirmed h3 {
  color: #27845a;
}

.stat-card.delivered h3 {
  color: #2878c8;
}

/* ORDERS CARD */
.orders-card {
  background: #fff;
  border: 1px solid #eee;
  border-radius: 9px;
  padding: 22px;
}

.orders-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
  margin-bottom: 22px;
}

.orders-toolbar h4 {
  margin: 0;
  font-size: 17px;
  font-weight: 750;
}

.filters {
  display: flex;
  gap: 10px;
}

.filters input,
.filters select {
  padding: 10px 12px;
  border: 1px solid #e2e2e2;
  border-radius: 6px;
  outline: none;
  font-size: 12px;
}

.filters input {
  width: 250px;
}

/* TABLE */
.table-responsive {
  width: 100%;
  overflow-x: auto;
}

table {
  width: 100%;
  min-width: 1050px;
  border-collapse: collapse;
}

th {
  padding: 13px 12px;
  text-align: left;
  background: #f8f8f8;
  color: #777;
  font-size: 11px;
  font-weight: 700;
  white-space: nowrap;
}

td {
  padding: 15px 12px;
  border-bottom: 1px solid #eee;
  font-size: 12px;
  white-space: nowrap;
}

td strong {
  font-weight: 700;
}

.amount {
  font-weight: 750;
  color: #a77c3c;
}

/* PAYMENT STATUS */
.payment-status {
  text-transform: capitalize;
}

.payment-status.paid,
.payment-detail.paid {
  color: #27845a;
}

.payment-status.pending,
.payment-detail.pending {
  color: #d18a25;
}

/* STATUS BADGE */
.status-badge {
  display: inline-block;
  padding: 5px 10px;
  border-radius: 20px;
  font-size: 10px;
  font-weight: 750;
  text-transform: capitalize;
  background: #f0f0f0;
  color: #666;
}

.status-badge.pending {
  background: #fff4df;
  color: #bd7c19;
}

.status-badge.confirmed,
.status-badge.delivered {
  background: #e6f6ed;
  color: #26814f;
}

.status-badge.processing,
.status-badge.shipped {
  background: #eaf2ff;
  color: #3471bd;
}

.status-badge.cancelled {
  background: #ffebeb;
  color: #c44b4b;
}

.view-btn {
  color: #9a7136;
  font-size: 11px;
}

/* LOADING / EMPTY / ERROR */
.loading-state,
.empty-state,
.error-state {
  text-align: center;
  padding: 55px 15px;
  color: #888;
  font-size: 13px;
}

.empty-state i {
  font-size: 40px;
  color: #bbb;
}

.empty-state h4 {
  color: #444;
  margin: 12px 0 5px;
}

.error-state {
  color: #c44b4b;
}

.error-state button {
  display: block;
  margin: 12px auto;
  padding: 8px 15px;
  border: 1px solid #ddd;
  border-radius: 5px;
  background: #fff;
  cursor: pointer;
}

/* PAGINATION */
.pagination-wrapper {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
  margin-top: 25px;
  flex-wrap: wrap;
}

.pagination-info {
  color: #888;
  font-size: 12px;
}

.pagination-info strong {
  color: #444;
}

.pagination {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 7px;
  flex-wrap: wrap;
}

.page-btn,
.page-number {
  min-width: 35px;
  height: 35px;
  padding: 0 11px;
  border: 1px solid #e5e5e5;
  border-radius: 6px;
  background: #fff;
  color: #555;
  font-size: 12px;
  cursor: pointer;
  transition: 0.2s;
}

.page-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

.page-number:hover,
.page-btn:hover:not(:disabled) {
  background: #f5f0e8;
  border-color: #b58a48;
  color: #a77c3c;
}

.page-number.active {
  background: #b58a48;
  border-color: #b58a48;
  color: #fff;
  font-weight: 700;
}

.page-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

/* MODAL */
.modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
  background: rgba(0, 0, 0, 0.5);
}

.order-modal {
  width: 100%;
  max-width: 650px;
  max-height: 90vh;
  overflow-y: auto;
  background: #fff;
  border-radius: 10px;
}

.modal-header,
.modal-footer {
  padding: 20px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid #eee;
}

.modal-header h3 {
  font-size: 18px;
  margin: 0 0 5px;
}

.modal-header p {
  color: #999;
  font-size: 12px;
  margin: 0;
}

.close-btn {
  border: none;
  background: none;
  font-size: 28px;
  cursor: pointer;
  color: #888;
}

.modal-body {
  padding: 24px;
}

/* ORDER DETAILS */
.detail-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 22px;
}

.detail-grid div,
.address-box {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.detail-grid small,
.address-box small {
  color: #999;
  font-size: 11px;
}

.detail-grid strong {
  font-size: 13px;
}

.address-box {
  padding: 15px;
  background: #f8f8f8;
  border-radius: 7px;
  margin-bottom: 22px;
}

.address-box p {
  margin: 0;
  font-size: 12px;
}

.modal-body h4 {
  font-size: 14px;
  margin-bottom: 15px;
}

.modal-product {
  display: flex;
  justify-content: space-between;
  gap: 15px;
  padding: 13px 0;
  border-bottom: 1px solid #eee;
  font-size: 12px;
}

.modal-product p {
  color: #888;
  margin: 5px 0;
}

.modal-product small {
  color: #999;
}

.modal-total {
  display: flex;
  justify-content: space-between;
  padding-top: 13px;
  font-size: 13px;
}

.grand-total {
  font-size: 19px;
  color: #a77c3c;
}

/* MODAL ACTIONS */
.modal-footer {
  border-top: 1px solid #eee;
  border-bottom: none;
  display: block;
}

.footer-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  flex-wrap: wrap;
}

/* INVOICE DOWNLOAD BUTTONS */
.download-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  padding: 9px 13px;
  border: none;
  border-radius: 5px;
  color: #fff;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: 0.2s;
}

.pos-download-btn {
  background: #334155;
}

.pos-download-btn:hover {
  background: #1e293b;
}

.a4-download-btn {
  background: #2563eb;
}

.a4-download-btn:hover {
  background: #1d4ed8;
}

.download-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.close-modal-btn {
  padding: 9px 22px;
  border: none;
  border-radius: 5px;
  background: #b58a48;
  color: #fff;
  cursor: pointer;
}

.confirm-btn,
.cancel-order-btn,
.processing-btn,
.shipped-btn,
.delivered-btn,
.paid-btn {
  padding: 9px 14px;
  border: none;
  border-radius: 5px;
  color: #fff;
  font-size: 12px;
  cursor: pointer;
}

.confirm-btn {
  background: #27845a;
}

.confirm-btn:hover {
  background: #206c49;
}

.processing-btn {
  background: #3978c5;
}

.processing-btn:hover {
  background: #2865aa;
}

.shipped-btn {
  background: #7654b5;
}

.shipped-btn:hover {
  background: #604098;
}

.delivered-btn {
  background: #198754;
}

.delivered-btn:hover {
  background: #146c43;
}

.paid-btn {
  background: #15966b;
}

.paid-btn:hover {
  background: #107b57;
}

.paid-label {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 9px 12px;
  border-radius: 5px;
  background: #e6f6ed;
  color: #27814f;
  font-size: 12px;
  font-weight: 700;
}

.cancel-order-btn {
  background: #d9534f;
}

.cancel-order-btn:hover {
  background: #bd3e3a;
}

.confirm-btn:disabled,
.cancel-order-btn:disabled,
.processing-btn:disabled,
.shipped-btn:disabled,
.delivered-btn:disabled,
.paid-btn:disabled,
.close-modal-btn:disabled,
.close-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.action-error,
.action-success {
  width: 100%;
  margin: 12px 0 0;
  font-size: 12px;
  text-align: right;
}

.action-error {
  color: #c44b4b;
}

.action-success {
  color: #27845a;
}

/* TABLET */
@media (max-width: 1100px) {
  .sidebar {
    width: 190px;
    min-width: 190px;
  }

  .ecommerce-orders-page {
    padding: 20px 20px 20px 28px;
  }

  .order-stats {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 900px) {
  .orders-toolbar {
    align-items: flex-start;
    flex-direction: column;
  }

  .filters {
    width: 100%;
  }

  .filters input {
    flex: 1;
    width: auto;
  }
}

/* MOBILE */
@media (max-width: 700px) {
  .ecommerce-orders-layout {
    display: block;
  }

  .sidebar {
    display: none;
  }

  .ecommerce-orders-page {
    width: 100%;
    padding: 15px;
  }
}

@media (max-width: 550px) {
  .page-header {
    align-items: flex-start;
  }

  .page-header h2 {
    font-size: 19px;
  }

  .order-stats {
    gap: 10px;
  }

  .stat-card {
    padding: 15px;
  }

  .orders-card {
    padding: 15px;
  }

  .filters {
    flex-direction: column;
  }

  .detail-grid {
    grid-template-columns: 1fr;
  }

  .footer-actions {
    justify-content: flex-start;
  }

  .action-error,
  .action-success {
    text-align: left;
  }

  .pagination-wrapper {
    flex-direction: column;
    align-items: center;
  }

  .pagination {
    justify-content: center;
    gap: 5px;
  }

  .page-btn,
  .page-number {
    min-width: 32px;
    height: 32px;
    padding: 0 8px;
  }
}

</style>
