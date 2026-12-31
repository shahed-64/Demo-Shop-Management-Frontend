<template>
  <div class="app-layout">
    <SidebarMenuView />

    <div class="expense-content">

      <!-- PAGE HEADER -->
      <div class="page-header">
        <div>
          <h2>All Expenses</h2>
          <p>Manage and track your shop expenses</p>
        </div>

        <button class="btn-add" @click="openAddModal">
          <i class="bi bi-plus-lg"></i>
          Add Expense
        </button>
      </div>

      <!-- SUMMARY CARDS -->
      <div class="summary-grid">

        <div class="summary-card">
          <div class="summary-icon purple">
            <i class="bi bi-wallet2"></i>
          </div>

          <div>
            <span>Total Expenses</span>
            <h3>{{ money(summary.total_expenses) }}</h3>
            <small>All recorded expenses</small>
          </div>
        </div>

        <div class="summary-card">
          <div class="summary-icon blue">
            <i class="bi bi-calendar-month"></i>
          </div>

          <div>
            <span>This Month</span>
            <h3>{{ money(summary.this_month) }}</h3>
            <small>Expenses this month</small>
          </div>
        </div>

        <div class="summary-card">
          <div class="summary-icon orange">
            <i class="bi bi-calendar-day"></i>
          </div>

          <div>
            <span>Highest Category</span>
            <h3 class="category-summary-name">
              {{ summary.highest_category || 'N/A' }}
            </h3>
            <small>{{ money(summary.highest_category_amount) }}</small>
          </div>
        </div>

        <div class="summary-card">
          <div class="summary-icon red">
            <i class="bi bi-calculator"></i>
          </div>

          <div>
            <span>Average Expense</span>
            <h3>{{ money(summary.average_expense) }}</h3>
            <small>Per transaction</small>
          </div>
        </div>

      </div>

      <!-- CATEGORY SUMMARY -->
      <div class="category-section">

        <div class="section-heading">
          <div>
            <h5>Expense Overview</h5>
            <p>Expense distribution by category</p>
          </div>
        </div>

        <div v-if="categorySummary.length" class="category-grid">

          <div
            v-for="category in categorySummary"
            :key="category.expense_category_id"
            class="category-card"
          >
            <div class="category-icon" :class="category.color">
              <i :class="`bi ${category.icon}`"></i>
            </div>

            <div class="category-info">
              <span>{{ category.category?.name || 'Other' }}</span>
              <h4>{{ money(category.total_amount) }}</h4>
            </div>

            <span class="category-count">
              {{ category.total_transactions }}
            </span>
          </div>

        </div>

        <div v-else class="empty-category">
          <i class="bi bi-pie-chart"></i>
          <p>No expense category data available.</p>
        </div>

      </div>

      <!-- EXPENSE TABLE -->
      <div class="table-section">

        <div class="table-heading">
          <div>
            <h5>Expense Records</h5>
            <p>View and manage all expense transactions</p>
          </div>

          <button class="btn-export" @click="exportCSV">
            <i class="bi bi-download"></i>
            Export CSV
          </button>
        </div>

        <!-- FILTERS -->
        <div class="filter-grid">

          <div class="search-box">
            <i class="bi bi-search"></i>

            <input
              v-model="search"
              type="text"
              placeholder="Search expense, category, reference..."
              @input="searchExpenses"
            />
          </div>

          <select
            v-model="filterCategory"
            class="filter-control"
            @change="loadExpenses"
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

          <input
            v-model="dateFrom"
            type="date"
            class="filter-control"
            aria-label="Start date"
            @change="loadExpenses"
          />

          <input
            v-model="dateTo"
            type="date"
            class="filter-control"
            aria-label="End date"
            @change="loadExpenses"
          />

          <button class="btn-reset" @click="resetFilters">
            <i class="bi bi-arrow-counterclockwise"></i>
            Reset
          </button>

        </div>

        <!-- TABLE -->
        <div v-if="loading" class="loading-state">
          <div class="spinner-border text-primary"></div>
          <p>Loading expenses...</p>
        </div>

        <div v-else class="table-responsive">

          <table class="expense-table">

            <thead>
              <tr>
                <th>Expense ID</th>
                <th>Date</th>
                <th>Expense Details</th>
                <th>Category</th>
                <th>Paid To</th>
                <th>Payment Method</th>
                <th class="text-end">Amount</th>
                <th class="text-center">Action</th>
              </tr>
            </thead>

            <tbody>

              <tr
                v-for="expense in filteredExpenses"
                :key="expense.id"
              >

                <td>
                  <span class="expense-id">
                    {{ expense.expense_no }}
                  </span>
                </td>

                <td class="date-cell">
                  {{ formatDate(expense.expense_date) }}
                </td>

                <td>
                  <div class="expense-details">
                    <strong>{{ expense.title }}</strong>

                    <small v-if="expense.description">
                      {{ expense.description }}
                    </small>
                  </div>
                </td>

                <td>
                  <span class="category-badge">
                    {{ expense.category?.name || 'N/A' }}
                  </span>
                </td>

                <td>
                  {{ expense.paid_to || '—' }}
                </td>

                <td>
                  <span class="payment-method">
                    <i :class="paymentIcon(expense.payment_method)"></i>
                    {{ expense.payment_method }}
                  </span>
                </td>

                <td class="text-end amount-cell">
                  {{ money(expense.amount) }}
                </td>

                <td>
                  <div class="action-buttons">

                    <button
                      class="action-btn view-btn"
                      title="View details"
                      @click="viewExpense(expense)"
                    >
                      <i class="bi bi-eye"></i>
                    </button>

                    <button
                      class="action-btn edit-btn"
                      title="Edit expense"
                      @click="editExpense(expense)"
                    >
                      <i class="bi bi-pencil-square"></i>
                    </button>

                    <button
                      class="action-btn delete-btn"
                      title="Delete expense"
                      @click="deleteExpense(expense)"
                    >
                      <i class="bi bi-trash"></i>
                    </button>

                  </div>
                </td>

              </tr>

              <tr v-if="filteredExpenses.length === 0">

                <td colspan="8" class="empty-state">
                  <i class="bi bi-receipt"></i>
                  <h5>No expenses found</h5>
                  <p>Try changing the filters or add a new expense.</p>
                </td>

              </tr>

            </tbody>

            <tfoot v-if="filteredExpenses.length">

              <tr>
                <td colspan="6" class="total-label">
                  Total ({{ filteredExpenses.length }} records)
                </td>

                <td class="text-end">
                  {{ money(filteredTotal) }}
                </td>

                <td></td>
              </tr>

            </tfoot>

          </table>

        </div>

        <div class="table-footer">
          <span>
            Showing {{ filteredExpenses.length }} of {{ expenses.length }} expenses
          </span>

          <span>Currency: BDT (৳)</span>
        </div>

      </div>

    </div>

    <!-- ADD / EDIT MODAL -->
    <div
      v-if="showFormModal"
      class="modal-overlay"
      @click.self="closeFormModal"
    >

      <div class="expense-modal">

        <div class="modal-header">

          <div>
            <h5>
              {{ editingId ? 'Edit Expense' : 'Add New Expense' }}
            </h5>

            <p>Enter expense information</p>
          </div>

          <button class="modal-close" @click="closeFormModal">
            <i class="bi bi-x-lg"></i>
          </button>

        </div>

        <form @submit.prevent="saveExpense">

          <div class="modal-body">

            <div v-if="formError" class="form-error">
              <i class="bi bi-exclamation-circle"></i>
              {{ formError }}
            </div>

            <div class="form-grid">

              <div class="form-group full-width">

                <label>
                  Expense Title <span>*</span>
                </label>

                <input
                  v-model.trim="form.title"
                  type="text"
                  placeholder="e.g. Shop rent, electricity bill"
                  maxlength="150"
                  required
                />

              </div>

              <div class="form-group">

                <label>
                  Category <span>*</span>
                </label>

                <select v-model="form.expense_category_id" required>

                  <option value="" disabled>
                    Select category
                  </option>

                  <option
                    v-for="category in categories"
                    :key="category.id"
                    :value="String(category.id)"
                  >
                    {{ category.name }}
                  </option>

                </select>

              </div>

              <div class="form-group">

                <label>
                  Expense Date <span>*</span>
                </label>

                <input
                  v-model="form.expense_date"
                  type="date"
                  required
                />

              </div>

              <div class="form-group">

                <label>
                  Amount (৳) <span>*</span>
                </label>

                <input
                  v-model.number="form.amount"
                  type="number"
                  min="0.01"
                  step="0.01"
                  placeholder="0.00"
                  required
                />

              </div>

              <div class="form-group">

                <label>Paid To</label>

                <input
                  v-model.trim="form.paid_to"
                  type="text"
                  placeholder="Person or organization"
                  maxlength="150"
                />

              </div>

              <div class="form-group">

                <label>
                  Payment Method <span>*</span>
                </label>

                <select v-model="form.payment_method" required>
                  <option value="Cash">Cash</option>
                  <option value="Bank">Bank</option>
                  <option value="Mobile Banking">Mobile Banking</option>
                  <option value="Cheque">Cheque</option>
                  <option value="Other">Other</option>
                </select>

              </div>

              <div class="form-group full-width">

                <label>Description / Note</label>

                <textarea
                  v-model.trim="form.description"
                  rows="3"
                  placeholder="Additional details about this expense..."
                ></textarea>

              </div>

            </div>

          </div>

          <div class="modal-footer">

            <button
              type="button"
              class="btn-cancel"
              @click="closeFormModal"
            >
              Cancel
            </button>

            <button
              type="submit"
              class="btn-submit"
              :disabled="saving"
            >
              <span
                v-if="saving"
                class="spinner-border spinner-border-sm"
              ></span>

              <i v-else class="bi bi-check-lg"></i>

              {{ saving ? 'Saving...' : editingId ? 'Update Expense' : 'Save Expense' }}
            </button>

          </div>

        </form>

      </div>

    </div>

    <!-- VIEW DETAILS MODAL -->
    <div
      v-if="showViewModal && selectedExpense"
      class="modal-overlay"
      @click.self="showViewModal = false"
    >

      <div class="expense-modal view-modal">

        <div class="modal-header">

          <div>
            <h5>Expense Details</h5>
            <p>{{ selectedExpense.expense_no }}</p>
          </div>

          <button class="modal-close" @click="showViewModal = false">
            <i class="bi bi-x-lg"></i>
          </button>

        </div>

        <div class="modal-body">

          <div class="detail-title">

            <div class="detail-icon">
              <i class="bi bi-receipt-cutoff"></i>
            </div>

            <div>
              <h4>{{ selectedExpense.title }}</h4>

              <span class="category-badge">
                {{ selectedExpense.category?.name || 'N/A' }}
              </span>
            </div>

          </div>

          <div class="detail-grid">

            <div class="detail-item">
              <span>Expense ID</span>
              <strong>{{ selectedExpense.expense_no }}</strong>
            </div>

            <div class="detail-item">
              <span>Expense Date</span>
              <strong>{{ formatDate(selectedExpense.expense_date) }}</strong>
            </div>

            <div class="detail-item">
              <span>Amount</span>
              <strong class="text-primary">
                {{ money(selectedExpense.amount) }}
              </strong>
            </div>

            <div class="detail-item">
              <span>Paid To</span>
              <strong>{{ selectedExpense.paid_to || '—' }}</strong>
            </div>

            <div class="detail-item">
              <span>Payment Method</span>
              <strong>{{ selectedExpense.payment_method }}</strong>
            </div>

            <div class="detail-item">
              <span>Recorded By</span>
              <strong>{{ selectedExpense.recorded_by || '—' }}</strong>
            </div>

          </div>

          <div class="detail-note">

            <span>Description / Note</span>

            <p>
              {{ selectedExpense.description || 'No additional description provided.' }}
            </p>

          </div>

        </div>

        <div class="modal-footer">

          <button
            class="btn-cancel"
            @click="showViewModal = false"
          >
            Close
          </button>

          <button
            class="btn-submit"
            @click="showViewModal = false; editExpense(selectedExpense)"
          >
            <i class="bi bi-pencil-square"></i>
            Edit Expense
          </button>

        </div>

      </div>

    </div>

    <!-- TOAST -->
    <Transition name="toast">

      <div
        v-if="toast.message"
        class="expense-toast"
        :class="toast.type"
      >

        <i
          :class="toast.type === 'success'
            ? 'bi bi-check-circle-fill'
            : 'bi bi-exclamation-circle-fill'"
        ></i>

        {{ toast.message }}

        <button @click="toast.message = ''">
          <i class="bi bi-x"></i>
        </button>

      </div>

    </Transition>

  </div>
</template>

<script setup>
import { ref, computed, reactive, onMounted, onUnmounted } from 'vue'
import api from '@/services/api'
import SidebarMenuView from './SidebarMenuView.vue'

// --------------------------------------------------
// STATE
// --------------------------------------------------

const expenses = ref([])
const categories = ref([])
const categorySummary = ref([])

const loading = ref(false)
const saving = ref(false)

const search = ref('')
const filterCategory = ref('')
const dateFrom = ref('')
const dateTo = ref('')

const showFormModal = ref(false)
const showViewModal = ref(false)

const editingId = ref(null)
const selectedExpense = ref(null)

const formError = ref('')

const toast = reactive({
  message: '',
  type: 'success'
})

const summary = reactive({
  total_expenses: 0,
  this_month: 0,
  highest_category: 'N/A',
  highest_category_amount: 0,
  average_expense: 0
})

const today = getLocalDate()

function getLocalDate() {
  const date = new Date()

  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

// --------------------------------------------------
// FORM
// --------------------------------------------------

const blankForm = () => ({
  expense_category_id: '',
  title: '',
  description: '',
  paid_to: '',
  payment_method: 'Cash',
  amount: '',
  expense_date: today
})

const form = reactive(blankForm())

let searchTimer = null
let toastTimer = null

// --------------------------------------------------
// HELPERS
// --------------------------------------------------

function money(value) {
  return '৳' + Number(value || 0).toLocaleString('en-BD', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })
}

function formatDate(value) {
  if (!value) return '—'

  const date = value.substring(0, 10)
  const [year, month, day] = date.split('-')

  return `${day}/${month}/${year}`
}

function paymentIcon(method) {
  const icons = {
    Cash: 'bi bi-cash',
    Bank: 'bi bi-bank',
    'Mobile Banking': 'bi bi-phone',
    Cheque: 'bi bi-receipt',
    Other: 'bi bi-wallet2'
  }

  return icons[method] || 'bi bi-wallet2'
}

function showToast(message, type = 'success') {
  toast.message = message
  toast.type = type

  if (toastTimer) {
    clearTimeout(toastTimer)
  }

  toastTimer = setTimeout(() => {
    toast.message = ''
  }, 3000)
}

// --------------------------------------------------
// LOAD CATEGORIES
// --------------------------------------------------

async function loadCategories() {
  try {
    const response = await api.get('/expense-categories')

    const data = response.data.categories || response.data

    categories.value = Array.isArray(data)
      ? data.filter(category => category.status === 'Active')
      : []

  } catch (error) {
    console.error('Category loading failed:', error)
    showToast('Failed to load expense categories.', 'error')
  }
}

// --------------------------------------------------
// LOAD EXPENSES
// --------------------------------------------------

async function loadExpenses() {
  loading.value = true

  try {
    const params = {}

    if (search.value.trim()) {
      params.search = search.value.trim()
    }

    if (filterCategory.value) {
      params.category_id = filterCategory.value
    }

    if (dateFrom.value) {
      params.from_date = dateFrom.value
    }

    if (dateTo.value) {
      params.to_date = dateTo.value
    }

    const response = await api.get('/expenses', { params })

    const data = response.data

    expenses.value = data.expenses || []

    categorySummary.value = (data.category_summary || []).map((item, index) => {
      const colors = ['purple', 'blue', 'orange', 'green', 'red', 'pink']

      const icons = [
        'bi-wallet2',
        'bi-cash',
        'bi-receipt',
        'bi-box-seam',
        'bi-tools',
        'bi-three-dots'
      ]

      return {
        ...item,
        color: colors[index % colors.length],
        icon: icons[index % icons.length]
      }
    })

    Object.assign(summary, {
      total_expenses: data.summary?.total_expenses || 0,
      this_month: data.summary?.this_month || 0,
      highest_category: data.summary?.highest_category || 'N/A',
      highest_category_amount: data.summary?.highest_category_amount || 0,
      average_expense: data.summary?.average_expense || 0
    })

  } catch (error) {
    console.error('Expense loading failed:', error)

    showToast(
      error.response?.data?.message || 'Failed to load expenses.',
      'error'
    )

  } finally {
    loading.value = false
  }
}

// --------------------------------------------------
// FILTERS
// --------------------------------------------------

function searchExpenses() {
  clearTimeout(searchTimer)

  searchTimer = setTimeout(() => {
    loadExpenses()
  }, 400)
}

function resetFilters() {
  search.value = ''
  filterCategory.value = ''
  dateFrom.value = ''
  dateTo.value = ''

  loadExpenses()
}

// --------------------------------------------------
// FILTERED DATA
// --------------------------------------------------

const filteredExpenses = computed(() => {
  return expenses.value
})

const filteredTotal = computed(() => {
  return filteredExpenses.value.reduce(
    (sum, expense) => sum + Number(expense.amount || 0),
    0
  )
})

// --------------------------------------------------
// ADD EXPENSE
// --------------------------------------------------

function openAddModal() {
  editingId.value = null
  Object.assign(form, blankForm())

  formError.value = ''
  showFormModal.value = true
}

// --------------------------------------------------
// EDIT EXPENSE
// --------------------------------------------------

function editExpense(expense) {
  editingId.value = expense.id

  Object.assign(form, {
    expense_category_id: String(expense.expense_category_id),
    title: expense.title,
    description: expense.description || '',
    paid_to: expense.paid_to || '',
    payment_method: expense.payment_method,
    amount: Number(expense.amount),
    expense_date: expense.expense_date?.substring(0, 10)
  })

  formError.value = ''
  showFormModal.value = true
}

// --------------------------------------------------
// CLOSE FORM
// --------------------------------------------------

function closeFormModal() {
  showFormModal.value = false
  formError.value = ''
}

// --------------------------------------------------
// SAVE EXPENSE
// --------------------------------------------------

async function saveExpense() {
  formError.value = ''

  if (Number(form.amount) <= 0) {
    formError.value = 'Amount must be greater than zero.'
    return
  }

  if (!form.expense_category_id) {
    formError.value = 'Please select an expense category.'
    return
  }

  saving.value = true

  try {
    const payload = {
      expense_category_id: Number(form.expense_category_id),
      title: form.title,
      description: form.description || null,
      paid_to: form.paid_to || null,
      payment_method: form.payment_method,
      amount: Number(form.amount),
      expense_date: form.expense_date
    }

    if (editingId.value) {
      await api.put(`/expenses/${editingId.value}`, payload)

      showToast('Expense updated successfully.')

    } else {
      await api.post('/expenses', payload)

      showToast('New expense added successfully.')
    }

    closeFormModal()

    await loadExpenses()

  } catch (error) {
    console.error('Save expense error:', error)

    const errors = error.response?.data?.errors

    formError.value = errors
      ? Object.values(errors).flat().join(' ')
      : error.response?.data?.message || 'Failed to save expense.'

  } finally {
    saving.value = false
  }
}

// --------------------------------------------------
// VIEW EXPENSE
// --------------------------------------------------

function viewExpense(expense) {
  selectedExpense.value = expense
  showViewModal.value = true
}

// --------------------------------------------------
// DELETE EXPENSE
// --------------------------------------------------

async function deleteExpense(expense) {
  const confirmed = window.confirm(
    `Are you sure you want to delete "${expense.title}"?`
  )

  if (!confirmed) return

  try {
    await api.delete(`/expenses/${expense.id}`)

    showToast('Expense deleted successfully.')

    await loadExpenses()

  } catch (error) {
    console.error('Delete expense error:', error)

    showToast(
      error.response?.data?.message || 'Failed to delete expense.',
      'error'
    )
  }
}

// --------------------------------------------------
// EXPORT CSV
// --------------------------------------------------

function exportCSV() {
  if (!filteredExpenses.value.length) {
    showToast('No expense records to export.', 'error')
    return
  }

  const headers = [
    'Expense ID',
    'Date',
    'Title',
    'Description',
    'Category',
    'Paid To',
    'Payment Method',
    'Amount'
  ]

  const rows = filteredExpenses.value.map(expense => [
    expense.expense_no,
    expense.expense_date,
    expense.title,
    expense.description || '',
    expense.category?.name || '',
    expense.paid_to || '',
    expense.payment_method,
    expense.amount
  ])

  const escapeCSV = value =>
    `"${String(value ?? '').replace(/"/g, '""')}"`

  const csv = [headers, ...rows]
    .map(row => row.map(escapeCSV).join(','))
    .join('\r\n')

  const blob = new Blob(['\uFEFF' + csv], {
    type: 'text/csv;charset=utf-8;'
  })

  const url = URL.createObjectURL(blob)

  const link = document.createElement('a')

  link.href = url
  link.download = `expenses-${today}.csv`

  document.body.appendChild(link)

  link.click()
  link.remove()

  URL.revokeObjectURL(url)

  showToast('Expense report exported successfully.')
}

// --------------------------------------------------
// LIFECYCLE
// --------------------------------------------------

onMounted(async () => {
  await Promise.all([
    loadCategories(),
    loadExpenses()
  ])
})

onUnmounted(() => {
  clearTimeout(searchTimer)
  clearTimeout(toastTimer)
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

.expense-content {
  flex: 1;
  min-width: 0;
  width: 100%;
  padding: 28px;
  box-sizing: border-box;
}

.page-header,
.table-heading,
.section-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.page-header {
  margin-bottom: 24px;
}

.page-header h2 {
  font-size: 25px;
  font-weight: 750;
  margin: 0 0 6px;
  color: #172033;
}

.page-header p,
.table-heading p,
.section-heading p {
  margin: 0;
  color: #8590a3;
  font-size: 13px;
}

.btn-add,
.btn-submit {
  border: 0;
  border-radius: 8px;
  background: #4f46e5;
  color: #fff;
  padding: 11px 17px;
  font-size: 13px;
  font-weight: 650;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: background 0.2s, transform 0.2s;
}

.btn-add:hover,
.btn-submit:hover {
  background: #4338ca;
}

.btn-add:disabled,
.btn-submit:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 17px;
  margin-bottom: 24px;
}

.summary-card {
  background: #fff;
  border: 1px solid #e9edf4;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 15px;
  min-width: 0;
  box-shadow: 0 3px 12px rgb(27 39 68 / 3%);
}

.summary-icon,
.category-icon {
  flex: 0 0 auto;
  width: 47px;
  height: 47px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  font-size: 21px;
}

.summary-card span {
  display: block;
  color: #7b8598;
  font-size: 12px;
  margin-bottom: 5px;
}

.summary-card h3 {
  font-size: 21px;
  font-weight: 750;
  color: #202b3e;
  margin: 0 0 5px;
  overflow-wrap: anywhere;
}

.summary-card small {
  font-size: 11px;
  color: #9ba4b3;
}

.category-summary-name {
  font-size: 17px !important;
}

.purple {
  background: #eeecff;
  color: #6558df;
}

.blue {
  background: #e6f1ff;
  color: #2673d9;
}

.orange {
  background: #fff0dd;
  color: #df8a19;
}

.red {
  background: #ffebeb;
  color: #e05252;
}

.green {
  background: #e2f8ee;
  color: #219b68;
}

.pink {
  background: #ffe8f1;
  color: #d84d8c;
}

.category-section,
.table-section {
  background: #fff;
  border: 1px solid #e9edf4;
  border-radius: 12px;
  box-shadow: 0 3px 12px rgb(27 39 68 / 3%);
}

.category-section {
  padding: 22px;
  margin-bottom: 24px;
}

.section-heading {
  margin-bottom: 18px;
}

.section-heading h5,
.table-heading h5 {
  font-size: 16px;
  font-weight: 750;
  color: #202b3e;
  margin: 0 0 5px;
}

.category-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 12px;
}

.category-card {
  min-width: 0;
  padding: 15px;
  border: 1px solid #edf0f6;
  border-radius: 10px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.category-icon {
  width: 39px;
  height: 39px;
  border-radius: 10px;
  font-size: 17px;
}

.category-info {
  min-width: 0;
  flex: 1;
}

.category-info span {
  color: #8993a4;
  font-size: 11px;
  display: block;
  margin-bottom: 4px;
}

.category-info h4 {
  margin: 0;
  font-size: 14px;
  font-weight: 750;
  color: #273247;
  overflow-wrap: anywhere;
}

.category-count {
  align-self: flex-start;
  font-size: 10px;
  color: #6b7280;
  background: #f2f4f8;
  padding: 4px 7px;
  border-radius: 20px;
}

.empty-category {
  padding: 30px;
  text-align: center;
  color: #929baa;
}

.empty-category i {
  font-size: 28px;
}

.empty-category p {
  margin: 8px 0 0;
  font-size: 13px;
}

.table-section {
  overflow: hidden;
}

.table-heading {
  padding: 22px 22px 18px;
}

.btn-export,
.btn-reset,
.btn-cancel {
  background: #fff;
  border: 1px solid #dfe4ed;
  border-radius: 7px;
  padding: 9px 13px;
  color: #485368;
  font-size: 12px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  white-space: nowrap;
  cursor: pointer;
}

.btn-export:hover,
.btn-reset:hover,
.btn-cancel:hover {
  background: #f7f8fc;
}

.filter-grid {
  display: grid;
  grid-template-columns: minmax(190px, 2fr) repeat(3, minmax(115px, 1fr)) auto;
  gap: 10px;
  padding: 0 22px 19px;
}

.search-box {
  display: flex;
  align-items: center;
  gap: 9px;
  min-width: 0;
  border: 1px solid #e0e5ee;
  border-radius: 7px;
  padding: 0 11px;
  color: #909bad;
}

.search-box input {
  width: 100%;
  min-width: 0;
  border: 0;
  outline: none;
  padding: 10px 0;
  font-size: 12px;
  color: #344054;
  background: transparent;
}

.filter-control {
  width: 100%;
  min-width: 0;
  border: 1px solid #e0e5ee;
  border-radius: 7px;
  padding: 10px;
  font-size: 12px;
  outline: none;
  color: #485368;
  background-color: #fff;
}

.filter-control:focus,
.search-box:focus-within {
  border-color: #8178ef;
  box-shadow: 0 0 0 3px rgb(99 91 230 / 9%);
}

.expense-table {
  width: 100%;
  border-collapse: collapse;
  white-space: nowrap;
}

.expense-table thead {
  background: #f7f8fc;
}

.expense-table th {
  color: #788398;
  font-size: 11px;
  font-weight: 700;
  padding: 13px 14px;
  border-top: 1px solid #edf0f5;
  border-bottom: 1px solid #edf0f5;
}

.expense-table td {
  padding: 15px 14px;
  border-bottom: 1px solid #f0f2f7;
  font-size: 12px;
  color: #4a5568;
  vertical-align: middle;
}

.expense-table tbody tr:hover {
  background: #fbfcff;
}

.expense-id {
  color: #5147cf;
  font-weight: 700;
  font-size: 11px;
}

.date-cell {
  color: #68758a !important;
}

.expense-details {
  display: flex;
  flex-direction: column;
  gap: 5px;
  white-space: normal;
  min-width: 130px;
}

.expense-details strong {
  color: #293449;
  font-size: 12px;
  font-weight: 700;
}

.expense-details small {
  color: #929bad;
  font-size: 10px;
  max-width: 200px;
}

.category-badge {
  display: inline-flex;
  align-items: center;
  border-radius: 5px;
  padding: 5px 8px;
  background: #f0efff;
  color: #6256cf;
  font-size: 10px;
  font-weight: 650;
}

.payment-method {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: #647087;
  font-size: 11px;
}

.amount-cell {
  color: #273247 !important;
  font-weight: 700;
}

.action-buttons {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
}

.action-btn {
  width: 29px;
  height: 29px;
  border: 1px solid transparent;
  border-radius: 6px;
  display: grid;
  place-items: center;
  font-size: 13px;
  background: transparent;
  transition: 0.2s;
  cursor: pointer;
}

.view-btn {
  color: #3478d4;
  background: #eaf3ff;
}

.edit-btn {
  color: #a36c0c;
  background: #fff3d9;
}

.delete-btn {
  color: #d94343;
  background: #ffebeb;
}

.view-btn:hover {
  background: #d9e9ff;
}

.edit-btn:hover {
  background: #ffe9b6;
}

.delete-btn:hover {
  background: #ffdada;
}

.expense-table tfoot {
  background: #f8f9fd;
}

.expense-table tfoot td {
  color: #263248;
  font-weight: 750;
  border-bottom: 0;
}

.total-label {
  text-align: right;
}

.empty-state {
  text-align: center;
  padding: 55px 15px !important;
  color: #8c96a8 !important;
}

.empty-state > i {
  font-size: 33px;
  color: #c4cada;
}

.empty-state h5 {
  color: #596579;
  font-size: 14px;
  margin: 12px 0 5px;
}

.empty-state p {
  font-size: 12px;
  margin: 0;
}

.loading-state {
  text-align: center;
  padding: 55px;
  color: #8c96a8;
}

.loading-state p {
  margin-top: 12px;
  font-size: 13px;
}

.table-footer {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 22px;
  color: #929bad;
  font-size: 11px;
  background: #fff;
}

.modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 2000;
  padding: 22px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgb(17 24 39 / 52%);
  overflow-y: auto;
  backdrop-filter: blur(3px);
}

.expense-modal {
  width: 100%;
  max-width: 680px;
  max-height: calc(100vh - 44px);
  overflow-y: auto;
  border-radius: 13px;
  background: #fff;
  box-shadow: 0 20px 70px rgb(0 0 0 / 20%);
  animation: modalIn 0.2s ease-out;
}

.view-modal {
  max-width: 600px;
}

@keyframes modalIn {
  from {
    opacity: 0;
    transform: translateY(8px) scale(0.99);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 15px;
  padding: 22px 24px;
  border-bottom: 1px solid #edf0f5;
}

.modal-header h5 {
  margin: 0 0 5px;
  font-size: 17px;
  font-weight: 750;
  color: #202b3e;
}

.modal-header p {
  margin: 0;
  color: #929bad;
  font-size: 12px;
}

.modal-close {
  border: 0;
  background: #f3f4f8;
  color: #687386;
  border-radius: 7px;
  width: 32px;
  height: 32px;
  display: grid;
  place-items: center;
  cursor: pointer;
}

.modal-close:hover {
  background: #e8ebf2;
}

.modal-body {
  padding: 23px 24px;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 17px;
}

.form-group {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.form-group.full-width {
  grid-column: 1 / -1;
}

.form-group label {
  font-size: 12px;
  font-weight: 700;
  color: #414c60;
}

.form-group label span {
  color: #e34f4f;
}

.form-group input,
.form-group select,
.form-group textarea {
  width: 100%;
  border: 1px solid #dfe4ed;
  border-radius: 7px;
  padding: 11px 12px;
  color: #344054;
  background: #fff;
  outline: none;
  font-family: inherit;
  font-size: 12px;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.form-group textarea {
  resize: vertical;
  min-height: 80px;
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  border-color: #8178ef;
  box-shadow: 0 0 0 3px rgb(99 91 230 / 9%);
}

.form-error {
  margin-bottom: 17px;
  padding: 11px;
  color: #d43d3d;
  background: #fff0f0;
  border-radius: 7px;
  font-size: 12px;
}

.modal-footer {
  padding: 16px 24px 21px;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  border-top: 1px solid #edf0f5;
}

.btn-cancel,
.btn-submit {
  min-height: 39px;
  padding: 10px 15px;
  cursor: pointer;
}

.detail-title {
  display: flex;
  align-items: center;
  gap: 13px;
  padding-bottom: 21px;
  border-bottom: 1px solid #edf0f5;
}

.detail-icon {
  width: 50px;
  height: 50px;
  border-radius: 11px;
  display: grid;
  place-items: center;
  color: #6256df;
  background: #eeecff;
  font-size: 22px;
}

.detail-title h4 {
  margin: 0 0 8px;
  font-size: 16px;
  font-weight: 750;
  color: #263248;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
  padding: 22px 0;
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.detail-item > span {
  font-size: 11px;
  color: #8a94a6;
}

.detail-item strong {
  color: #303b50;
  font-size: 12px;
  overflow-wrap: anywhere;
}

.detail-note {
  border-radius: 8px;
  padding: 14px;
  background: #f8f9fd;
}

.detail-note > span {
  font-size: 11px;
  color: #8a94a6;
}

.detail-note p {
  margin: 7px 0 0;
  color: #5e697d;
  font-size: 12px;
  line-height: 1.6;
  overflow-wrap: anywhere;
}

.expense-toast {
  position: fixed;
  right: 24px;
  bottom: 24px;
  z-index: 3000;
  max-width: calc(100vw - 32px);
  padding: 14px 16px;
  border-radius: 9px;
  display: flex;
  align-items: center;
  gap: 10px;
  color: #fff;
  background: #15845d;
  box-shadow: 0 8px 28px rgb(0 0 0 / 16%);
  font-size: 13px;
}

.expense-toast.error {
  background: #d94343;
}

.expense-toast button {
  margin-left: 8px;
  border: 0;
  color: inherit;
  background: transparent;
  font-size: 17px;
  cursor: pointer;
}

.toast-enter-active,
.toast-leave-active {
  transition: all 0.2s ease;
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(8px);
}

@media (max-width: 1450px) {
  .expense-content {
    padding: 22px;
  }

  .summary-grid {
    gap: 12px;
  }

  .summary-card {
    padding: 15px;
    gap: 11px;
  }

  .summary-icon {
    width: 41px;
    height: 41px;
    font-size: 18px;
  }

  .summary-card h3 {
    font-size: 18px;
  }

  .category-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .filter-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .search-box {
    grid-column: span 2;
  }
}

@media (max-width: 992px) {
  .expense-content {
    padding: 20px;
  }

  .summary-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .category-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 576px) {
  .expense-content {
    padding: 14px;
  }

  .page-header {
    align-items: flex-start;
  }

  .page-header h2 {
    font-size: 21px;
  }

  .page-header p {
    max-width: 210px;
    line-height: 1.5;
  }

  .btn-add {
    padding: 10px 11px;
    font-size: 11px;
  }

  .summary-grid {
    gap: 10px;
  }

  .summary-card {
    align-items: flex-start;
    flex-direction: column;
    padding: 13px;
  }

  .summary-card h3 {
    font-size: 17px;
  }

  .category-section {
    padding: 15px;
  }

  .category-grid {
    grid-template-columns: 1fr;
  }

  .category-card {
    padding: 12px;
  }

  .table-heading {
    padding: 17px 15px;
    align-items: flex-start;
  }

  .filter-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    padding: 0 15px 15px;
  }

  .search-box {
    grid-column: 1 / -1;
  }

  .filter-control {
    font-size: 11px;
    padding: 9px 7px;
  }

  .btn-reset {
    min-height: 36px;
  }

  .expense-table th,
  .expense-table td {
    padding: 12px 10px;
  }

  .table-footer {
    padding: 13px 15px;
    flex-direction: column;
    gap: 6px;
  }

  .modal-overlay {
    padding: 10px;
    align-items: flex-start;
  }

  .expense-modal {
    max-height: calc(100vh - 20px);
    margin: auto 0;
  }

  .modal-header,
  .modal-body {
    padding: 17px;
  }

  .form-grid {
    grid-template-columns: 1fr;
    gap: 14px;
  }

  .form-group.full-width {
    grid-column: auto;
  }

  .modal-footer {
    padding: 14px 17px 17px;
  }

  .detail-grid {
    gap: 15px 10px;
  }

  .expense-toast {
    left: 12px;
    right: 12px;
    bottom: 12px;
  }
}
</style>