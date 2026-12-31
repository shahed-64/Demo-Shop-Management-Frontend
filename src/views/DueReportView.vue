
<template>
  <div class="app-layout">
    <SidebarMenuView />

    <div class="due-report-page">
      <!-- Header -->
      <div class="page-header">
        <div>
          <h2>Due Report</h2>
          <p>Track outstanding customer balances and payment collection.</p>
        </div>

        <button class="btn btn-outline-primary" @click="exportCSV" :disabled="loading">
          <i class="bi bi-download me-2"></i>Export CSV
        </button>
      </div>

      <!-- Filters -->
      <div class="filter-card">
        <div class="filter-heading">
          <div>
            <i class="bi bi-funnel me-2"></i>
            <strong>Filter Customer Due Records</strong>
          </div>

          <button class="btn btn-sm btn-light" @click="resetFilters">
            <i class="bi bi-arrow-counterclockwise me-1"></i>Reset
          </button>
        </div>

        <div class="row g-3 mt-1">
          <div class="col-12 col-md-6 col-xl-3">
            <label class="form-label">Search Customer</label>
            <div class="search-box">
              <i class="bi bi-search"></i>
              <input
                v-model="search"
                type="text"
                class="form-control"
                placeholder="Name, phone or invoice..."
                @keyup.enter="applyFilters"
              />
            </div>
          </div>

          <div class="col-12 col-md-6 col-xl-2">
            <label class="form-label">Due Status</label>
            <select v-model="statusFilter" class="form-select">
              <option value="all">All Status</option>
              <option value="due">Due</option>
              <option value="partial">Partial Payment</option>
            </select>
          </div>

          <div class="col-12 col-md-6 col-xl-2">
            <label class="form-label">From Date</label>
            <input v-model="fromDate" type="date" class="form-control" />
          </div>

          <div class="col-12 col-md-6 col-xl-2">
            <label class="form-label">To Date</label>
            <input v-model="toDate" type="date" class="form-control" />
          </div>

          <div class="col-12 col-xl-1 d-flex align-items-end">
            <button
              class="btn btn-primary w-100"
              @click="applyFilters"
              :disabled="loading"
            >
              Apply
            </button>
          </div>
        </div>
      </div>

      <!-- Summary Cards -->
      <div class="summary-grid">
        <div class="summary-card total-due">
          <div class="summary-top">
            <div class="summary-icon">
              <i class="bi bi-wallet2"></i>
            </div>
            <span>Total Outstanding</span>
          </div>
          <h3>{{ money(summary.totalDue) }}</h3>
          <p>Remaining customer balance</p>
        </div>

        <div class="summary-card overdue-card">
          <div class="summary-top">
            <div class="summary-icon">
              <i class="bi bi-calendar-x"></i>
            </div>
            <span>Overdue Amount</span>
          </div>
          <h3>{{ money(summary.overdueAmount) }}</h3>
          <p>Overdue amount calculation not configured</p>
        </div>

        <div class="summary-card partial-card">
          <div class="summary-top">
            <div class="summary-icon">
              <i class="bi bi-hourglass-split"></i>
            </div>
            <span>Partial Payments</span>
          </div>
          <h3>{{ money(summary.partialAmount) }}</h3>
          <p>{{ summary.partialCount }} partially paid records</p>
        </div>

        <div class="summary-card customer-card">
          <div class="summary-top">
            <div class="summary-icon">
              <i class="bi bi-people"></i>
            </div>
            <span>Customers</span>
          </div>
          <h3>{{ summary.partyCount }}</h3>
          <p>With outstanding balances</p>
        </div>
      </div>

      <!-- Report Table -->
      <div class="report-card">
        <div class="report-toolbar">
          <div class="tabs">
            <button class="tab-button active">
              Customer Dues
              <span>{{ pagination.total }}</span>
            </button>
          </div>

          <div class="toolbar-right">
            <span class="record-count">{{ pagination.total }} records</span>

            <button class="btn btn-light btn-sm" @click="printReport">
              <i class="bi bi-printer me-1"></i>Print
            </button>
          </div>
        </div>

        <div v-if="errorMessage" class="alert alert-danger mx-3 mt-3">
          {{ errorMessage }}
        </div>

        <div v-if="loading" class="loading-state">
          <div class="spinner-border text-primary" role="status"></div>
          <p>Loading customer due records...</p>
        </div>

        <!-- Table -->
        <div v-else class="table-responsive">
          <table class="table due-table align-middle">
            <thead>
              <tr>
                <th>Invoice</th>
                <th>Date</th>
                <th>Customer</th>
                <th>Type</th>
                <th class="text-end">Total Amount</th>
                <th class="text-end">Paid</th>
                <th class="text-end">Due Amount</th>
                <th>Status</th>
                <th class="text-center">Action</th>
              </tr>
            </thead>

            <tbody>
              <tr v-for="item in dues" :key="item.id">
                <td>
                  <span class="invoice-number">{{ item.invoice }}</span>
                </td>

                <td class="date-cell">{{ formatDate(item.date) }}</td>

                <td>
                  <div class="party-cell">
                    <div class="party-avatar">
                      {{ initials(item.party) }}
                    </div>

                    <div>
                      <strong>{{ item.party }}</strong>
                      <small>{{ item.phone || 'No phone number' }}</small>
                    </div>
                  </div>
                </td>

                <td>
                  <span
                    class="type-badge"
                    :class="item.type === 'sale' ? 'sale-type' : 'opening-type'"
                  >
                    {{ item.type === 'sale' ? 'Sales Due' : 'Opening Due' }}
                  </span>
                </td>

                <td class="text-end amount-cell">
                  {{ money(item.total) }}
                </td>

                <td class="text-end paid-cell">
                  {{ money(item.paid) }}
                </td>

                <td class="text-end due-amount">
                  {{ money(item.due) }}
                </td>

                <td>
                  <span class="status-badge" :class="statusClass(item)">
                    {{ statusLabel(item) }}
                  </span>
                </td>

                <td class="text-center">
                  <div class="action-buttons">
                    <button
                      class="action-btn view-btn"
                      title="View details"
                      @click="viewDetails(item)"
                    >
                      <i class="bi bi-eye"></i>
                    </button>

                    <button
                      class="action-btn collect-btn"
                      title="Record payment"
                      @click="openPayment(item)"
                    >
                      <i class="bi bi-cash-coin"></i>
                    </button>

                    <button
                      class="action-btn whatsapp-btn"
                      title="Send WhatsApp due reminder"
                      @click="sendWhatsAppReminder(item)"
                      :disabled="whatsappLoadingId === item.customerId || !item.customerId"
                    >
                      <span
                        v-if="whatsappLoadingId === item.customerId"
                        class="spinner-border spinner-border-sm"
                      ></span>
                      <i v-else class="bi bi-whatsapp"></i>
                    </button>
                  </div>
                </td>
              </tr>

              <tr v-if="!dues.length">
                <td colspan="9">
                  <div class="empty-state">
                    <i class="bi bi-receipt"></i>
                    <h6>No Customer Due Records Found</h6>
                    <p>Try changing the search or filters.</p>
                  </div>
                </td>
              </tr>
            </tbody>

            <tfoot v-if="dues.length">
              <tr>
                <td colspan="4">
                  <strong>Current Page Total</strong>
                </td>

                <td class="text-end">
                  <strong>{{ money(pageTotals.total) }}</strong>
                </td>

                <td class="text-end">
                  <strong>{{ money(pageTotals.paid) }}</strong>
                </td>

                <td class="text-end due-amount">
                  <strong>{{ money(pageTotals.due) }}</strong>
                </td>

                <td colspan="2"></td>
              </tr>
            </tfoot>
          </table>
        </div>

        <!-- Pagination -->
        <div class="pagination-row">
          <span>
            Showing
            {{ pagination.total ? (pagination.currentPage - 1) * pagination.perPage + 1 : 0 }}
            to
            {{ Math.min(pagination.currentPage * pagination.perPage, pagination.total) }}
            of {{ pagination.total }} records
          </span>

          <div class="pagination-controls">
            <button
              class="pagination-btn"
              :disabled="pagination.currentPage <= 1 || loading"
              @click="changePage(pagination.currentPage - 1)"
            >
              <i class="bi bi-chevron-left"></i>
            </button>

            <button
              v-for="page in totalPages"
              :key="page"
              class="pagination-btn"
              :class="{ active: pagination.currentPage === page }"
              @click="changePage(page)"
              :disabled="loading"
            >
              {{ page }}
            </button>

            <button
              class="pagination-btn"
              :disabled="pagination.currentPage >= totalPages || loading"
              @click="changePage(pagination.currentPage + 1)"
            >
              <i class="bi bi-chevron-right"></i>
            </button>
          </div>
        </div>
      </div>

      <!-- Details Modal -->
      <div
        v-if="selectedDue && modalType === 'details'"
        class="modal-backdrop-custom"
        @click.self="closeModal"
      >
        <div class="custom-modal">
          <div class="modal-header-custom">
            <div>
              <h5>Due Details</h5>
              <p>{{ selectedDue.invoice }}</p>
            </div>

            <button class="close-btn" @click="closeModal">
              <i class="bi bi-x-lg"></i>
            </button>
          </div>

          <div class="modal-body-custom">
            <div class="detail-party">
              <div class="party-avatar large">
                {{ initials(selectedDue.party) }}
              </div>

              <div>
                <h6>{{ selectedDue.party }}</h6>
                <p>{{ selectedDue.phone || 'No phone number' }}</p>

                <span class="status-badge" :class="statusClass(selectedDue)">
                  {{ statusLabel(selectedDue) }}
                </span>
              </div>
            </div>

            <div class="detail-list">
              <div>
                <span>Invoice Number</span>
                <strong>{{ selectedDue.invoice }}</strong>
              </div>

              <div>
                <span>Transaction Date</span>
                <strong>{{ formatDate(selectedDue.date) }}</strong>
              </div>

              <div>
                <span>Transaction Type</span>
                <strong>
                  {{ selectedDue.type === 'sale' ? 'Customer Sale' : 'Customer Opening Due' }}
                </strong>
              </div>

              <div>
                <span>Total Amount</span>
                <strong>{{ money(selectedDue.total) }}</strong>
              </div>

              <div>
                <span>Amount Paid</span>
                <strong class="positive-text">{{ money(selectedDue.paid) }}</strong>
              </div>

              <div class="detail-total">
                <span>Outstanding Balance</span>
                <strong>{{ money(selectedDue.due) }}</strong>
              </div>
            </div>
          </div>

          <div class="modal-footer-custom">
            <button class="btn btn-light" @click="closeModal">Close</button>

            <button
              class="btn btn-primary"
              @click="openPayment(selectedDue)"
            >
              <i class="bi bi-cash-coin me-2"></i>Record Payment
            </button>
          </div>
        </div>
      </div>

      <!-- Payment Modal -->
      <div
        v-if="selectedDue && modalType === 'payment'"
        class="modal-backdrop-custom"
        @click.self="closeModal"
      >
        <div class="custom-modal payment-modal">
          <div class="modal-header-custom">
            <div>
              <h5>Record Customer Payment</h5>
              <p>{{ selectedDue.invoice }} · {{ selectedDue.party }}</p>
            </div>

            <button class="close-btn" @click="closeModal">
              <i class="bi bi-x-lg"></i>
            </button>
          </div>

          <form @submit.prevent="recordPayment">
            <div class="modal-body-custom">
              <div class="payment-due-box">
                <span>Outstanding Balance</span>
                <strong>{{ money(selectedDue.due) }}</strong>
              </div>

              <div class="mb-3">
                <label class="form-label">Payment Amount (৳)</label>

                <input
                  v-model.number="paymentForm.amount"
                  type="number"
                  min="0.01"
                  :max="selectedDue.due"
                  step="0.01"
                  class="form-control"
                  required
                  placeholder="Enter payment amount"
                />

                <small class="form-hint">
                  Maximum collection: {{ money(selectedDue.due) }}
                </small>
              </div>

              <div class="mb-3">
                <label class="form-label">Payment Method</label>

                <select
                  v-model="paymentForm.method"
                  class="form-select"
                  required
                >
                  <option value="cash">Cash</option>
                  <option value="card">Card</option>
                  <option value="bkash">bKash</option>
                  <option value="nagad">Nagad</option>
                </select>
              </div>

              <div class="mb-3">
                <label class="form-label">Payment Date</label>

                <input
                  v-model="paymentForm.date"
                  type="date"
                  class="form-control"
                  required
                />
              </div>

              <div class="mb-3">
                <label class="form-label">Note (Optional)</label>

                <textarea
                  v-model="paymentForm.note"
                  class="form-control"
                  rows="2"
                  placeholder="Payment note..."
                ></textarea>
              </div>

              <div v-if="paymentError" class="payment-error">
                {{ paymentError }}
              </div>
            </div>

            <div class="modal-footer-custom">
              <button
                type="button"
                class="btn btn-light"
                @click="closeModal"
                :disabled="savingPayment"
              >
                Cancel
              </button>

              <button
                type="submit"
                class="btn btn-primary"
                :disabled="savingPayment"
              >
                <span
                  v-if="savingPayment"
                  class="spinner-border spinner-border-sm me-2"
                ></span>

                <i v-else class="bi bi-check-circle me-2"></i>

                {{ savingPayment ? 'Saving...' : 'Save Payment' }}
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- Toast -->
      <div v-if="toastMessage" class="toast-message">
        <i class="bi bi-check-circle-fill"></i>
        {{ toastMessage }}
      </div>
    </div>
  </div>
</template>


<script setup>
import { computed, onMounted, ref } from 'vue'
import SidebarMenuView from './SidebarMenuView.vue'
import api from '@/services/api'

const dateString = (date) => {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')

  return `${y}-${m}-${d}`
}

const today = new Date()
const yearStart = new Date(today.getFullYear(), 0, 1)

// Default Filter: This Year
const search = ref('')
const statusFilter = ref('all')
const fromDate = ref(dateString(yearStart))
const toDate = ref(dateString(today))

const dues = ref([])

const loading = ref(false)
const savingPayment = ref(false)
const whatsappLoadingId = ref(null)
const errorMessage = ref('')

const pagination = ref({
  currentPage: 1,
  lastPage: 1,
  perPage: 8,
  total: 0,
})

const summary = ref({
  totalDue: 0,
  overdueAmount: 0,
  partialAmount: 0,
  partialCount: 0,
  partyCount: 0,
})

const modalType = ref('')
const selectedDue = ref(null)
const paymentError = ref('')
const toastMessage = ref('')

const paymentForm = ref({
  amount: 0,
  method: 'cash',
  date: dateString(today),
  note: '',
})

const money = (amount) =>
  new Intl.NumberFormat('en-BD', {
    style: 'currency',
    currency: 'BDT',
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0)

const formatDate = (value) => {
  if (!value) return '—'

  const datePart = String(value).substring(0, 10)
  const date = new Date(`${datePart}T00:00:00`)

  if (Number.isNaN(date.getTime())) return '—'

  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

const initials = (name) =>
  String(name || '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('')

const statusLabel = (item) => {
  if (Number(item.due) <= 0) return 'Paid'
  if (item.status === 'partial' || Number(item.paid) > 0) return 'Partial'

  return 'Due'
}

const statusClass = (item) => {
  if (Number(item.due) <= 0) return 'status-paid'
  if (item.status === 'partial' || Number(item.paid) > 0) return 'status-partial'

  return 'status-due'
}

const totalPages = computed(() =>
  Math.max(1, pagination.value.lastPage)
)

const pageTotals = computed(() =>
  dues.value.reduce(
    (totals, item) => {
      totals.total += Number(item.total) || 0
      totals.paid += Number(item.paid) || 0
      totals.due += Number(item.due) || 0

      return totals
    },
    { total: 0, paid: 0, due: 0 }
  )
)

/*
|--------------------------------------------------------------------------
| Load Customer Due Report
|--------------------------------------------------------------------------
*/

const loadDueReport = async (page = 1) => {
  loading.value = true
  errorMessage.value = ''

  try {
    const params = {
      page,
      per_page: pagination.value.perPage,
      search: search.value.trim() || undefined,
      status: statusFilter.value,
      date_from: fromDate.value || undefined,
      date_to: toDate.value || undefined,
    }

    const response = await api.get('/due-report', { params })

    const result = response.data

    if (!result.success) {
      throw new Error(result.message || 'Unable to load due report.')
    }

    dues.value = (result.data || []).map((row) => ({
      id: row.id,
      recordId: row.record_id,
      customerId: row.customer_id,

      invoice: row.invoice || '—',
      date: row.date,

      party: row.party_name || 'Unknown Customer',
      phone: row.party_phone || '',

      type: row.type,

      total: Number(row.total_amount) || 0,
      paid: Number(row.paid_amount) || 0,
      due: Number(row.due_amount) || 0,

      status: row.payment_status || row.status || 'due',
      note: row.notes || '',
    }))

    const meta = result.meta || {}

    pagination.value = {
      currentPage: Number(meta.current_page) || page,
      lastPage: Number(meta.last_page) || 1,
      perPage: Number(meta.per_page) || pagination.value.perPage,
      total: Number(meta.total) || 0,
    }

    const summaryData = result.summary || {}

    summary.value = {
      totalDue: Number(summaryData.total_outstanding) || 0,
      overdueAmount: Number(summaryData.overdue_amount) || 0,
      partialAmount: Number(summaryData.partial_amount) || 0,
      partialCount: dues.value.filter(
        (item) => item.status === 'partial'
      ).length,
      partyCount: Number(summaryData.customers_suppliers) || 0,
    }
  } catch (error) {
    console.error('Customer Due Report Error:', error)

    errorMessage.value =
      error.response?.data?.message ||
      error.message ||
      'Failed to load customer due report.'

    dues.value = []
    pagination.value.total = 0
  } finally {
    loading.value = false
  }
}

/*
|--------------------------------------------------------------------------
| Filters and Pagination
|--------------------------------------------------------------------------
*/

const applyFilters = () => {
  if (fromDate.value && toDate.value && fromDate.value > toDate.value) {
    const oldFrom = fromDate.value

    fromDate.value = toDate.value
    toDate.value = oldFrom
  }

  loadDueReport(1)
}

const resetFilters = () => {
  search.value = ''
  statusFilter.value = 'all'

  // Reset to current year
  fromDate.value = dateString(
    new Date(new Date().getFullYear(), 0, 1)
  )
  toDate.value = dateString(new Date())

  loadDueReport(1)
}

const changePage = (page) => {
  if (page < 1 || page > totalPages.value) return

  loadDueReport(page)
}

/*
|--------------------------------------------------------------------------
| Details Modal
|--------------------------------------------------------------------------
*/

const viewDetails = (item) => {
  selectedDue.value = item
  modalType.value = 'details'
}

/*
|--------------------------------------------------------------------------
| Payment Modal
|--------------------------------------------------------------------------
*/

const openPayment = (item) => {
  selectedDue.value = item
  paymentError.value = ''

  paymentForm.value = {
    amount: item.due,
    method: 'cash',
    date: dateString(new Date()),
    note: '',
  }

  modalType.value = 'payment'
}

const closeModal = () => {
  if (savingPayment.value) return

  modalType.value = ''
  selectedDue.value = null
  paymentError.value = ''
}

/*
|--------------------------------------------------------------------------
| Save Customer Due Payment
|--------------------------------------------------------------------------
*/

const recordPayment = async () => {
  if (!selectedDue.value || savingPayment.value) return

  const item = selectedDue.value
  const amount = Number(paymentForm.value.amount)

  if (!Number.isFinite(amount) || amount <= 0) {
    paymentError.value = 'Please enter a valid payment amount.'
    return
  }

  if (amount > item.due) {
    paymentError.value = 'Payment cannot exceed the outstanding balance.'
    return
  }

  if (!paymentForm.value.date) {
    paymentError.value = 'Please select payment date.'
    return
  }

  savingPayment.value = true
  paymentError.value = ''

  try {
    const payload = {
      customer_id: item.customerId,
      amount,
      payment_method: paymentForm.value.method,
      payment_date: paymentForm.value.date,
      note: paymentForm.value.note || null,
    }

    // Sale Due হলে sale_id পাঠাবে।
    // Opening Due হলে sale_id পাঠানোর প্রয়োজন নেই।
    if (item.type === 'sale') {
      payload.sale_id = item.recordId
    }

    const response = await api.post(
      '/customer-due-collections',
      payload
    )

    if (!response.data.success) {
      throw new Error(
        response.data.message || 'Payment could not be saved.'
      )
    }

    const paidAmount = money(amount)
    const customerName = item.party

    modalType.value = ''
    selectedDue.value = null

    await loadDueReport(pagination.value.currentPage)

    toastMessage.value =
      `Payment of ${paidAmount} recorded for ${customerName}.`

    window.setTimeout(() => {
      toastMessage.value = ''
    }, 3000)
  } catch (error) {
    console.error('Customer Payment Error:', error)

    paymentError.value =
      error.response?.data?.message ||
      error.response?.data?.errors?.amount?.[0] ||
      error.response?.data?.errors?.sale_id?.[0] ||
      error.message ||
      'Payment could not be saved.'
  } finally {
    savingPayment.value = false
  }
}

/*
|--------------------------------------------------------------------------
| WhatsApp Customer Due Reminder
|--------------------------------------------------------------------------
*/

// Bangladesh phone number format
const normalizeWhatsAppPhone = (phone) => {
  let number = String(phone || '').replace(/\D/g, '')

  if (!number) return ''

  // 01XXXXXXXXX -> 8801XXXXXXXXX
  if (number.startsWith('01') && number.length === 11) {
    number = '88' + number
  }

  // 008801XXXXXXXXX -> 8801XXXXXXXXX
  if (number.startsWith('00880')) {
    number = number.substring(2)
  }

  return number
}

const sendWhatsAppReminder = async (item) => {
  if (!item.customerId || whatsappLoadingId.value !== null) return

  // Popup আগে খোলা হচ্ছে, যাতে browser popup block না করে।
  const whatsappWindow = window.open('about:blank', '_blank')

  if (!whatsappWindow) {
    alert('Please allow pop-ups for this website to open WhatsApp.')
    return
  }

  whatsappWindow.opener = null

  whatsappLoadingId.value = item.customerId

  try {
    // Customer-এর বর্তমান মোট বকেয়া API থেকে নেওয়া হবে।
    const response = await api.get(
      `/customers/${item.customerId}/whatsapp-due`
    )

    if (!response.data.success) {
      throw new Error(
        response.data.message || 'Unable to get customer due information.'
      )
    }

    const customer = response.data.data

    const phone = normalizeWhatsAppPhone(customer.phone)

    if (!phone) {
      throw new Error('This customer does not have a valid phone number.')
    }

    const customerName = customer.customer_name || item.party
    const totalDue = Number(customer.total_outstanding_due) || 0

    if (totalDue <= 0) {
      throw new Error('This customer has no outstanding due.')
    }

    const message =
      `প্রিয় ${customerName},\n\n` +
      `বস্ত্র কুটির থেকে জানানো যাচ্ছে যে, আপনার বর্তমান মোট বকেয়া ` +
      `${money(totalDue)} টাকা।\n\n` +
      `অনুগ্রহ করে আপনার বকেয়া পরিশোধ করার জন্য অনুরোধ করা হলো।\n\n` +
      `ধন্যবাদান্তে,\nবস্ত্র কুটির`

    const whatsappUrl =
      `https://wa.me/${phone}?text=${encodeURIComponent(message)}`

    whatsappWindow.location.href = whatsappUrl
  } catch (error) {
    console.error('WhatsApp Due Reminder Error:', error)

    whatsappWindow.close()

    alert(
      error.response?.data?.message ||
      error.message ||
      'Unable to open WhatsApp reminder.'
    )
  } finally {
    whatsappLoadingId.value = null
  }
}

/*
|--------------------------------------------------------------------------
| Export CSV
|--------------------------------------------------------------------------
*/

const exportCSV = async () => {
  try {
    loading.value = true

    const params = {
      per_page: 100,
      page: 1,
      search: search.value.trim() || undefined,
      status: statusFilter.value,
      date_from: fromDate.value || undefined,
      date_to: toDate.value || undefined,
    }

    let allRows = []
    let currentPage = 1
    let lastPage = 1

    do {
      const response = await api.get('/due-report', {
        params: {
          ...params,
          page: currentPage,
        },
      })

      allRows = allRows.concat(response.data.data || [])

      lastPage = Number(response.data.meta?.last_page) || 1
      currentPage++
    } while (currentPage <= lastPage)

    const rows = [
      [
        'Invoice',
        'Date',
        'Customer',
        'Phone',
        'Type',
        'Total Amount',
        'Paid Amount',
        'Due Amount',
        'Status',
      ],
      ...allRows.map((item) => [
        item.invoice,
        item.date,
        item.party_name,
        item.party_phone,
        item.type === 'sale' ? 'Sales Due' : 'Opening Due',
        item.total_amount,
        item.paid_amount,
        item.due_amount,
        item.payment_status || item.status,
      ]),
    ]

    const csv = rows
      .map((row) =>
        row
          .map((value) => `"${String(value ?? '').replace(/"/g, '""')}"`)
          .join(',')
      )
      .join('\n')

    const blob = new Blob(['\uFEFF' + csv], {
      type: 'text/csv;charset=utf-8;',
    })

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = `customer-due-report-${dateString(new Date())}.csv`

    document.body.appendChild(link)
    link.click()
    link.remove()

    URL.revokeObjectURL(url)
  } catch (error) {
    console.error('CSV Export Error:', error)

    errorMessage.value =
      error.response?.data?.message ||
      'Unable to export customer due report.'
  } finally {
    loading.value = false
  }
}

const printReport = () => window.print()

onMounted(() => {
  loadDueReport(1)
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

.sales-Due-page {
  --ink: #17233c;
  --muted: #7d879b;
  --line: #e9edf4;
  --blue: #3867ed;

  color: var(--ink);
  padding: 26px;
  background: #f7f9fc;
  min-height: 100%;
}

.due-report-page {
  width: 100%;
  min-width: 0;
  padding: 4px 0 24px;
  color: #1e293b;
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 24px;
}

.page-header h2 {
  margin: 0 0 7px;
  font-size: 25px;
  font-weight: 750;
  letter-spacing: -0.5px;
}

.page-header p {
  margin: 0;
  color: #8792a5;
  font-size: 13px;
}

.btn {
  border-radius: 8px;
  padding: 9px 14px;
  font-size: 12px;
  font-weight: 650;
}

.btn-primary {
  background: #2563eb;
  border-color: #2563eb;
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
  display: block;
  margin-bottom: 7px;
  color: #64748b;
  font-size: 12px;
  font-weight: 650;
}

.form-control,
.form-select {
  min-height: 41px;
  border-color: #e2e8f0;
  border-radius: 8px;
  font-size: 12px;
  color: #334155;
}

.form-control:focus,
.form-select:focus {
  border-color: #93b4ff;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.08);
}

.search-box {
  position: relative;
}

.search-box > i {
  position: absolute;
  left: 12px;
  top: 13px;
  color: #94a3b8;
  font-size: 13px;
}

.search-box .form-control {
  padding-left: 34px;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
  margin-bottom: 22px;
}

.summary-card {
  padding: 19px;
  min-width: 0;
  background: #fff;
  border: 1px solid #e8edf5;
  border-radius: 13px;
  box-shadow: 0 3px 14px rgba(30, 41, 59, 0.035);
}

.summary-top {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 17px;
  color: #64748b;
  font-size: 12px;
  font-weight: 600;
}

.summary-icon {
  display: grid;
  place-items: center;
  width: 39px;
  height: 39px;
  flex: 0 0 39px;
  border-radius: 10px;
  font-size: 19px;
}

.total-due .summary-icon {
  color: #2563eb;
  background: #eff6ff;
}

.overdue-card .summary-icon {
  color: #dc2626;
  background: #fef2f2;
}

.partial-card .summary-icon {
  color: #d97706;
  background: #fff7ed;
}

.customer-card .summary-icon {
  color: #7c3aed;
  background: #f5f3ff;
}

.summary-card h3 {
  margin: 0 0 9px;
  font-size: clamp(18px, 1.8vw, 24px);
  font-weight: 750;
  letter-spacing: -0.5px;
  overflow-wrap: anywhere;
}

.summary-card p {
  margin: 0;
  color: #94a3b8;
  font-size: 11px;
}

.report-card {
  overflow: hidden;
}

.report-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 14px;
  padding: 18px 20px 0;
}

.tabs {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
}

.tab-button {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  border: 0;
  border-bottom: 2px solid transparent;
  padding: 10px 12px 13px;
  background: transparent;
  color: #64748b;
  font-size: 12px;
  font-weight: 650;
  white-space: nowrap;
}

.tab-button.active {
  color: #2563eb;
  border-bottom-color: #2563eb;
}

.tab-button span {
  display: inline-grid;
  place-items: center;
  min-width: 21px;
  height: 21px;
  padding: 0 5px;
  border-radius: 6px;
  background: #eff6ff;
  color: #2563eb;
  font-size: 10px;
}

.toolbar-right {
  display: flex;
  align-items: center;
  gap: 12px;
  padding-bottom: 9px;
}

.record-count {
  color: #94a3b8;
  font-size: 11px;
}

.due-table {
  margin: 0;
  white-space: nowrap;
}

.due-table thead th {
  padding: 14px 15px;
  background: #f8fafc;
  border-top: 1px solid #edf0f5;
  border-bottom: 1px solid #edf0f5;
  color: #64748b;
  font-size: 10px;
  font-weight: 750;
  text-transform: uppercase;
  letter-spacing: 0.35px;
}

.due-table tbody td {
  padding: 14px 15px;
  border-bottom: 1px solid #f0f2f6;
  color: #64748b;
  font-size: 12px;
}

.due-table tbody tr:hover {
  background: #fbfdff;
}

.due-table tfoot td {
  padding: 15px;
  background: #f8fafc;
  border-top: 1px solid #e2e8f0;
  color: #334155;
  font-size: 12px;
}

.invoice-number {
  color: #2563eb;
  font-size: 11px;
  font-weight: 700;
}

.date-cell {
  color: #64748b;
}

.party-cell {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 160px;
}

.party-avatar {
  display: grid;
  place-items: center;
  width: 35px;
  height: 35px;
  flex: 0 0 35px;
  border-radius: 10px;
  background: #eff6ff;
  color: #2563eb;
  font-size: 11px;
  font-weight: 750;
}

.party-cell > div:last-child {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.party-cell strong {
  color: #334155;
  font-size: 12px;
  font-weight: 650;
}

.party-cell small {
  color: #94a3b8;
  font-size: 10px;
}

.type-badge,
.status-badge {
  display: inline-block;
  padding: 5px 8px;
  border-radius: 6px;
  font-size: 10px;
  font-weight: 700;
}

.sale-type {
  background: #eff6ff;
  color: #2563eb;
}

.opening-type {
  background: #f5f3ff;
  color: #7c3aed;
}

.status-paid {
  background: #ecfdf5;
  color: #047857;
}

.status-overdue {
  background: #fef2f2;
  color: #dc2626;
}

.status-partial {
  background: #fff7ed;
  color: #c2410c;
}

.status-due {
  background: #fefce8;
  color: #a16207;
}

.amount-cell {
  color: #334155 !important;
  font-weight: 600;
}

.paid-cell {
  color: #059669 !important;
  font-weight: 600;
}

.due-amount {
  color: #dc2626 !important;
  font-weight: 750;
}

.action-buttons {
  display: flex;
  justify-content: center;
  gap: 6px;
}

.action-btn {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border: 0;
  border-radius: 7px;
  font-size: 13px;
}

.view-btn {
  background: #eff6ff;
  color: #2563eb;
}

.collect-btn {
  background: #ecfdf5;
  color: #059669;
}

.whatsapp-btn {
  background: #dcfce7;
  color: #16a34a;
}

.whatsapp-btn:hover {
  background: #bbf7d0;
}

.action-btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.action-btn:hover {
  filter: brightness(0.96);
}

.empty-state {
  padding: 38px 15px;
  text-align: center;
  color: #94a3b8;
}

.empty-state > i {
  font-size: 33px;
}

.empty-state h6 {
  margin: 12px 0 6px;
  color: #475569;
  font-weight: 700;
}

.empty-state p {
  margin: 0;
  font-size: 12px;
}

.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 250px;
  gap: 12px;
  color: #64748b;
  font-size: 12px;
}

.loading-state p {
  margin: 0;
}

.pagination-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 16px 20px;
  border-top: 1px solid #edf0f5;
  color: #94a3b8;
  font-size: 11px;
}

.pagination-controls {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

.pagination-btn {
  display: grid;
  place-items: center;
  min-width: 30px;
  height: 30px;
  padding: 0 7px;
  border: 1px solid #e2e8f0;
  border-radius: 7px;
  background: #fff;
  color: #64748b;
  font-size: 11px;
}

.pagination-btn.active {
  border-color: #2563eb;
  background: #2563eb;
  color: #fff;
}

.pagination-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.modal-backdrop-custom {
  position: fixed;
  z-index: 1055;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 18px;
  overflow-y: auto;
  background: rgba(15, 23, 42, 0.48);
  backdrop-filter: blur(3px);
}

.custom-modal {
  width: 100%;
  max-width: 520px;
  max-height: calc(100vh - 36px);
  overflow-y: auto;
  border-radius: 15px;
  background: #fff;
  box-shadow: 0 20px 60px rgba(15, 23, 42, 0.2);
}

.payment-modal {
  max-width: 470px;
}

.modal-header-custom {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 15px;
  padding: 21px 22px;
  border-bottom: 1px solid #edf0f5;
}

.modal-header-custom h5 {
  margin: 0 0 6px;
  font-size: 17px;
  font-weight: 750;
}

.modal-header-custom p {
  margin: 0;
  color: #94a3b8;
  font-size: 12px;
}

.close-btn {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  flex: 0 0 32px;
  border: 0;
  border-radius: 8px;
  background: #f1f5f9;
  color: #64748b;
  font-size: 12px;
}

.modal-body-custom {
  padding: 22px;
}

.detail-party {
  display: flex;
  align-items: center;
  gap: 13px;
  padding-bottom: 20px;
  margin-bottom: 18px;
  border-bottom: 1px solid #edf0f5;
}

.party-avatar.large {
  width: 48px;
  height: 48px;
  flex-basis: 48px;
  font-size: 14px;
}

.detail-party h6 {
  margin: 0 0 5px;
  font-size: 14px;
  font-weight: 750;
}

.detail-party p {
  margin: 0 0 7px;
  color: #94a3b8;
  font-size: 11px;
}

.detail-list {
  display: grid;
  gap: 16px;
}

.detail-list > div {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  font-size: 12px;
}

.detail-list span {
  color: #64748b;
}

.detail-list strong {
  color: #334155;
  text-align: right;
}

.detail-list .detail-total {
  margin-top: 2px;
  padding: 15px;
  border-radius: 9px;
  background: #fef2f2;
}

.detail-list .detail-total strong {
  color: #dc2626;
  font-size: 15px;
}

.positive-text {
  color: #059669 !important;
}

.modal-footer-custom {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 16px 22px;
  border-top: 1px solid #edf0f5;
}

.payment-due-box {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 16px;
  margin-bottom: 20px;
  border-radius: 10px;
  background: #fef2f2;
}

.payment-due-box span {
  color: #b91c1c;
  font-size: 12px;
}

.payment-due-box strong {
  color: #dc2626;
  font-size: 23px;
  font-weight: 750;
}

.form-hint {
  display: block;
  margin-top: 6px;
  color: #94a3b8;
  font-size: 11px;
}

.payment-error {
  padding: 10px 12px;
  border-radius: 8px;
  background: #fef2f2;
  color: #b91c1c;
  font-size: 12px;
}

.toast-message {
  position: fixed;
  z-index: 1100;
  right: 24px;
  bottom: 24px;
  display: flex;
  align-items: center;
  gap: 10px;
  max-width: calc(100vw - 32px);
  padding: 14px 18px;
  border-radius: 10px;
  background: #065f46;
  color: #fff;
  box-shadow: 0 8px 25px rgba(15, 23, 42, 0.18);
  font-size: 12px;
}

.toast-message i {
  font-size: 17px;
}

@media (max-width: 1100px) {
  .summary-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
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
    padding: 8px 10px;
    font-size: 11px;
  }

  .filter-card {
    padding: 15px;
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

  .report-toolbar {
    padding: 14px 14px 0;
  }

  .tabs {
    width: 100%;
    overflow-x: auto;
    flex-wrap: nowrap;
  }

  .tab-button {
    padding: 10px 8px 12px;
    font-size: 11px;
  }

  .toolbar-right {
    width: 100%;
    justify-content: space-between;
  }

  .pagination-row {
    align-items: flex-start;
    flex-direction: column;
    padding: 14px;
  }

  .modal-header-custom,
  .modal-body-custom {
    padding: 17px;
  }

  .modal-footer-custom {
    padding: 14px 17px;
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
}

@media print {
  .page-header .btn,
  .filter-card,
  .report-toolbar,
  .pagination-row,
  .action-buttons,
  .modal-backdrop-custom,
  .toast-message {
    display: none !important;
  }

  .due-report-page {
    padding: 0;
  }

  .summary-card,
  .report-card {
    box-shadow: none;
    break-inside: avoid;
  }

  .table-responsive {
    overflow: visible !important;
  }

  .due-table {
    white-space: normal;
  }
}
</style>
