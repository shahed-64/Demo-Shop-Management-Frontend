
<template>
  <div class="contact-messages-layout">
    <SidebarMenuView />

    <main class="contact-messages-page">
      <!-- PAGE HEADER -->
      <div class="page-header">
        <div>
          <span class="page-eyebrow">E-COMMERCE MANAGEMENT</span>
          <h1>Contact Messages</h1>
          <p>Manage messages submitted through your website contact form.</p>
        </div>

        <button class="refresh-btn" @click="fetchMessages" :disabled="loading">
          <i class="bi bi-arrow-clockwise"></i>
          Refresh
        </button>
      </div>

      <!-- STATS -->
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon total-icon">
            <i class="bi bi-envelope"></i>
          </div>
          <div>
            <span>Total Messages</span>
            <h2>{{ messages.length }}</h2>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon new-icon">
            <i class="bi bi-envelope-exclamation"></i>
          </div>
          <div>
            <span>New Messages</span>
            <h2>{{ countStatus('new') }}</h2>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon read-icon">
            <i class="bi bi-envelope-open"></i>
          </div>
          <div>
            <span>Read Messages</span>
            <h2>{{ countStatus('read') }}</h2>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon replied-icon">
            <i class="bi bi-reply-all"></i>
          </div>
          <div>
            <span>Replied</span>
            <h2>{{ countStatus('replied') }}</h2>
          </div>
        </div>
      </div>

      <!-- MESSAGE TABLE -->
      <section class="content-card">
        <div class="table-header">
          <div>
            <h3>All Messages</h3>
            <p>View and manage customer inquiries</p>
          </div>

          <div class="table-filters">
            <div class="search-box">
              <i class="bi bi-search"></i>
              <input
                v-model="search"
                type="text"
                placeholder="Search messages..."
              />
            </div>

            <select v-model="statusFilter">
              <option value="">All Status</option>
              <option value="new">New</option>
              <option value="read">Read</option>
              <option value="replied">Replied</option>
              <option value="closed">Closed</option>
            </select>
          </div>
        </div>

        <div v-if="loading" class="loading-state">
          <i class="bi bi-arrow-repeat spin"></i>
          <p>Loading messages...</p>
        </div>

        <div v-else-if="errorMessage" class="error-state">
          <i class="bi bi-exclamation-circle"></i>
          <p>{{ errorMessage }}</p>
          <button @click="fetchMessages">Try Again</button>
        </div>

        <div v-else-if="filteredMessages.length === 0" class="empty-state">
          <i class="bi bi-inbox"></i>
          <h3>No messages found</h3>
          <p>Contact messages will appear here when customers submit the form.</p>
        </div>

        <div v-else class="table-responsive">
          <table>
            <thead>
              <tr>
                <th>Customer</th>
                <th>Subject</th>
                <th>Phone</th>
                <th>Date</th>
                <th>Status</th>
                <th class="text-center">Actions</th>
              </tr>
            </thead>

            <tbody>
              <tr v-for="item in filteredMessages" :key="item.id">
                <td>
                  <div class="customer-info">
                    <div class="customer-avatar">
                      {{ item.name?.charAt(0)?.toUpperCase() || 'C' }}
                    </div>
                    <div>
                      <strong>{{ item.name }}</strong>
                      <small>{{ item.email }}</small>
                    </div>
                  </div>
                </td>

                <td>
                  <span class="subject-text">{{ item.subject }}</span>
                  <small class="message-preview">
                    {{ item.message }}
                  </small>
                </td>

                <td>{{ item.phone || '—' }}</td>

                <td>{{ formatDate(item.created_at) }}</td>

                <td>
                  <span class="status-badge" :class="`status-${item.status}`">
                    {{ item.status || 'new' }}
                  </span>
                </td>

                <td>
                  <div class="action-buttons">
                    <button
                      class="action-btn view-btn"
                      title="View Details"
                      @click="openDetails(item)"
                    >
                      <i class="bi bi-eye"></i>
                    </button>

                    <button
                      class="action-btn edit-btn"
                      title="Edit Message"
                      @click="openEdit(item)"
                    >
                      <i class="bi bi-pencil-square"></i>
                    </button>

                    <button
                      class="action-btn delete-btn"
                      title="Delete Message"
                      @click="deleteMessage(item)"
                    >
                      <i class="bi bi-trash"></i>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-if="!loading && filteredMessages.length" class="table-footer">
          Showing {{ filteredMessages.length }} of {{ messages.length }} messages
        </div>
      </section>

      <!-- DETAILS MODAL -->
      <div v-if="showDetailsModal" class="modal-overlay" @click.self="closeModals">
        <div class="message-modal">
          <div class="modal-header">
            <div>
              <h3>Message Details</h3>
              <p>Customer inquiry information</p>
            </div>
            <button class="modal-close" @click="closeModals">
              <i class="bi bi-x-lg"></i>
            </button>
          </div>

          <div v-if="selectedMessage" class="modal-body">
            <div class="detail-grid">
              <div class="detail-item">
                <label>Customer Name</label>
                <strong>{{ selectedMessage.name }}</strong>
              </div>

              <div class="detail-item">
                <label>Email Address</label>
                <strong>{{ selectedMessage.email }}</strong>
              </div>

              <div class="detail-item">
                <label>Phone Number</label>
                <strong>{{ selectedMessage.phone || 'Not provided' }}</strong>
              </div>

              <div class="detail-item">
                <label>Submitted Date</label>
                <strong>{{ formatDate(selectedMessage.created_at) }}</strong>
              </div>
            </div>

            <div class="detail-item full-width">
              <label>Subject</label>
              <strong>{{ selectedMessage.subject }}</strong>
            </div>

            <div class="detail-item full-width">
              <label>Message</label>
              <div class="full-message">{{ selectedMessage.message }}</div>
            </div>

            <div class="detail-item full-width">
              <label>Message Status</label>
              <select
                v-model="selectedMessage.status"
                @change="updateStatus(selectedMessage)"
              >
                <option value="new">New</option>
                <option value="read">Read</option>
                <option value="replied">Replied</option>
                <option value="closed">Closed</option>
              </select>
            </div>
          </div>

          <div class="modal-footer">
            <button
              class="whatsapp-reply-btn"
              @click="replyViaWhatsApp(selectedMessage)"
              :disabled="!isValidWhatsAppNumber(selectedMessage?.phone)"
              title="Reply to customer through WhatsApp"
            >
              <i class="bi bi-whatsapp"></i>
              WhatsApp-এ উত্তর দিন
            </button>

            <button class="secondary-btn" @click="closeModals">
              Close
            </button>

            <button class="primary-btn" @click="openEdit(selectedMessage)">
              <i class="bi bi-pencil-square"></i>
              Edit Message
            </button>
          </div>
        </div>
      </div>

      <!-- EDIT MODAL -->
      <div v-if="showEditModal" class="modal-overlay" @click.self="closeModals">
        <div class="message-modal">
          <div class="modal-header">
            <div>
              <h3>Edit Contact Message</h3>
              <p>Update customer message information</p>
            </div>
            <button class="modal-close" @click="closeModals">
              <i class="bi bi-x-lg"></i>
            </button>
          </div>

          <form @submit.prevent="updateMessage">
            <div class="modal-body">
              <div class="form-grid">
                <div class="form-group">
                  <label>Customer Name</label>
                  <input v-model="editForm.name" type="text" required />
                </div>

                <div class="form-group">
                  <label>Email Address</label>
                  <input v-model="editForm.email" type="email" required />
                </div>

                <div class="form-group">
                  <label>Phone Number</label>
                  <input v-model="editForm.phone" type="text" />
                </div>

                <div class="form-group">
                  <label>Status</label>
                  <select v-model="editForm.status" required>
                    <option value="new">New</option>
                    <option value="read">Read</option>
                    <option value="replied">Replied</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>

                <div class="form-group full-width">
                  <label>Subject</label>
                  <input v-model="editForm.subject" type="text" required />
                </div>

                <div class="form-group full-width">
                  <label>Message</label>
                  <textarea
                    v-model="editForm.message"
                    rows="6"
                    required
                  ></textarea>
                </div>
              </div>
            </div>

            <div class="modal-footer">
              <button
                type="button"
                class="secondary-btn"
                @click="closeModals"
              >
                Cancel
              </button>

              <button type="submit" class="primary-btn" :disabled="saving">
                <i class="bi bi-check-lg"></i>
                {{ saving ? 'Saving...' : 'Save Changes' }}
              </button>
            </div>
          </form>
        </div>
      </div>

    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import SidebarMenuView from './SidebarMenuView.vue'
import api from '../services/api'

// ======================================
// STATE
// ======================================

const messages = ref([])
const loading = ref(false)
const saving = ref(false)
const search = ref('')
const statusFilter = ref('')
const errorMessage = ref('')

const showDetailsModal = ref(false)
const showEditModal = ref(false)
const selectedMessage = ref(null)

const editForm = ref({
  id: null,
  name: '',
  email: '',
  phone: '',
  subject: '',
  message: '',
  status: 'new',
})

// ======================================
// FILTERED MESSAGES
// ======================================

const filteredMessages = computed(() => {
  let result = [...messages.value]

  if (statusFilter.value) {
    result = result.filter(
      item => (item.status || 'new') === statusFilter.value
    )
  }

  if (search.value.trim()) {
    const keyword = search.value.toLowerCase().trim()

    result = result.filter(item =>
      [
        item.name,
        item.email,
        item.phone,
        item.subject,
        item.message,
      ].some(value =>
        String(value || '').toLowerCase().includes(keyword)
      )
    )
  }

  return result
})

// ======================================
// HELPERS
// ======================================

function countStatus(status) {
  return messages.value.filter(
    item => (item.status || 'new') === status
  ).length
}

function formatDate(date) {
  if (!date) return '—'

  return new Date(date).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

// ======================================
// WHATSAPP REPLY
// ======================================

function normalizeWhatsAppNumber(phone) {
  let number = String(phone || '').replace(/\D/g, '')

  // বাংলাদেশের 01XXXXXXXXX নম্বরকে 8801XXXXXXXXX করা
  if (number.startsWith('01') && number.length === 11) {
    number = `88${number}`
  }

  // 8801XXXXXXXXX ফরম্যাট হলে অপরিবর্তিত থাকবে
  return number
}

function isValidWhatsAppNumber(phone) {
  const number = normalizeWhatsAppNumber(phone)

  // বাংলাদেশের মোবাইল নম্বর অথবা আন্তর্জাতিক নম্বর
  return (
    /^8801[3-9]\d{8}$/.test(number) ||
    /^[1-9]\d{9,14}$/.test(number)
  )
}

function replyViaWhatsApp(item) {
  if (!item?.phone || !isValidWhatsAppNumber(item.phone)) {
    alert('এই কাস্টমারের বৈধ WhatsApp নম্বর পাওয়া যায়নি।')
    return
  }

  const phone = normalizeWhatsAppNumber(item.phone)

  const message =
    `বস্ত্র কুটিরে যোগাযোগ করার জন্য আপনাকে আন্তরিক ধন্যবাদ।\n\n` +
    `আপনার পাঠানো বার্তাটি আমরা পেয়েছি। আমাদের সঙ্গে যোগাযোগ করার জন্য কৃতজ্ঞ।\n\n`

  const whatsappUrl =
    `https://wa.me/${phone}?text=${encodeURIComponent(message)}`

  window.open(whatsappUrl, '_blank', 'noopener,noreferrer')
}

// ======================================
// FETCH CONTACT MESSAGES
// ======================================

async function fetchMessages() {
  loading.value = true
  errorMessage.value = ''

  try {
    const response = await api.get('/contact-messages')

    const data = response.data?.data ?? response.data

    messages.value = Array.isArray(data)
      ? data
      : data?.data || []

  } catch (error) {
    console.error('Contact messages loading error:', error)

    errorMessage.value =
      error.response?.data?.message ||
      'Unable to load contact messages. Please check your API and login.'
  } finally {
    loading.value = false
  }
}

// ======================================
// DETAILS MODAL
// ======================================

function openDetails(item) {
  selectedMessage.value = { ...item }
  showDetailsModal.value = true
  showEditModal.value = false
}

// ======================================
// EDIT MODAL
// ======================================

function openEdit(item) {
  if (!item) return

  editForm.value = {
    id: item.id,
    name: item.name || '',
    email: item.email || '',
    phone: item.phone || '',
    subject: item.subject || '',
    message: item.message || '',
    status: item.status || 'new',
  }

  showDetailsModal.value = false
  showEditModal.value = true
}

// ======================================
// CLOSE MODALS
// ======================================

function closeModals() {
  showDetailsModal.value = false
  showEditModal.value = false
  selectedMessage.value = null
}

// ======================================
// UPDATE MESSAGE
// ======================================

async function updateMessage() {
  saving.value = true

  try {
    const payload = {
      name: editForm.value.name,
      email: editForm.value.email,
      phone: editForm.value.phone || null,
      subject: editForm.value.subject,
      message: editForm.value.message,
      status: editForm.value.status,
    }

    await api.put(
      `/contact-messages/${editForm.value.id}`,
      payload
    )

    alert('Contact message updated successfully.')

    closeModals()
    await fetchMessages()

  } catch (error) {
    console.error('Contact message update error:', error)

    alert(
      error.response?.data?.message ||
      'Failed to update contact message.'
    )
  } finally {
    saving.value = false
  }
}

// ======================================
// UPDATE MESSAGE STATUS
// ======================================

async function updateStatus(item) {
  if (!item?.id) return

  const newStatus = item.status

  try {
    await api.put(`/contact-messages/${item.id}`, {
      status: newStatus,
    })

    const index = messages.value.findIndex(
      message => message.id === item.id
    )

    if (index !== -1) {
      messages.value[index].status = newStatus
    }

    if (selectedMessage.value?.id === item.id) {
      selectedMessage.value.status = newStatus
    }

  } catch (error) {
    console.error('Status update error:', error)

    alert(
      error.response?.data?.message ||
      'Failed to update message status.'
    )

    await fetchMessages()
  }
}

// ======================================
// DELETE MESSAGE
// ======================================

async function deleteMessage(item) {
  const confirmed = confirm(
    `Are you sure you want to delete the message from ${item.name}?`
  )

  if (!confirmed) return

  try {
    await api.delete(`/contact-messages/${item.id}`)

    messages.value = messages.value.filter(
      message => message.id !== item.id
    )

    alert('Contact message deleted successfully.')

  } catch (error) {
    console.error('Contact message delete error:', error)

    alert(
      error.response?.data?.message ||
      'Failed to delete contact message.'
    )
  }
}

// ======================================
// INITIAL LOAD
// ======================================

onMounted(() => {
  fetchMessages()
})
</script>

<style scoped>
.contact-messages-layout {
  min-height: 100vh;
  background: #f5f7fb;
  display: flex;
}

.contact-messages-page {
  flex: 1;
  min-width: 0;
  padding: 32px;
  color: #1e293b;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  margin-bottom: 28px;

  h1 {
    font-size: 27px;
    font-weight: 750;
    margin: 5px 0;
    color: #172033;
  }

  p {
    margin: 0;
    color: #8490a3;
    font-size: 13px;
  }
}

.page-eyebrow {
  color: #2563eb;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 1.3px;
}

.refresh-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 11px 17px;
  border: 1px solid #e2e8f0;
  border-radius: 9px;
  background: white;
  color: #475569;
  font-weight: 600;
  cursor: pointer;

  &:hover {
    border-color: #2563eb;
    color: #2563eb;
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 18px;
  margin-bottom: 25px;
}

.stat-card {
  background: white;
  border: 1px solid #edf0f5;
  border-radius: 13px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 15px;
  box-shadow: 0 3px 12px rgba(15, 23, 42, 0.025);

  span {
    color: #8792a5;
    font-size: 12px;
  }

  h2 {
    margin: 5px 0 0;
    font-size: 25px;
    font-weight: 750;
    color: #172033;
  }
}

.stat-icon {
  width: 45px;
  height: 45px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  font-size: 20px;
}

.total-icon {
  background: #eaf1ff;
  color: #2563eb;
}

.new-icon {
  background: #fff3e7;
  color: #ea8a21;
}

.read-icon {
  background: #e8f2ff;
  color: #3983d8;
}

.replied-icon {
  background: #e8f8ef;
  color: #16a36a;
}

.content-card {
  background: white;
  border: 1px solid #edf0f5;
  border-radius: 13px;
  overflow: hidden;
  box-shadow: 0 3px 12px rgba(15, 23, 42, 0.025);
}

.table-header {
  padding: 22px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  border-bottom: 1px solid #edf0f5;

  h3 {
    margin: 0 0 5px;
    font-size: 16px;
    font-weight: 750;
  }

  p {
    margin: 0;
    color: #94a0b1;
    font-size: 12px;
  }
}

.table-filters {
  display: flex;
  gap: 10px;

  select {
    min-width: 125px;
    padding: 10px;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    background: white;
    color: #475569;
    outline: none;
  }
}

.search-box {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 12px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  color: #94a3b8;

  input {
    width: 180px;
    border: none;
    outline: none;
    padding: 10px 0;
    font-size: 12px;
  }
}

.table-responsive {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
  min-width: 850px;

  th {
    padding: 14px 18px;
    text-align: left;
    background: #fafbfc;
    color: #8b97a8;
    font-size: 11px;
    font-weight: 750;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  td {
    padding: 15px 18px;
    border-bottom: 1px solid #f0f2f6;
    font-size: 12px;
    color: #64748b;
    vertical-align: middle;
  }

  tbody tr:hover {
    background: #fbfcff;
  }
}

.customer-info {
  display: flex;
  align-items: center;
  gap: 10px;

  strong {
    display: block;
    color: #334155;
    font-size: 12px;
  }

  small {
    display: block;
    margin-top: 4px;
    color: #94a3b8;
    font-size: 11px;
  }
}

.customer-avatar {
  width: 35px;
  height: 35px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: #eaf1ff;
  color: #2563eb;
  font-weight: 750;
}

.subject-text {
  display: block;
  max-width: 180px;
  color: #334155;
  font-weight: 650;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.message-preview {
  display: block;
  max-width: 180px;
  margin-top: 5px;
  color: #94a3b8;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.status-badge {
  display: inline-block;
  padding: 5px 10px;
  border-radius: 20px;
  font-size: 10px;
  font-weight: 750;
  text-transform: capitalize;
}

.status-new {
  color: #d97706;
  background: #fff5df;
}

.status-read {
  color: #2563eb;
  background: #eaf1ff;
}

.status-replied {
  color: #059669;
  background: #e6f8ef;
}

.status-closed {
  color: #64748b;
  background: #eef1f5;
}

.action-buttons {
  display: flex;
  justify-content: center;
  gap: 7px;
}

.action-btn {
  width: 31px;
  height: 31px;
  border: none;
  border-radius: 7px;
  cursor: pointer;
  display: grid;
  place-items: center;
  font-size: 13px;
}

.view-btn {
  background: #eaf1ff;
  color: #2563eb;
}

.edit-btn {
  background: #fff5df;
  color: #d97706;
}

.delete-btn {
  background: #fff0f0;
  color: #dc2626;
}

.table-footer {
  padding: 15px 20px;
  border-top: 1px solid #edf0f5;
  color: #94a3b8;
  font-size: 11px;
}

.loading-state,
.empty-state,
.error-state {
  min-height: 230px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #94a3b8;
  text-align: center;

  > i {
    font-size: 35px;
    margin-bottom: 10px;
  }

  p {
    font-size: 13px;
  }

  h3 {
    margin: 5px 0;
    color: #475569;
    font-size: 16px;
  }
}

.error-state {
  color: #dc2626;

  button {
    border: none;
    border-radius: 7px;
    padding: 9px 16px;
    background: #2563eb;
    color: white;
    cursor: pointer;
  }
}

.spin {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* MODALS */

.modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 1000;
  padding: 20px;
  background: rgba(15, 23, 42, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow-y: auto;
}

.message-modal {
  width: 100%;
  max-width: 650px;
  max-height: 90vh;
  overflow-y: auto;
  background: white;
  border-radius: 15px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.18);
}

.modal-header {
  padding: 21px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid #edf0f5;

  h3 {
    margin: 0 0 5px;
    font-size: 17px;
    color: #172033;
  }

  p {
    margin: 0;
    color: #94a3b8;
    font-size: 12px;
  }
}

.modal-close {
  width: 32px;
  height: 32px;
  border: none;
  border-radius: 8px;
  background: #f1f5f9;
  color: #64748b;
  cursor: pointer;
}

.modal-body {
  padding: 24px;
}

.detail-grid,
.form-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 18px;
}

.detail-item {
  min-width: 0;
  margin-bottom: 18px;

  label {
    display: block;
    margin-bottom: 7px;
    color: #94a3b8;
    font-size: 11px;
    font-weight: 700;
  }

  strong {
    display: block;
    color: #334155;
    font-size: 13px;
    overflow-wrap: anywhere;
  }

  select {
    width: 100%;
    padding: 10px;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    outline: none;
  }
}

.full-width {
  grid-column: 1 / -1;
}

.full-message {
  padding: 15px;
  border-radius: 9px;
  background: #f8fafc;
  color: #475569;
  font-size: 13px;
  line-height: 1.8;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;

  label {
    color: #64748b;
    font-size: 12px;
    font-weight: 650;
  }

  input,
  select,
  textarea {
    width: 100%;
    padding: 11px 12px;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    outline: none;
    font-family: inherit;
    font-size: 13px;
    color: #334155;
    background: white;

    &:focus {
      border-color: #2563eb;
      box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.08);
    }
  }

  textarea {
    resize: vertical;
  }
}

.modal-footer {
  padding: 17px 24px;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  border-top: 1px solid #edf0f5;
  flex-wrap: wrap;
}

.primary-btn,
.secondary-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  padding: 10px 16px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 650;
  cursor: pointer;
}

.primary-btn {
  border: 1px solid #2563eb;
  background: #2563eb;
  color: white;

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
}

.secondary-btn {
  border: 1px solid #e2e8f0;
  background: white;
  color: #64748b;
}

/* WHATSAPP REPLY BUTTON */

.whatsapp-reply-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  padding: 10px 16px;
  border: 1px solid #25d366;
  border-radius: 8px;
  background: #25d366;
  color: white;
  font-size: 12px;
  font-weight: 650;
  cursor: pointer;
  transition: background 0.2s ease, border-color 0.2s ease;

  &:hover:not(:disabled) {
    background: #1ebe5d;
    border-color: #1ebe5d;
  }

  &:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  i {
    font-size: 15px;
  }
}

@media (max-width: 1100px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .contact-messages-page {
    padding: 18px 12px;
  }

  .page-header,
  .table-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .table-filters {
    width: 100%;
    flex-wrap: wrap;
  }

  .search-box {
    flex: 1;

    input {
      width: 100%;
    }
  }

  .stats-grid {
    gap: 10px;
  }

  .stat-card {
    padding: 14px;
    gap: 10px;

    h2 {
      font-size: 21px;
    }
  }

  .stat-icon {
    width: 38px;
    height: 38px;
    font-size: 17px;
  }

  .detail-grid,
  .form-grid {
    grid-template-columns: 1fr;
  }

  .full-width {
    grid-column: auto;
  }

  .modal-footer {
    padding: 15px;
  }

  .whatsapp-reply-btn {
    width: 100%;
    order: -1;
  }
}
</style>
