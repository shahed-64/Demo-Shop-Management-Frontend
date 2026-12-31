
<template>
  <header class="shop-topbar">
    <div class="topbar-brand">
      <div class="brand-info">
        <h3 style="text-transform: bold;">
          <span>Symplify Your Shop </span> Management
        </h3>
      </div>
    </div>

    <div class="topbar-right">

      <!-- NOTIFICATION BELL -->
      <div class="notification-wrapper" ref="notificationRef">
        <button
          type="button"
          class="notification-button"
          @click.stop="toggleNotifications"
          :aria-expanded="notificationOpen"
          aria-label="Notifications"
        >
          <i class="bi bi-bell"></i>

          <span
            v-if="unreadCount > 0"
            class="notification-badge"
          >
            {{ unreadCount > 99 ? '99+' : unreadCount }}
          </span>
        </button>

        <Transition name="dropdown">
          <div
            v-if="notificationOpen"
            class="notification-dropdown"
            @click.stop
          >
            <div class="notification-header">
              <div>
                <h4>Notifications</h4>
                <span>
                  {{ unreadCount }} unread notifications
                </span>
              </div>

              <button
                v-if="unreadCount > 0"
                type="button"
                class="mark-all-button"
                @click="markAllAsRead"
                :disabled="markingAll"
              >
                {{ markingAll ? 'Please wait...' : 'Mark all as read' }}
              </button>
            </div>

            <div class="notification-list">

              <div
                v-if="notificationLoading"
                class="notification-empty"
              >
                <i class="bi bi-arrow-repeat spinning"></i>
                <span>Loading notifications...</span>
              </div>

              <div
                v-else-if="notificationError"
                class="notification-empty notification-error"
              >
                <i class="bi bi-exclamation-circle"></i>
                <span>{{ notificationError }}</span>

                <button
                  type="button"
                  @click="loadNotifications"
                >
                  Try again
                </button>
              </div>

              <div
                v-else-if="notifications.length === 0"
                class="notification-empty"
              >
                <i class="bi bi-bell-slash"></i>
                <strong>No notifications yet</strong>
                <span>New orders and messages will appear here.</span>
              </div>

              <button
                v-for="notification in notifications"
                :key="`${notification.type}-${notification.id}`"
                type="button"
                class="notification-item"
                :class="{ unread: !notification.is_read }"
                @click="openNotification(notification)"
              >
                <div
                  class="notification-icon"
                  :class="notification.type"
                >
                  <i
                    :class="
                      notification.type === 'order'
                        ? 'bi bi-bag-check'
                        : 'bi bi-envelope'
                    "
                  ></i>
                </div>

                <div class="notification-content">
                  <div class="notification-title-row">
                    <strong>{{ notification.title }}</strong>

                    <span
                      v-if="!notification.is_read"
                      class="unread-dot"
                    ></span>
                  </div>

                  <p>{{ notification.message }}</p>

                  <div class="notification-meta">
                    <span>
                      <i class="bi bi-clock"></i>
                      {{ formatNotificationDate(notification.created_at) }}
                    </span>

                    <span
                      v-if="notification.type === 'order'"
                      class="notification-amount"
                    >
                      ৳{{ Number(notification.amount || 0).toLocaleString('en-BD') }}
                    </span>
                  </div>
                </div>
              </button>

            </div>

            <div class="notification-footer">
              <span>Showing latest {{ notifications.length }} notifications</span>
            </div>
          </div>
        </Transition>
      </div>

      <div class="topbar-divider"></div>

      <!-- USER PROFILE -->
      <div class="user-dropdown-wrapper" ref="dropdownRef">
        <button
          type="button"
          class="user-profile-button"
          @click.stop="toggleDropdown"
          :aria-expanded="dropdownOpen"
          aria-label="Toggle user menu"
        >
          <div class="user-avatar">
            <i class="bi bi-person-fill"></i>
          </div>

          <div class="user-info">
            <span class="user-name">{{ userName }}</span>
            <span class="user-role">{{ userRole }}</span>
          </div>

          <i
            class="bi bi-chevron-down dropdown-arrow"
            :class="{ rotated: dropdownOpen }"
          ></i>
        </button>

        <Transition name="dropdown">
          <div
            v-if="dropdownOpen"
            class="user-dropdown-menu"
            @click.stop
          >
            <div class="dropdown-header">
              <div class="dropdown-avatar">
                <i class="bi bi-person-fill"></i>
              </div>

              <div class="dropdown-user-info">
                <strong>{{ userName }}</strong>
                <span>{{ userEmail }}</span>
              </div>
            </div>

            <div class="dropdown-separator"></div>

            <button
              type="button"
              class="dropdown-item"
              @click="goToProfile"
            >
              <i class="bi bi-person"></i>
              <span>My Profile</span>
              <i class="bi bi-chevron-right item-arrow"></i>
            </button>

            <button
              type="button"
              class="dropdown-item"
              @click="goToSettings"
            >
              <i class="bi bi-gear"></i>
              <span>Settings</span>
              <i class="bi bi-chevron-right item-arrow"></i>
            </button>

            <div class="dropdown-separator"></div>

            <button
              type="button"
              class="dropdown-item logout-item"
              @click="logout"
              :disabled="loggingOut"
            >
              <i class="bi bi-box-arrow-right"></i>
              <span>{{ loggingOut ? 'Logging out...' : 'Logout' }}</span>
            </button>
          </div>
        </Transition>
      </div>
    </div>
  </header>
</template>

<script setup>
import {
  ref,
  computed,
  onMounted,
  onBeforeUnmount
} from 'vue'

import { useRouter } from 'vue-router'
import api from '../services/api'

const router = useRouter()

// =====================================
// USER PROFILE
// =====================================

const dropdownOpen = ref(false)
const loggingOut = ref(false)
const dropdownRef = ref(null)
const userData = ref({})

const userName = computed(() =>
  userData.value.name ||
  userData.value.full_name ||
  userData.value.username ||
  'Admin'
)

const userRole = computed(() => {
  const role = userData.value.role || 'Administrator'

  return String(role)
    .replace(/[_-]/g, ' ')
    .replace(/\b\w/g, char => char.toUpperCase())
})

const userEmail = computed(() =>
  userData.value.email || 'Welcome back!'
)

function loadUserData() {
  const keys = ['user', 'auth_user', 'currentUser']

  for (const key of keys) {
    try {
      const value = localStorage.getItem(key)
      if (!value) continue

      const parsed = JSON.parse(value)

      if (parsed && typeof parsed === 'object') {
        userData.value = parsed
        return
      }
    } catch {
      // Try next storage key.
    }
  }
}

function toggleDropdown() {
  dropdownOpen.value = !dropdownOpen.value
  notificationOpen.value = false
}

function closeDropdown() {
  dropdownOpen.value = false
}

function goToProfile() {
  closeDropdown()
  router.push('/profile')
}

function goToSettings() {
  closeDropdown()
  router.push('/settings')
}

// =====================================
// NOTIFICATIONS
// =====================================

const notificationOpen = ref(false)
const notificationRef = ref(null)

const notifications = ref([])
const unreadCount = ref(0)

const notificationLoading = ref(false)
const notificationError = ref('')
const markingAll = ref(false)

let notificationInterval = null

function toggleNotifications() {
  notificationOpen.value = !notificationOpen.value
  dropdownOpen.value = false

  if (notificationOpen.value) {
    loadNotifications()
  }
}

async function loadNotifications() {
  if (notificationLoading.value) return

  notificationLoading.value = true
  notificationError.value = ''

  try {
    const response = await api.get('/notifications')

    if (response.data?.success) {
      notifications.value = response.data.data || []
      unreadCount.value = Number(response.data.unread_count || 0)
    }
  } catch (error) {
    console.error(
      'Notification loading error:',
      error.response?.data || error.message
    )

    notificationError.value =
      error.response?.data?.message ||
      'Unable to load notifications.'
  } finally {
    notificationLoading.value = false
  }
}

async function openNotification(notification) {
  try {
    if (!notification.is_read) {
      await api.post(
        `/notifications/${notification.type}/${notification.id}/read`
      )

      notification.is_read = true
      unreadCount.value = Math.max(0, unreadCount.value - 1)
    }

    notificationOpen.value = false

    if (notification.type === 'order') {
      router.push('/ecommerce-orders')
    } else if (notification.type === 'contact') {
      router.push('/client-messages')
    }

  } catch (error) {
    console.error(
      'Notification Error:',
      error.response?.data || error.message
    )

    notificationError.value = 'Could not open notification.'
  }
}

async function markAllAsRead() {
  if (markingAll.value || unreadCount.value === 0) return

  markingAll.value = true

  try {
    const response = await api.post(
      '/notifications/mark-all-read'
    )

    if (response.data?.success) {
      notifications.value = notifications.value.map(item => ({
        ...item,
        is_read: true
      }))

      unreadCount.value = 0
    }
  } catch (error) {
    console.error(
      'Mark all notifications error:',
      error.response?.data || error.message
    )
  } finally {
    markingAll.value = false
  }
}

function formatNotificationDate(date) {
  if (!date) return ''

  const notificationDate = new Date(date)

  if (Number.isNaN(notificationDate.getTime())) {
    return ''
  }

  const now = new Date()
  const difference = Math.floor(
    (now.getTime() - notificationDate.getTime()) / 1000
  )

  if (difference < 60) return 'Just now'
  if (difference < 3600) return `${Math.floor(difference / 60)} min ago`
  if (difference < 86400) return `${Math.floor(difference / 3600)} hr ago`
  if (difference < 604800) return `${Math.floor(difference / 86400)} days ago`

  return notificationDate.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  })
}

// =====================================
// OUTSIDE CLICK & ESCAPE
// =====================================

function handleOutsideClick(event) {
  if (
    dropdownRef.value &&
    !dropdownRef.value.contains(event.target)
  ) {
    closeDropdown()
  }

  if (
    notificationRef.value &&
    !notificationRef.value.contains(event.target)
  ) {
    notificationOpen.value = false
  }
}

function handleEscape(event) {
  if (event.key === 'Escape') {
    closeDropdown()
    notificationOpen.value = false
  }
}

// =====================================
// LOGOUT
// =====================================

async function logout() {
  if (loggingOut.value) return

  loggingOut.value = true
  closeDropdown()
  notificationOpen.value = false

  try {
    const token = localStorage.getItem('shop_token')
      || sessionStorage.getItem('shop_token')

    if (token) {
      await api.post('/logout')
    }
  } catch (error) {
    console.error(
      'Logout API error:',
      error.response?.data || error.message
    )
  } finally {
    const keys = [
      'shop_token',
      'shop_user',
      'token',
      'access_token',
      'auth_token',
      'user',
      'auth_user',
      'currentUser',
      'role'
    ]

    keys.forEach(key => {
      localStorage.removeItem(key)
      sessionStorage.removeItem(key)
    })

    loggingOut.value = false
    await router.replace('/login')
  }
}

// =====================================
// LIFECYCLE
// =====================================

onMounted(() => {
  loadUserData()

  // Initial notification load.
  loadNotifications()

  // Refresh every 30 seconds.
  notificationInterval = setInterval(() => {
    loadNotifications()
  }, 30000)

  document.addEventListener('click', handleOutsideClick)
  document.addEventListener('keydown', handleEscape)
})

onBeforeUnmount(() => {
  if (notificationInterval) {
    clearInterval(notificationInterval)
  }

  document.removeEventListener('click', handleOutsideClick)
  document.removeEventListener('keydown', handleEscape)
})
</script>

<style scoped>
.shop-topbar {
  position: sticky;
  top: 0;
  left: 0;
  z-index: 1000;
  height: 76px;
  width: 100%;
  margin: 0;
  padding: 0 28px 0 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  background: #fff;
  border-bottom: 1px solid #e9edf4;
  font-family: Inter, "Segoe UI", sans-serif;
  box-sizing: border-box;
}

.shop-topbar {
  margin-left: -23px;
  margin-top: -21px;
  width: 102%;
}

.topbar-brand {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.brand-icon {
  width: 43px;
  height: 43px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  border-radius: 12px;
  background: linear-gradient(135deg, #2563eb, #4f46e5);
  color: #fff;
  font-size: 22px;
  box-shadow: 0 4px 10px rgba(37, 99, 235, .2);
}

.brand-info h5 {
  margin: 0;
  font-size: 15px;
  font-weight: 800;
  letter-spacing: .7px;
  color: #172033;
}

.brand-info span {
  display: block;
  margin-top: 3px;
  font-size: 11px;
  color: #8992a5;
}

.topbar-right {
  display: flex;
  align-items: center;
  gap: 18px;
}

.topbar-divider {
  width: 1px;
  height: 34px;
  background: #e9edf4;
}

/* =====================================
   NOTIFICATION BELL
===================================== */

.notification-wrapper {
  position: relative;
  z-index: 1002;
}

.notification-button {
  position: relative;
  width: 43px;
  height: 43px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid transparent;
  border-radius: 12px;
  background: transparent;
  color: #596579;
  font-size: 21px;
  cursor: pointer;
  transition: background .2s, color .2s;
}

.notification-button:hover,
.notification-button[aria-expanded="true"] {
  background: #f3f6ff;
  color: #315de7;
}

.notification-badge {
  position: absolute;
  top: 1px;
  right: 0;
  min-width: 18px;
  height: 18px;
  padding: 0 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid #fff;
  border-radius: 20px;
  background: #ef4444;
  color: #fff;
  font-size: 10px;
  font-weight: 800;
  line-height: 1;
}

/* =====================================
   NOTIFICATION DROPDOWN
===================================== */

.notification-dropdown {
  position: absolute;
  top: calc(100% + 14px);
  right: -65px;
  width: 390px;
  max-width: calc(100vw - 24px);
  background: #fff;
  border: 1px solid #edf0f5;
  border-radius: 15px;
  box-shadow: 0 18px 55px rgba(24, 39, 75, .17);
  overflow: hidden;
  z-index: 9999;
}

.notification-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 17px 18px;
  border-bottom: 1px solid #edf0f5;
}

.notification-header h4 {
  margin: 0 0 5px;
  color: #202b40;
  font-size: 16px;
  font-weight: 800;
}

.notification-header span {
  color: #929bad;
  font-size: 11px;
}

.mark-all-button {
  padding: 6px 0;
  border: 0;
  background: transparent;
  color: #315de7;
  font-size: 11px;
  font-weight: 700;
  white-space: nowrap;
  cursor: pointer;
}

.mark-all-button:hover {
  text-decoration: underline;
}

.mark-all-button:disabled {
  opacity: .5;
  cursor: wait;
}

.notification-list {
  max-height: 390px;
  overflow-y: auto;
}

.notification-item {
  width: 100%;
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 14px 16px;
  border: 0;
  border-bottom: 1px solid #f0f2f6;
  background: #fff;
  text-align: left;
  cursor: pointer;
  transition: background .18s;
}

.notification-item:hover {
  background: #f7f9ff;
}

.notification-item.unread {
  background: #f4f7ff;
}

.notification-item.unread:hover {
  background: #edf2ff;
}

.notification-icon {
  width: 39px;
  height: 39px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  border-radius: 50%;
  font-size: 17px;
}

.notification-icon.order {
  background: #e9f9ef;
  color: #16a34a;
}

.notification-icon.contact {
  background: #fff2e6;
  color: #ea8125;
}

.notification-content {
  flex: 1;
  min-width: 0;
}

.notification-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.notification-title-row strong {
  color: #253047;
  font-size: 12px;
  font-weight: 800;
}

.unread-dot {
  width: 8px;
  height: 8px;
  flex-shrink: 0;
  border-radius: 50%;
  background: #315de7;
}

.notification-content p {
  margin: 5px 0 8px;
  color: #6f7a8e;
  font-size: 12px;
  line-height: 1.5;
  overflow-wrap: anywhere;
}

.notification-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  color: #9aa3b2;
  font-size: 10px;
}

.notification-meta i {
  margin-right: 3px;
}

.notification-amount {
  color: #159447;
  font-weight: 800;
}

.notification-empty {
  min-height: 170px;
  padding: 25px 18px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 9px;
  color: #9aa3b2;
  text-align: center;
  font-size: 12px;
}

.notification-empty > i {
  font-size: 27px;
  color: #aab4c5;
}

.notification-empty strong {
  color: #475166;
  font-size: 13px;
}

.notification-error {
  color: #dc4444;
}

.notification-error button {
  padding: 6px 12px;
  border: 1px solid #e5eaf2;
  border-radius: 7px;
  background: #fff;
  color: #315de7;
  cursor: pointer;
}

.notification-footer {
  padding: 11px 16px;
  border-top: 1px solid #edf0f5;
  background: #fafbfe;
  color: #929bad;
  font-size: 10px;
  text-align: center;
}

.spinning {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* =====================================
   USER PROFILE
===================================== */

.user-dropdown-wrapper {
  position: relative;
  z-index: 1001;
}

.user-profile-button {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 7px 10px;
  border: 1px solid transparent;
  border-radius: 12px;
  background: transparent;
  cursor: pointer;
  transition: background .2s, border-color .2s;
  text-align: left;
}

.user-profile-button:hover,
.user-profile-button[aria-expanded="true"] {
  background: #f5f7fb;
  border-color: #e8edf5;
}

.user-avatar,
.dropdown-avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  border-radius: 50%;
  background: #eaf0ff;
  color: #315de7;
}

.user-avatar {
  width: 41px;
  height: 41px;
  font-size: 21px;
}

.user-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 70px;
}

.user-name {
  color: #202b40;
  font-size: 13px;
  font-weight: 700;
}

.user-role {
  color: #8a94a7;
  font-size: 11px;
}

.dropdown-arrow {
  margin-left: 6px;
  color: #7d8799;
  font-size: 12px;
  transition: transform .2s ease;
}

.dropdown-arrow.rotated {
  transform: rotate(180deg);
}

.user-dropdown-menu {
  position: absolute;
  top: calc(100% + 12px);
  right: 0;
  width: 245px;
  padding: 9px;
  box-sizing: border-box;
  background: #fff;
  border: 1px solid #edf0f5;
  border-radius: 15px;
  box-shadow: 0 15px 45px rgba(24, 39, 75, .14);
  z-index: 9999;
}

.dropdown-header {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 12px 10px;
}

.dropdown-avatar {
  width: 42px;
  height: 42px;
  font-size: 21px;
}

.dropdown-user-info {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
}

.dropdown-user-info strong {
  color: #202b40;
  font-size: 13px;
  overflow-wrap: anywhere;
}

.dropdown-user-info span {
  color: #929bad;
  font-size: 11px;
  overflow-wrap: anywhere;
}

.dropdown-separator {
  height: 1px;
  margin: 5px 0;
  background: #edf0f5;
}

.dropdown-item {
  width: 100%;
  min-height: 43px;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 12px;
  border: 0;
  border-radius: 9px;
  background: transparent;
  color: #475166;
  font-size: 13px;
  text-align: left;
  cursor: pointer;
  transition: background .18s, color .18s;
}

.dropdown-item > i:first-child {
  width: 17px;
  font-size: 16px;
  color: #78849a;
}

.dropdown-item span {
  flex: 1;
}

.dropdown-item:hover {
  background: #f3f6ff;
  color: #315de7;
}

.dropdown-item:hover > i:first-child {
  color: #315de7;
}

.item-arrow {
  font-size: 11px;
  color: #a2aabc;
}

.logout-item,
.logout-item > i:first-child {
  color: #e5484d;
}

.logout-item:hover {
  color: #dc2626;
  background: #fff1f1;
}

.dropdown-item:disabled {
  opacity: .6;
  cursor: wait;
}

.dropdown-enter-active,
.dropdown-leave-active {
  transition: opacity .16s ease, transform .16s ease;
}

.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: translateY(-7px);
}

/* =====================================
   RESPONSIVE
===================================== */

@media (max-width: 576px) {
  .shop-topbar {
    height: 68px;
    padding: 0 12px;
    gap: 8px;
  }

  .brand-icon {
    width: 38px;
    height: 38px;
    font-size: 19px;
  }

  .brand-info h5 {
    font-size: 12px;
  }

  .brand-info span {
    font-size: 9px;
  }

  .topbar-right {
    gap: 8px;
  }

  .topbar-divider {
    display: none;
  }

  .notification-button {
    width: 38px;
    height: 38px;
    font-size: 19px;
  }

  .notification-dropdown {
    position: fixed;
    top: 72px;
    right: 10px;
    width: 390px;
  }

  .user-profile-button {
    gap: 7px;
    padding: 5px;
  }

  .user-avatar {
    width: 35px;
    height: 35px;
  }

  .user-info {
    display: none;
  }

  .dropdown-arrow {
    margin-left: 0;
  }

  .user-dropdown-menu {
    width: 230px;
  }
}
</style>
