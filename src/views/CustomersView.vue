<template>
  <div class="app-layout">
    <SidebarMenuView />

    <div class="customers-page">
      <!-- PAGE HEADER -->
      <div class="page-header">
        <div>
          <div class="breadcrumb-text">
            Dashboard <i class="bi bi-chevron-right"></i> Customers
          </div>
          <h2>Customers</h2>
          <p>Manage your customers and track their purchase history.</p>
        </div>

        <button class="btn-primary-custom" @click="openAddModal">
          <i class="bi bi-plus-lg"></i>
          Add Customer
        </button>
      </div>

      <!-- SUMMARY CARDS -->
      <div class="summary-grid">
        <div class="summary-card">
          <div class="summary-icon blue">
            <i class="bi bi-people"></i>
          </div>
          <div>
            <span>Total Customers</span>
            <h3>{{ customers.length }}</h3>
            <small>Registered customers</small>
          </div>
        </div>

        <div class="summary-card">
          <div class="summary-icon green">
            <i class="bi bi-currency-dollar"></i>
          </div>
          <div>
            <span>Total Purchases</span>
            <h3>{{ money(totalPurchases) }}</h3>
            <small>Across customer accounts</small>
          </div>
        </div>

        <div class="summary-card">
          <div class="summary-icon orange">
            <i class="bi bi-wallet2"></i>
          </div>
          <div>
            <span>Total Due</span>
            <h3>{{ money(totalDue) }}</h3>
            <small>Outstanding customer balances</small>
          </div>
        </div>

        <div class="summary-card">
          <div class="summary-icon purple">
            <i class="bi bi-person-check"></i>
          </div>
          <div>
            <span>Customers With Due</span>
            <h3>{{ customersWithDue }}</h3>
            <small>Accounts with unpaid balances</small>
          </div>
        </div>
      </div>

      <!-- CUSTOMER TABLE -->
      <section class="content-card">
        <div class="table-heading">
          <div>
            <h5>Customer List</h5>
            <p>View and manage your registered customers.</p>
          </div>

          <button class="btn-outline-custom" @click="resetFilters">
            <i class="bi bi-arrow-counterclockwise"></i>
            Reset
          </button>
        </div>

        <div class="filters-row">
          <div class="search-box">
            <i class="bi bi-search"></i>
            <input
              v-model="search"
              type="search"
              placeholder="Search name, phone or customer ID..."
            />
            <button
              v-if="search"
              class="clear-search"
              @click="search = ''"
              aria-label="Clear search"
            >
              <i class="bi bi-x-lg"></i>
            </button>
          </div>

          <select v-model="dueFilter" class="filter-select">
            <option value="all">All Customers</option>
            <option value="due">Customers With Due</option>
            <option value="clear">No Due Balance</option>
          </select>
        </div>

        <div v-if="loading" class="loading-state">
          <div class="spinner-border text-primary"></div>
          <p>Loading customers...</p>
        </div>

        <div v-else class="table-responsive">
          <table class="customer-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Phone Number</th>
                <th>Total Purchase</th>
                <th>Paid Amount</th>
                <th>Due Balance</th>
                <th>Status</th>
                <th class="text-end">Actions</th>
              </tr>
            </thead>

            <tbody>
              <tr v-for="customer in filteredCustomers" :key="customer.id">
                <td>
                  <div class="customer-info">
                    <div class="customer-avatar" :class="avatarClass(customer.name)">
                      {{ initials(customer.name) }}
                    </div>
                    <div>
                      <strong>{{ customer.name }}</strong>
                      <small>{{ customer.customerId }}</small>
                    </div>
                  </div>
                </td>

                <td>
                  <span class="phone-text">
                    <i class="bi bi-telephone"></i>
                    {{ customer.phone || 'Not provided' }}
                  </span>
                </td>

                <td class="amount">{{ money(customer.totalPurchase) }}</td>
                <td class="amount">{{ money(customer.paidAmount) }}</td>

                <td>
                  <span
                    class="due-amount"
                    :class="{ 'no-due': customer.dueBalance <= 0 }"
                  >
                    {{ money(customer.dueBalance) }}
                  </span>
                </td>

                <td>
                  <span
                    class="status-badge"
                    :class="customer.dueBalance > 0 ? 'status-due' : 'status-clear'"
                  >
                    <i
                      class="bi"
                      :class="customer.dueBalance > 0 ? 'bi-clock-history' : 'bi-check-circle'"
                    ></i>
                    {{ customer.dueBalance > 0 ? 'Due' : 'Clear' }}
                  </span>
                </td>

                <td>
                  <div class="action-buttons">
                    <button
                      class="action-btn view-btn"
                      title="View customer"
                      @click="viewCustomer(customer)"
                    >
                      <i class="bi bi-eye"></i>
                    </button>

                    <button
                      class="action-btn edit-btn"
                      title="Edit customer"
                      @click="openEditModal(customer)"
                    >
                      <i class="bi bi-pencil-square"></i>
                    </button>

                    <button
                      class="action-btn delete-btn"
                      title="Delete customer"
                      @click="deleteCustomer(customer)"
                    >
                      <i class="bi bi-trash3"></i>
                    </button>
                  </div>
                </td>
              </tr>

              <tr v-if="filteredCustomers.length === 0">
                <td colspan="7">
                  <div class="empty-state">
                    <i class="bi bi-people"></i>
                    <h5>No customers found</h5>
                    <p>Try another search or add a new customer.</p>
                    <button class="btn-primary-custom" @click="openAddModal">
                      <i class="bi bi-plus-lg"></i>
                      Add Customer
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="table-footer">
          <span>
            Showing {{ filteredCustomers.length }} of {{ customers.length }} customers
          </span>
          <span class="demo-note">
            <i class="bi bi-database-check"></i>
            Live database
          </span>
        </div>
      </section>

      <!-- ADD / EDIT MODAL -->
      <div
        v-if="showFormModal"
        class="modal-overlay"
        @click.self="closeFormModal"
        @keydown.esc="closeFormModal"
      >
        <section class="customer-modal" role="dialog" aria-modal="true">
          <div class="modal-header-custom">
            <div>
              <h4>{{ editingId ? 'Edit Customer' : 'Add New Customer' }}</h4>
              <p>
                {{
                  editingId
                    ? 'Update the customer information below.'
                    : 'Enter the customer details to create a record.'
                }}
              </p>
            </div>

            <button class="modal-close" @click="closeFormModal" aria-label="Close">
              <i class="bi bi-x-lg"></i>
            </button>
          </div>

          <form @submit.prevent="saveCustomer">
            <div class="form-grid">
              <div class="form-field full-width">
                <label>Customer Name <span>*</span></label>
                <input
                  v-model.trim="form.name"
                  type="text"
                  placeholder="Enter full name"
                  required
                  maxlength="100"
                />
              </div>

              <div class="form-field">
                <label>Mobile Number</label>
                <input
                  v-model.trim="form.phone"
                  type="tel"
                  placeholder="01XXXXXXXXX"
                  maxlength="20"
                />
              </div>

              <div class="form-field">
                <label>Email Address</label>
                <input
                  v-model.trim="form.email"
                  type="email"
                  placeholder="customer@example.com"
                  maxlength="150"
                />
              </div>

              <div class="form-field full-width">
                <label>Address</label>
                <textarea
                  v-model.trim="form.address"
                  rows="3"
                  placeholder="Enter customer address"
                  maxlength="500"
                ></textarea>
              </div>

              <div class="form-field full-width">
                <label>Opening Due</label>
                <input
                  v-model.number="form.opening_due"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                />
              </div>

              <div class="form-field full-width">
                <label>Notes</label>
                <textarea
                  v-model.trim="form.notes"
                  rows="2"
                  placeholder="Optional notes"
                  maxlength="1000"
                ></textarea>
              </div>
            </div>

            <div class="modal-footer-custom">
              <button type="button" class="btn-outline-custom" @click="closeFormModal">
                Cancel
              </button>
              <button type="submit" class="btn-primary-custom" :disabled="saving">
                <i class="bi" :class="editingId ? 'bi-check-lg' : 'bi-plus-lg'"></i>
                {{ saving ? 'Saving...' : editingId ? 'Update Customer' : 'Save Customer' }}
              </button>
            </div>
          </form>
        </section>
      </div>

      <!-- VIEW CUSTOMER MODAL -->
      <div
        v-if="selectedCustomer"
        class="modal-overlay"
        @click.self="selectedCustomer = null"
      >
        <section class="customer-modal view-modal" role="dialog" aria-modal="true">
          <div class="modal-header-custom">
            <div>
              <h4>Customer Details</h4>
              <p>Customer profile and account summary.</p>
            </div>
            <button class="modal-close" @click="selectedCustomer = null">
              <i class="bi bi-x-lg"></i>
            </button>
          </div>

          <div class="profile-heading">
            <div class="profile-avatar">
              {{ initials(selectedCustomer.name) }}
            </div>
            <div>
              <h3>{{ selectedCustomer.name }}</h3>
              <p>{{ selectedCustomer.customerId }}</p>
              <span
                class="status-badge"
                :class="selectedCustomer.dueBalance > 0 ? 'status-due' : 'status-clear'"
              >
                {{ selectedCustomer.dueBalance > 0 ? 'Outstanding Due' : 'No Due Balance' }}
              </span>
            </div>
          </div>

          <div class="detail-list">
            <div>
              <span><i class="bi bi-telephone"></i> Mobile</span>
              <strong>{{ selectedCustomer.phone || 'Not provided' }}</strong>
            </div>
            <div>
              <span><i class="bi bi-envelope"></i> Email</span>
              <strong>{{ selectedCustomer.email || 'Not provided' }}</strong>
            </div>
            <div>
              <span><i class="bi bi-geo-alt"></i> Address</span>
              <strong>{{ selectedCustomer.address || 'Not provided' }}</strong>
            </div>
            <div>
              <span><i class="bi bi-calendar3"></i> Added On</span>
              <strong>{{ selectedCustomer.createdAt || '—' }}</strong>
            </div>
            <div>
              <span><i class="bi bi-journal-text"></i> Notes</span>
              <strong>{{ selectedCustomer.notes || 'No notes' }}</strong>
            </div>
          </div>

          <div class="account-summary">
            <div>
              <span>Total Purchase</span>
              <strong>{{ money(selectedCustomer.totalPurchase) }}</strong>
            </div>
            <div>
              <span>Paid Amount</span>
              <strong class="paid-text">{{ money(selectedCustomer.paidAmount) }}</strong>
            </div>
            <div>
              <span>Due Balance</span>
              <strong class="due-text">{{ money(selectedCustomer.dueBalance) }}</strong>
            </div>
          </div>

          <div class="modal-footer-custom">
            <button class="btn-outline-custom" @click="selectedCustomer = null">
              Close
            </button>
            <button class="btn-primary-custom" @click="editSelectedCustomer">
              <i class="bi bi-pencil-square"></i>
              Edit Customer
            </button>
          </div>
        </section>
      </div>

      <!-- FEEDBACK MESSAGE -->
      <div v-if="toast.message" class="toast-message" :class="toast.type">
        <i
          class="bi"
          :class="toast.type === 'success' ? 'bi-check-circle-fill' : 'bi-exclamation-circle-fill'"
        ></i>
        {{ toast.message }}
        <button @click="toast.message = ''" aria-label="Dismiss">
          <i class="bi bi-x"></i>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import SidebarMenuView from './SidebarMenuView.vue'
import api from '../services/api'

const customers = ref([])
const loading = ref(false)
const search = ref('')
const dueFilter = ref('all')
const showFormModal = ref(false)
const selectedCustomer = ref(null)
const editingId = ref(null)
const saving = ref(false)

const toast = reactive({
  message: '',
  type: 'success',
})

const emptyForm = () => ({
  name: '',
  phone: '',
  email: '',
  address: '',
  notes: '',
  opening_due: 0,
})

const form = reactive(emptyForm())

// CUSTOMER DATA
function normalizeCustomer(customer) {
  const openingDue = Number(customer.opening_due || 0)

  return {
    id: customer.id,
    customerId: customer.customer_id,
    name: customer.name || '',
    phone: customer.phone || '',
    email: customer.email || '',
    address: customer.address || '',
    notes: customer.notes || '',
    totalPurchase: Number(customer.total_purchase || 0),
    paidAmount: Number(customer.paid_amount || 0),
    dueBalance: Number(customer.due_balance ?? openingDue),
    createdAt: customer.created_at
      ? new Date(customer.created_at).toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        })
      : '',
    openingDue,
    isActive: customer.is_active ?? true,
  }
}

// SUMMARY
const totalPurchases = computed(() =>
  customers.value.reduce((sum, customer) => sum + customer.totalPurchase, 0)
)

const totalDue = computed(() =>
  customers.value.reduce((sum, customer) => sum + customer.dueBalance, 0)
)

const customersWithDue = computed(() =>
  customers.value.filter(customer => customer.dueBalance > 0).length
)

const filteredCustomers = computed(() => {
  const term = search.value.trim().toLowerCase()

  return customers.value.filter(customer => {
    const matchesSearch =
      !term ||
      customer.name.toLowerCase().includes(term) ||
      customer.phone.toLowerCase().includes(term) ||
      customer.customerId.toLowerCase().includes(term)

    const matchesDue =
      dueFilter.value === 'all' ||
      (dueFilter.value === 'due' && customer.dueBalance > 0) ||
      (dueFilter.value === 'clear' && customer.dueBalance <= 0)

    return matchesSearch && matchesDue
  })
})

// API: LOAD CUSTOMERS
async function fetchCustomers() {
  loading.value = true

  try {
    const response = await api.get('/customers', {
      params: {
        search: search.value || undefined,
        due: dueFilter.value !== 'all' ? dueFilter.value : undefined,
      },
    })

    const data = response.data.customers || []

    customers.value = data.map(normalizeCustomer)
  } catch (error) {
    notify(
      error.response?.data?.message || 'Failed to load customers.',
      'error'
    )
  } finally {
    loading.value = false
  }
}

// API: SAVE CUSTOMER
async function saveCustomer() {
  if (!form.name.trim()) {
    notify('Customer name is required.', 'error')
    return
  }

  saving.value = true

  const payload = {
    name: form.name.trim(),
    phone: form.phone.trim() || null,
    email: form.email.trim() || null,
    address: form.address.trim() || null,
    notes: form.notes.trim() || null,
    opening_due: Number(form.opening_due || 0),
  }

  try {
    if (editingId.value !== null) {
      await api.put(`/customers/${editingId.value}`, payload)
      notify('Customer updated successfully.')
    } else {
      await api.post('/customers', payload)
      notify('Customer added successfully.')
    }

    closeFormModal()
    await fetchCustomers()
  } catch (error) {
    const errors = error.response?.data?.errors

    if (errors) {
      notify(Object.values(errors).flat()[0], 'error')
    } else {
      notify(
        error.response?.data?.message || 'Failed to save customer.',
        'error'
      )
    }
  } finally {
    saving.value = false
  }
}

// API: DELETE CUSTOMER
async function deleteCustomer(customer) {
  const confirmed = window.confirm(
    `Are you sure you want to delete ${customer.name}?`
  )

  if (!confirmed) return

  try {
    await api.delete(`/customers/${customer.id}`)
    notify('Customer deleted successfully.')
    await fetchCustomers()
  } catch (error) {
    notify(
      error.response?.data?.message || 'Failed to delete customer.',
      'error'
    )
  }
}

// VIEW CUSTOMER
async function viewCustomer(customer) {
  try {
    const response = await api.get(`/customers/${customer.id}`)
    selectedCustomer.value = normalizeCustomer(response.data.customer)
  } catch (error) {
    notify(
      error.response?.data?.message || 'Failed to load customer details.',
      'error'
    )
  }
}

// FORM MODALS
function openAddModal() {
  editingId.value = null
  Object.assign(form, emptyForm())
  showFormModal.value = true
}

function openEditModal(customer) {
  editingId.value = customer.id

  Object.assign(form, {
    name: customer.name,
    phone: customer.phone,
    email: customer.email,
    address: customer.address,
    notes: customer.notes,
    opening_due: customer.openingDue || 0,
  })

  selectedCustomer.value = null
  showFormModal.value = true
}

function editSelectedCustomer() {
  if (!selectedCustomer.value) return

  openEditModal(selectedCustomer.value)
}

function closeFormModal() {
  showFormModal.value = false
  editingId.value = null
  Object.assign(form, emptyForm())
}

// FILTERS
function resetFilters() {
  search.value = ''
  dueFilter.value = 'all'
  fetchCustomers()
}

// HELPERS
function money(value) {
  return '৳' + Number(value || 0).toLocaleString('en-BD', {
    maximumFractionDigits: 2,
  })
}

function initials(name) {
  return String(name || 'C')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(part => part.charAt(0).toUpperCase())
    .join('')
}

function avatarClass(name) {
  const classes = ['avatar-blue', 'avatar-green', 'avatar-purple', 'avatar-orange']
  const total = Array.from(String(name || '')).reduce(
    (sum, char) => sum + char.charCodeAt(0),
    0
  )

  return classes[total % classes.length]
}

function notify(message, type = 'success') {
  toast.message = message
  toast.type = type
}

onMounted(fetchCustomers)
</script>

<style scoped>
.app-layout {
  display: flex;
  min-height: 100vh;
  width: 100%;
  background: #f5f7fb;
  color: #172033;
  font-family: Inter, "Segoe UI", Arial, sans-serif;
}

.main-content {
  flex: 1;
  min-width: 0;
  width: 0;
}

.customers-page {
  flex: 1;
  width: 100%;
  min-width: 0;
  padding: 28px;
  color: #172b46;
  background: #f5f7fb;
  min-height: 100vh;
  box-sizing: border-box;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  margin-bottom: 26px;
}

.breadcrumb-text {
  color: #8793a6;
  font-size: 12px;
  margin-bottom: 9px;
}

.breadcrumb-text i {
  font-size: 9px;
  margin: 0 7px;
}

.page-header h2 {
  font-size: 27px;
  font-weight: 750;
  margin: 0 0 7px;
  letter-spacing: -0.5px;
}

.page-header p,
.table-heading p,
.modal-header-custom p {
  margin: 0;
  color: #8793a6;
  font-size: 13px;
}

.btn-primary-custom,
.btn-outline-custom {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border-radius: 8px;
  padding: 11px 16px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: 0.2s;
}

.btn-primary-custom {
  border: 1px solid #1769e9;
  background: #1769e9;
  color: #fff;
}

.btn-primary-custom:hover {
  background: #1057ca;
}

.btn-primary-custom:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.btn-outline-custom {
  background: #fff;
  border: 1px solid #dce3ed;
  color: #46566c;
}

.btn-outline-custom:hover {
  background: #f5f8fc;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 17px;
  margin-bottom: 25px;
}

.summary-card {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 21px 18px;
  border: 1px solid #e9edf4;
  background: #fff;
  border-radius: 12px;
  min-width: 0;
  box-shadow: 0 3px 12px rgba(25, 48, 81, 0.025);
}

.summary-icon {
  width: 47px;
  height: 47px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  font-size: 21px;
  flex-shrink: 0;
}

.summary-icon.blue {
  color: #1769e9;
  background: #eaf2ff;
}

.summary-icon.green {
  color: #16966a;
  background: #e6f8f0;
}

.summary-icon.orange {
  color: #d88717;
  background: #fff4e3;
}

.summary-icon.purple {
  color: #8355dc;
  background: #f1ebff;
}

.summary-card span {
  color: #77859a;
  display: block;
  font-size: 12px;
  margin-bottom: 5px;
}

.summary-card h3 {
  font-size: 21px;
  font-weight: 750;
  margin: 0 0 5px;
  overflow-wrap: anywhere;
}

.summary-card small {
  font-size: 10px;
  color: #a0aaba;
}

.content-card {
  background: #fff;
  border: 1px solid #e9edf4;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 3px 12px rgba(25, 48, 81, 0.025);
}

.table-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
  padding: 22px 23px;
}

.table-heading h5 {
  margin: 0 0 6px;
  font-size: 16px;
  font-weight: 700;
}

.filters-row {
  display: flex;
  gap: 12px;
  padding: 0 23px 20px;
}

.search-box {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 1;
  min-width: 0;
  height: 43px;
  padding: 0 13px;
  border: 1px solid #dfe5ee;
  border-radius: 8px;
  color: #8996a9;
}

.search-box:focus-within {
  border-color: #1769e9;
  box-shadow: 0 0 0 3px rgba(23, 105, 233, 0.08);
}

.search-box input {
  flex: 1;
  min-width: 0;
  width: 100%;
  border: 0;
  outline: none;
  color: #24364c;
  font-size: 12px;
  background: transparent;
}

.search-box input::placeholder {
  color: #a1adbc;
}

.clear-search {
  border: 0;
  background: transparent;
  color: #8793a6;
  cursor: pointer;
}

.filter-select {
  min-width: 180px;
  padding: 0 12px;
  border: 1px solid #dfe5ee;
  border-radius: 8px;
  background: #fff;
  color: #526177;
  outline: none;
  font-size: 12px;
}

.loading-state {
  padding: 55px 15px;
  text-align: center;
  color: #8793a6;
}

.loading-state p {
  margin-top: 12px;
  font-size: 13px;
}

.table-responsive {
  overflow-x: auto;
}

.customer-table {
  width: 100%;
  border-collapse: collapse;
  white-space: nowrap;
}

.customer-table thead {
  background: #f8fafd;
}

.customer-table th {
  padding: 14px 18px;
  color: #8390a3;
  font-size: 11px;
  font-weight: 650;
  text-align: left;
  border-top: 1px solid #edf0f5;
  border-bottom: 1px solid #edf0f5;
}

.customer-table td {
  padding: 15px 18px;
  border-bottom: 1px solid #f0f2f6;
  font-size: 12px;
  color: #56657a;
}

.customer-table tbody tr:last-child td {
  border-bottom: 0;
}

.customer-table tbody tr:hover {
  background: #fbfcff;
}

.customer-info {
  display: flex;
  align-items: center;
  gap: 11px;
}

.customer-avatar {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 38px;
  height: 38px;
  border-radius: 10px;
  font-size: 12px;
  font-weight: 750;
}

.avatar-blue {
  background: #eaf2ff;
  color: #1769e9;
}

.avatar-green {
  background: #e6f8f0;
  color: #16966a;
}

.avatar-purple {
  background: #f1ebff;
  color: #8355dc;
}

.avatar-orange {
  background: #fff1e4;
  color: #d88717;
}

.customer-info strong {
  display: block;
  color: #26384e;
  font-size: 12px;
  margin-bottom: 5px;
}

.customer-info small {
  display: block;
  color: #9aa6b5;
  font-size: 10px;
}

.phone-text {
  display: inline-flex;
  align-items: center;
  gap: 7px;
}

.phone-text i {
  color: #9aa6b5;
}

.amount {
  font-weight: 600;
  color: #34465c !important;
}

.due-amount {
  color: #d97706;
  font-weight: 750;
}

.due-amount.no-due {
  color: #16966a;
}

.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 6px 9px;
  border-radius: 20px;
  font-size: 10px;
  font-weight: 650;
}

.status-due {
  background: #fff4e5;
  color: #c17b16;
}

.status-clear {
  background: #e8f8ef;
  color: #16895e;
}

.action-buttons {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 6px;
}

.action-btn {
  width: 31px;
  height: 31px;
  display: grid;
  place-items: center;
  border: 1px solid #e5eaf1;
  border-radius: 7px;
  background: #fff;
  cursor: pointer;
  transition: 0.2s;
}

.view-btn {
  color: #1769e9;
}

.edit-btn {
  color: #bd8018;
}

.delete-btn {
  color: #e05252;
}

.view-btn:hover {
  background: #eaf2ff;
}

.edit-btn:hover {
  background: #fff4e3;
}

.delete-btn:hover {
  background: #fff0f0;
}

.table-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 17px 23px;
  border-top: 1px solid #edf0f5;
  color: #8995a7;
  font-size: 11px;
}

.demo-note {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.empty-state {
  padding: 55px 15px;
  text-align: center;
  white-space: normal;
}

.empty-state > i {
  font-size: 38px;
  color: #a6b4c7;
}

.empty-state h5 {
  margin: 13px 0 7px;
  color: #35465c;
}

.empty-state p {
  margin: 0 0 18px;
  color: #8995a7;
}

.modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: rgba(15, 29, 48, 0.55);
  backdrop-filter: blur(3px);
  overflow-y: auto;
}

.customer-modal {
  width: 100%;
  max-width: 650px;
  max-height: calc(100vh - 40px);
  overflow-y: auto;
  background: #fff;
  border-radius: 14px;
  box-shadow: 0 20px 65px rgba(0, 0, 0, 0.18);
}

.modal-header-custom {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 20px;
  padding: 24px;
  border-bottom: 1px solid #edf0f5;
}

.modal-header-custom h4 {
  margin: 0 0 7px;
  font-size: 19px;
  font-weight: 750;
  color: #1e3047;
}

.modal-close {
  width: 34px;
  height: 34px;
  border: 0;
  border-radius: 8px;
  background: #f2f5f9;
  color: #65758a;
  cursor: pointer;
  flex-shrink: 0;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 19px;
  padding: 24px;
}

.form-field {
  min-width: 0;
}

.form-field.full-width {
  grid-column: 1 / -1;
}

.form-field label {
  display: block;
  margin-bottom: 8px;
  color: #415169;
  font-size: 12px;
  font-weight: 650;
}

.form-field label span {
  color: #e05252;
}

.form-field input,
.form-field textarea {
  width: 100%;
  padding: 11px 12px;
  border: 1px solid #dfe5ee;
  border-radius: 8px;
  outline: none;
  color: #293c53;
  font-size: 12px;
  background: #fff;
  box-sizing: border-box;
  resize: vertical;
}

.form-field input:focus,
.form-field textarea:focus {
  border-color: #1769e9;
  box-shadow: 0 0 0 3px rgba(23, 105, 233, 0.08);
}

.form-field input::placeholder,
.form-field textarea::placeholder {
  color: #a1adbc;
}

.modal-footer-custom {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 10px;
  padding: 18px 24px;
  border-top: 1px solid #edf0f5;
}

.profile-heading {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 25px 24px;
}

.profile-avatar {
  display: grid;
  place-items: center;
  width: 60px;
  height: 60px;
  flex-shrink: 0;
  border-radius: 14px;
  background: #eaf2ff;
  color: #1769e9;
  font-size: 20px;
  font-weight: 750;
}

.profile-heading h3 {
  margin: 0 0 5px;
  font-size: 19px;
  font-weight: 750;
}

.profile-heading p {
  color: #8995a7;
  font-size: 12px;
  margin: 0 0 9px;
}

.detail-list {
  padding: 0 24px 22px;
}

.detail-list > div {
  display: grid;
  grid-template-columns: 145px minmax(0, 1fr);
  gap: 15px;
  padding: 13px 0;
  border-bottom: 1px solid #f0f2f6;
  font-size: 12px;
}

.detail-list span {
  color: #8793a6;
}

.detail-list span i {
  margin-right: 7px;
}

.detail-list strong {
  color: #35465c;
  font-weight: 600;
  overflow-wrap: anywhere;
}

.account-summary {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  padding: 0 24px 24px;
}

.account-summary > div {
  padding: 14px;
  border-radius: 9px;
  background: #f6f8fc;
  min-width: 0;
}

.account-summary span {
  display: block;
  color: #8793a6;
  font-size: 10px;
  margin-bottom: 9px;
}

.account-summary strong {
  display: block;
  color: #35465c;
  font-size: 14px;
  overflow-wrap: anywhere;
}

.account-summary .paid-text {
  color: #16966a;
}

.account-summary .due-text {
  color: #d97706;
}

.toast-message {
  position: fixed;
  z-index: 1100;
  right: 24px;
  bottom: 24px;
  display: flex;
  align-items: center;
  gap: 10px;
  max-width: calc(100vw - 48px);
  padding: 14px 16px;
  border-radius: 10px;
  background: #e8f8ef;
  color: #16895e;
  box-shadow: 0 8px 30px rgba(20, 40, 70, 0.14);
  font-size: 13px;
}

.toast-message.error {
  background: #fff0f0;
  color: #c63838;
}

.toast-message button {
  border: 0;
  background: transparent;
  color: inherit;
  cursor: pointer;
  font-size: 17px;
}

@media (max-width: 1200px) {
  .summary-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .customers-page {
    padding: 22px;
  }
}

@media (max-width: 650px) {
  .customers-page {
    padding: 16px;
  }

  .page-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .page-header h2 {
    font-size: 23px;
  }

  .summary-grid {
    grid-template-columns: 1fr;
    gap: 12px;
  }

  .summary-card {
    padding: 16px;
  }

  .filters-row {
    flex-direction: column;
    padding: 0 15px 17px;
  }

  .filter-select {
    height: 43px;
  }

  .table-heading {
    padding: 18px 15px;
  }

  .table-footer {
    padding: 15px;
  }

  .form-grid {
    grid-template-columns: 1fr;
    padding: 18px;
  }

  .form-field.full-width {
    grid-column: auto;
  }

  .modal-header-custom {
    padding: 19px;
  }

  .modal-footer-custom {
    padding: 16px 19px;
  }

  .detail-list {
    padding: 0 19px 18px;
  }

  .detail-list > div {
    grid-template-columns: 110px minmax(0, 1fr);
  }

  .profile-heading {
    padding: 20px 19px;
  }

  .account-summary {
    grid-template-columns: 1fr;
    padding: 0 19px 20px;
  }
}
</style>