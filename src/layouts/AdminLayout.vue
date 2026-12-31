<template>
  <div class="admin-layout">
    <aside class="sidebar" :class="{ 'sidebar-open': sidebarOpen }">
      <div class="brand">
        <div class="brand-icon">
          <i class="bi bi-shop"></i>
        </div>

        <div>
          <h5>Shop Manager</h5>
          <small>Cosmetics & Clothes</small>
        </div>
      </div>

      <div class="menu-label">MAIN MENU</div>

      <nav class="sidebar-nav">
        <RouterLink to="/" class="nav-item" exact-active-class="active">
          <i class="bi bi-grid-1x2"></i>
          <span>Dashboard</span>
        </RouterLink>

        <div class="menu-label">INVENTORY</div>

        <RouterLink to="/products" class="nav-item">
          <i class="bi bi-box-seam"></i>
          <span>Products</span>
        </RouterLink>

        <RouterLink to="/categories" class="nav-item">
          <i class="bi bi-tags"></i>
          <span>Categories</span>
        </RouterLink>

        <RouterLink to="/stock" class="nav-item">
          <i class="bi bi-clipboard-data"></i>
          <span>Stock Management</span>
        </RouterLink>

        <div class="menu-label">TRANSACTIONS</div>

        <RouterLink to="/sales" class="nav-item">
          <i class="bi bi-cart3"></i>
          <span>Sales</span>
        </RouterLink>

        <RouterLink to="/purchases" class="nav-item">
          <i class="bi bi-bag-plus"></i>
          <span>Purchases</span>
        </RouterLink>

        <RouterLink to="/customers" class="nav-item">
          <i class="bi bi-people"></i>
          <span>Customers</span>
        </RouterLink>

        <RouterLink to="/suppliers" class="nav-item">
          <i class="bi bi-truck"></i>
          <span>Suppliers</span>
        </RouterLink>

        <div class="menu-label">FINANCE & REPORTS</div>

        <RouterLink to="/due-payments" class="nav-item">
          <i class="bi bi-wallet2"></i>
          <span>Due Payments</span>
        </RouterLink>

        <RouterLink to="/expenses" class="nav-item">
          <i class="bi bi-cash-stack"></i>
          <span>Expenses</span>
        </RouterLink>

        <RouterLink to="/reports" class="nav-item">
          <i class="bi bi-bar-chart"></i>
          <span>Reports</span>
        </RouterLink>

        <div class="menu-label">SYSTEM</div>

        <RouterLink to="/settings" class="nav-item">
          <i class="bi bi-gear"></i>
          <span>Settings</span>
        </RouterLink>
      </nav>

      <div class="sidebar-footer">
        <div class="avatar">SA</div>

        <div class="profile-info">
          <strong>Shop Admin</strong>
          <small>Administrator</small>
        </div>

        <i class="bi bi-three-dots ms-auto"></i>
      </div>
    </aside>

    <main class="main-content">
      <header class="topbar">
        <div class="d-flex align-items-center gap-3">
          <button class="mobile-menu-button" @click="sidebarOpen = !sidebarOpen">
            <i class="bi bi-list"></i>
          </button>

          <div>
            <h5 class="page-title">{{ currentPage }}</h5>
            <small class="breadcrumb-text">Home / {{ currentPage }}</small>
          </div>
        </div>

        <div class="topbar-actions">
          <div class="date-display">
            <i class="bi bi-calendar3"></i>
            {{ currentDate }}
          </div>

          <button class="notification-button" aria-label="Notifications">
            <i class="bi bi-bell"></i>
            <span></span>
          </button>

          <div class="top-profile">
            <div class="avatar">SA</div>
            <div class="profile-info">
              <strong>Shop Admin</strong>
              <small>Administrator</small>
            </div>
          </div>
        </div>
      </header>

      <div class="page-content">
        <RouterView />
      </div>

      <footer class="app-footer">
        <span>© {{ new Date().getFullYear() }} Shop Management System</span>
        <span>Cosmetics & Clothes</span>
      </footer>
    </main>

    <div
      v-if="sidebarOpen"
      class="sidebar-overlay"
      @click="sidebarOpen = false"
    ></div>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const sidebarOpen = ref(false)

const currentPage = computed(() => route.meta.title || 'Dashboard')

const currentDate = computed(() =>
  new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date()),
)

watch(
  () => route.fullPath,
  () => {
    sidebarOpen.value = false
  },
)
</script>

<style scoped>
.admin-layout {
  min-height: 100vh;
  background: #f5f7fb;
  color: #202b3c;
}

.sidebar {
  width: 255px;
  height: 100vh;
  position: fixed;
  inset: 0 auto 0 0;
  display: flex;
  flex-direction: column;
  background: #fff;
  border-right: 1px solid #e9edf4;
  z-index: 1050;
}

.brand {
  height: 82px;
  padding: 0 20px;
  display: flex;
  align-items: center;
  gap: 12px;
  border-bottom: 1px solid #f0f2f6;
}

.brand-icon {
  width: 43px;
  height: 43px;
  display: grid;
  place-items: center;
  border-radius: 12px;
  background: #2563eb;
  color: #fff;
  font-size: 22px;
}

.brand h5 {
  margin: 0 0 4px;
  color: #17243a;
  font-size: 15px;
  font-weight: 750;
}

.brand small {
  color: #8b95a7;
  font-size: 11px;
}

.menu-label {
  padding: 20px 22px 8px;
  color: #9ba5b5;
  font-size: 10px;
  font-weight: 750;
  letter-spacing: 1px;
}

.sidebar-nav {
  flex: 1;
  overflow-y: auto;
  padding-bottom: 15px;
}

.nav-item {
  min-height: 42px;
  margin: 3px 12px;
  padding: 10px 13px;
  display: flex;
  align-items: center;
  gap: 13px;
  border-radius: 8px;
  color: #667287;
  font-size: 13px;
  font-weight: 550;
  text-decoration: none;
  transition: 0.2s;
}

.nav-item i {
  font-size: 17px;
}

.nav-item:hover,
.nav-item.active {
  background: #edf3ff;
  color: #2563eb;
}

.nav-item.active {
  font-weight: 700;
}

.sidebar-footer {
  min-height: 76px;
  padding: 14px 18px;
  display: flex;
  align-items: center;
  gap: 10px;
  border-top: 1px solid #edf0f5;
}

.avatar {
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: #e5edff;
  color: #2563eb;
  font-size: 12px;
  font-weight: 800;
}

.profile-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.profile-info strong {
  color: #273449;
  font-size: 12px;
}

.profile-info small {
  color: #8d98a9;
  font-size: 11px;
}

.main-content {
  min-height: 100vh;
  margin-left: 255px;
  display: flex;
  flex-direction: column;
}

.topbar {
  min-height: 82px;
  padding: 0 30px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
  background: #fff;
  border-bottom: 1px solid #e9edf4;
}

.page-title {
  margin: 0 0 5px;
  color: #202b3c;
  font-size: 17px;
  font-weight: 750;
}

.breadcrumb-text {
  color: #97a1b1;
  font-size: 11px;
}

.topbar-actions {
  display: flex;
  align-items: center;
  gap: 20px;
}

.date-display {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #68758a;
  font-size: 12px;
}

.notification-button,
.mobile-menu-button {
  position: relative;
  width: 38px;
  height: 38px;
  display: grid;
  place-items: center;
  border: 1px solid #e8edf4;
  border-radius: 10px;
  background: #fff;
  color: #657187;
  font-size: 18px;
}

.notification-button span {
  position: absolute;
  top: 7px;
  right: 8px;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #ef4444;
}

.top-profile {
  display: flex;
  align-items: center;
  gap: 10px;
}

.page-content {
  flex: 1;
  padding: 28px;
}

.app-footer {
  padding: 18px 28px;
  display: flex;
  justify-content: space-between;
  gap: 12px;
  color: #9ba5b5;
  font-size: 10px;
}

.mobile-menu-button,
.sidebar-overlay {
  display: none;
}

@media (max-width: 767px) {
  .sidebar {
    transform: translateX(-100%);
    transition: transform 0.25s ease;
  }

  .sidebar.sidebar-open {
    transform: translateX(0);
  }

  .main-content {
    margin-left: 0;
  }

  .mobile-menu-button {
    display: grid;
  }

  .topbar {
    min-height: 70px;
    padding: 0 14px;
  }

  .topbar-actions {
    gap: 10px;
  }

  .date-display,
  .top-profile .profile-info {
    display: none;
  }

  .page-content {
    padding: 18px 14px;
  }

  .app-footer {
    padding: 16px 14px;
  }

  .sidebar-overlay {
    position: fixed;
    inset: 0;
    z-index: 1040;
    display: block;
    background: rgb(15 23 42 / 40%);
  }
}
</style>