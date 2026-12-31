
<template>
  <div class="sidebar-wrapper">
    <!-- Mobile Menu Button -->
    <button
      class="mobile-menu-toggle"
      type="button"
      aria-label="Toggle navigation menu"
      :aria-expanded="sidebarOpen"
      @click="toggleMobileMenu"
    >
      <i :class="sidebarOpen ? 'bi bi-x-lg' : 'bi bi-list'"></i>
    </button>

    <!-- Mobile Backdrop -->
    <div
      v-if="sidebarOpen"
      class="sidebar-backdrop"
      @click="closeMobileMenu"
    ></div>

    <!-- Sidebar -->
    <aside class="sidebar" :class="{ 'sidebar-open': sidebarOpen }">

      <!-- Brand -->
      <div class="brand">
        <div class="brand-logo">
          <img :src="logoImg" alt="বস্ত্র কুটির Logo" />
        </div>

        <div class="brand-text">
          <h5>বস্ত্র কুটির</h5>
          <small>Bastro Kutir</small>
        </div>
      </div>

      <!-- Navigation -->
      <nav class="sidebar-nav">

        <!-- Dashboard -->
        <router-link
          to="/"
          class="nav-item"
          :class="{ active: route.path === '/' }"
          @click="closeMenu"
        >
          <i class="bi bi-speedometer2"></i>
          <span>Dashboard</span>
        </router-link>

        <!-- Products -->
        <div class="product-menu">
          <button
            type="button"
            class="nav-item dropdown-toggle-custom"
            :class="{ active: isDropdownActive('products') }"
            @click="toggleDropdown('products')"
          >
            <i class="bi bi-tag"></i>
            <span>Products</span>
            <i
              class="bi ms-auto"
              :class="dropdownOpen.products ? 'bi-chevron-up' : 'bi-chevron-down'"
            ></i>
          </button>

          <div v-if="dropdownOpen.products" class="product-submenu">
            <router-link
              v-for="item in menuGroups.products"
              :key="item.path"
              :to="item.path"
              class="submenu-item"
              :class="{ active: route.path === item.path }"
              @click="closeMenu"
            >
              <i :class="`bi ${item.icon}`"></i>
              <span>{{ item.label }}</span>
            </router-link>
          </div>
        </div>

        <!-- Sales -->
        <div class="product-menu">
          <button
            type="button"
            class="nav-item dropdown-toggle-custom"
            :class="{ active: isDropdownActive('sales') }"
            @click="toggleDropdown('sales')"
          >
            <i class="bi bi-bag-check"></i>
            <span>Sales</span>
            <i
              class="bi ms-auto"
              :class="dropdownOpen.sales ? 'bi-chevron-up' : 'bi-chevron-down'"
            ></i>
          </button>

          <div v-if="dropdownOpen.sales" class="product-submenu">
            <router-link
              v-for="item in menuGroups.sales"
              :key="item.path"
              :to="item.path"
              class="submenu-item"
              :class="{ active: route.path === item.path }"
              @click="closeMenu"
            >
              <i :class="`bi ${item.icon}`"></i>
              <span>{{ item.label }}</span>
            </router-link>
          </div>
        </div>

        <!-- E-commerce -->
        <div class="product-menu">
          <button
            type="button"
            class="nav-item dropdown-toggle-custom"
            :class="{ active: isDropdownActive('ecommerce') }"
            @click="toggleDropdown('ecommerce')"
          >
            <i class="bi bi-globe"></i>
            <span>E-commerce</span>
            <i
              class="bi ms-auto"
              :class="dropdownOpen.ecommerce ? 'bi-chevron-up' : 'bi-chevron-down'"
            ></i>
          </button>

          <div v-if="dropdownOpen.ecommerce" class="product-submenu">
            <router-link
              v-for="item in menuGroups.ecommerce"
              :key="item.path"
              :to="item.path"
              class="submenu-item"
              :class="{ active: route.path === item.path }"
              @click="closeMenu"
            >
              <i :class="`bi ${item.icon}`"></i>
              <span>{{ item.label }}</span>
            </router-link>
          </div>
        </div>

        <!-- Purchases -->
        <div class="product-menu">
          <button
            type="button"
            class="nav-item dropdown-toggle-custom"
            :class="{ active: isDropdownActive('purchases') || route.path === '/all_purchase_returns' }"
            @click="toggleDropdown('purchases')"
          >
            <i class="bi bi-cart3"></i>
            <span>Purchases</span>
            <i
              class="bi ms-auto"
              :class="dropdownOpen.purchases ? 'bi-chevron-up' : 'bi-chevron-down'"
            ></i>
          </button>

          <div v-if="dropdownOpen.purchases" class="product-submenu">
            <router-link
              v-for="item in menuGroups.purchases"
              :key="item.path"
              :to="item.path"
              class="submenu-item"
              :class="{ active: route.path === item.path }"
              @click="closeMenu"
            >
              <i :class="`bi ${item.icon}`"></i>
              <span>{{ item.label }}</span>
            </router-link>

            <router-link
              to="/all_purchase_returns"
              class="submenu-item"
              :class="{ active: route.path === '/all_purchase_returns' }"
              @click="closeMenu"
            >
              <i class="bi bi-box-seam"></i>
              <span>All Returned</span>
            </router-link>
          </div>
        </div>

        <!-- Stock -->
        <router-link
          to="/stock"
          class="nav-item"
          :class="{ active: route.path === '/stock' }"
          @click="closeMenu"
        >
          <i class="bi bi-box-seam"></i>
          <span>Stock</span>
        </router-link>

        <!-- Customers -->
        <div class="product-menu">
          <button
            type="button"
            class="nav-item dropdown-toggle-custom"
            :class="{ active: isDropdownActive('customers') }"
            @click="toggleDropdown('customers')"
          >
            <i class="bi bi-people"></i>
            <span>Customers</span>
            <i
              class="bi ms-auto"
              :class="dropdownOpen.customers ? 'bi-chevron-up' : 'bi-chevron-down'"
            ></i>
          </button>

          <div v-if="dropdownOpen.customers" class="product-submenu">
            <router-link
              v-for="item in menuGroups.customers"
              :key="item.path"
              :to="item.path"
              class="submenu-item"
              :class="{ active: route.path === item.path }"
              @click="closeMenu"
            >
              <i :class="`bi ${item.icon}`"></i>
              <span>{{ item.label }}</span>
            </router-link>
          </div>
        </div>

        <!-- Suppliers -->
        <div class="product-menu">
          <button
            type="button"
            class="nav-item dropdown-toggle-custom"
            :class="{ active: isDropdownActive('suppliers') }"
            @click="toggleDropdown('suppliers')"
          >
            <i class="bi bi-person-lines-fill"></i>
            <span>Suppliers</span>
            <i
              class="bi ms-auto"
              :class="dropdownOpen.suppliers ? 'bi-chevron-up' : 'bi-chevron-down'"
            ></i>
          </button>

          <div v-if="dropdownOpen.suppliers" class="product-submenu">
            <router-link
              v-for="item in menuGroups.suppliers"
              :key="item.path"
              :to="item.path"
              class="submenu-item"
              :class="{ active: route.path === item.path }"
              @click="closeMenu"
            >
              <i :class="`bi ${item.icon}`"></i>
              <span>{{ item.label }}</span>
            </router-link>
          </div>
        </div>

        <!-- Expense Management -->
        <div class="product-menu">
          <button
            type="button"
            class="nav-item dropdown-toggle-custom"
            :class="{ active: isDropdownActive('expenses') }"
            @click="toggleDropdown('expenses')"
          >
            <i class="bi bi-wallet2"></i>
            <span>Expense Management</span>
            <i
              class="bi ms-auto"
              :class="dropdownOpen.expenses ? 'bi-chevron-up' : 'bi-chevron-down'"
            ></i>
          </button>

          <div v-if="dropdownOpen.expenses" class="product-submenu">
            <router-link
              v-for="item in menuGroups.expenses"
              :key="item.path"
              :to="item.path"
              class="submenu-item"
              :class="{ active: route.path === item.path }"
              @click="closeMenu"
            >
              <i :class="`bi ${item.icon}`"></i>
              <span>{{ item.label }}</span>
            </router-link>
          </div>
        </div>

        <!-- Reports -->
        <div class="product-menu">
          <button
            type="button"
            class="nav-item dropdown-toggle-custom"
            :class="{ active: isDropdownActive('reports') }"
            @click="toggleDropdown('reports')"
          >
            <i class="bi bi-file-earmark-bar-graph"></i>
            <span>Reports</span>
            <i
              class="bi ms-auto"
              :class="dropdownOpen.reports ? 'bi-chevron-up' : 'bi-chevron-down'"
            ></i>
          </button>

          <div v-if="dropdownOpen.reports" class="product-submenu">
            <router-link
              v-for="item in menuGroups.reports"
              :key="item.path"
              :to="item.path"
              class="submenu-item"
              :class="{ active: route.path === item.path }"
              @click="closeMenu"
            >
              <i :class="`bi ${item.icon}`"></i>
              <span>{{ item.label }}</span>
            </router-link>
          </div>
        </div>

        <!-- Settings -->
        <div class="product-menu">
          <button
            type="button"
            class="nav-item dropdown-toggle-custom"
            :class="{ active: isDropdownActive('settings') }"
            @click="toggleDropdown('settings')"
          >
            <i class="bi bi-gear"></i>
            <span>Settings</span>
            <i
              class="bi ms-auto"
              :class="dropdownOpen.settings ? 'bi-chevron-up' : 'bi-chevron-down'"
            ></i>
          </button>

          <div v-if="dropdownOpen.settings" class="product-submenu">
            <router-link
              to="/settings"
              class="submenu-item"
              :class="{ active: route.path === '/settings' }"
              @click="closeMenu"
            >
              <i class="bi bi-truck"></i>
              <span>Delivery Cost</span>
            </router-link>

            <router-link
              to="/change-password"
              class="submenu-item"
              :class="{ active: route.path === '/change-password' }"
              @click="closeMenu"
            >
              <i class="bi bi-key"></i>
              <span>Password Change</span>
            </router-link>
          </div>
        </div>

      </nav>

      <!-- Sidebar Bottom -->
      <div class="sidebar-bottom">
        <div class="offline-card">
          <i class="bi bi-wifi"></i>
          <div>
            <strong>Offline Mode</strong>
            <small>Demo interface</small>
          </div>
        </div>

        <div class="sidebar-admin">
          <div class="avatar">
            <i class="bi bi-person-fill"></i>
          </div>

          <div class="admin-info">
            <strong>Admin</strong>
            <small>Owner</small>
          </div>

          <i class="bi bi-chevron-down ms-auto"></i>
        </div>
      </div>

    </aside>
  </div>
</template>

<script setup>
import { reactive, ref, watch } from 'vue'
import { useRoute } from 'vue-router'

// Bostro Kutir Logo
import logoImg from '@/assets/bastra kutir.png'

const route = useRoute()

const sidebarOpen = ref(false)

const menuGroups = {
  products: [
    { label: 'All Products', path: '/allProduct', icon: 'bi-list-ul' },
    { label: 'Add New Products', path: '/productAdd', icon: 'bi-plus-circle' },
    { label: 'Product Categories', path: '/product-categories', icon: 'bi-grid' },
    { label: 'Product Subcategories', path: '/product-subcategories', icon: 'bi-diagram-3' },
    { label: 'Brands Management', path: '/brands', icon: 'bi-tags' },
    { label: 'Units Management', path: '/units', icon: 'bi-rulers' },
    { label: 'Product Barcode / QR', path: '/product-barcode', icon: 'bi-upc-scan' },
  ],

  sales: [
    { label: 'New Sale (POS)', path: '/myShop', icon: 'bi-cart-plus' },
    { label: 'All Sales', path: '/all-sales', icon: 'bi-receipt' },
    { label: 'Sales Return', path: '/sales-return', icon: 'bi-arrow-return-left' },
  ],

  ecommerce: [
    { label: 'E-commerce Orders', path: '/ecommerce-orders', icon: 'bi-bag-check' },
    { label: 'Slider Management', path: '/sliders', icon: 'bi-images' },
    { label: 'Page Banner ', path: '/banner', icon: 'bi-images' },
    { label: 'About Management', path: '/about-management', icon: 'bi-info-circle' },
    { label: 'Client Messages', path: '/client-messages', icon: 'bi-chat-left-text' },
  ],

  purchases: [
    { label: 'All Purchases', path: '/purchases', icon: 'bi-list-ul' },
    { label: 'New Purchase', path: '/purchases/create', icon: 'bi-plus-circle' },
    { label: 'Purchase Returns', path: '/purchase-returns', icon: 'bi-arrow-return-left' },
  ],

  customers: [
    { label: 'All Customers', path: '/customers', icon: 'bi-people' },
    { label: 'Add New Customer', path: '/customers/create', icon: 'bi-person-plus' },
  ],

  suppliers: [
    { label: 'All Suppliers', path: '/suppliers', icon: 'bi-people' },
    { label: 'Add Supplier', path: '/suppliers/create', icon: 'bi-person-plus' },
  ],

  expenses: [
    { label: 'Expense Categories', path: '/expense-categories', icon: 'bi-tags' },
    { label: 'Add Expense', path: '/add-expense', icon: 'bi-plus-circle' },
    { label: 'All Expenses', path: '/all-expenses', icon: 'bi-receipt' },
  ],

  reports: [
    { label: 'Reports Dashboard', path: '/reports', icon: 'bi-speedometer2' },
    { label: 'Sales Report', path: '/reports/sales', icon: 'bi-receipt' },
    { label: 'Purchase Report', path: '/reports/purchases', icon: 'bi-cart3' },
    { label: 'Stock Report', path: '/reports/stock', icon: 'bi-box-seam' },
    { label: 'Expense Report', path: '/reports/expenses', icon: 'bi-wallet2' },
    { label: 'Profit & Loss', path: '/reports/profit-loss', icon: 'bi-graph-up-arrow' },
    { label: 'Due Report', path: '/reports/due', icon: 'bi-cash-stack' },
    { label: 'Suppliers Due', path: '/supplierDueReport', icon: 'bi-person-exclamation' },
  ],
}

const dropdownOpen = reactive({
  products: false,
  sales: false,
  ecommerce: false,
  purchases: false,
  customers: false,
  suppliers: false,
  expenses: false,
  reports: false,
  settings: false,
})

const dropdownRoutes = Object.fromEntries(
  Object.entries(menuGroups).map(([menu, items]) => [
    menu,
    items.map(item => item.path),
  ])
)

// Settings routes
dropdownRoutes.settings = ['/settings', '/change-password']

function isDropdownActive(menu) {
  return dropdownRoutes[menu]?.includes(route.path) ?? false
}

function toggleDropdown(menu) {
  const shouldOpen = !dropdownOpen[menu]

  Object.keys(dropdownOpen).forEach(key => {
    dropdownOpen[key] = false
  })

  dropdownOpen[menu] = shouldOpen
}

function toggleMobileMenu() {
  sidebarOpen.value = !sidebarOpen.value
}

function closeMobileMenu() {
  sidebarOpen.value = false
}

function closeMenu() {
  closeMobileMenu()
}

function syncDropdownWithRoute(path) {
  Object.keys(dropdownRoutes).forEach(menu => {
    dropdownOpen[menu] = dropdownRoutes[menu].includes(path)
  })
}

syncDropdownWithRoute(route.path)

watch(
  () => route.path,
  path => {
    syncDropdownWithRoute(path)
    closeMobileMenu()
  }
)
</script>

<style scoped>
/* Sidebar Wrapper */
.sidebar-wrapper {
  flex: 0 0 260px;
  width: 260px;
  min-width: 260px;
}

/* Main Sidebar */
.sidebar {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  width: 260px;
  min-width: 260px;
  height: 100vh;
  min-height: 100vh;
  position: sticky;
  top: 0;
  left: 0;
  z-index: 1000;
  padding: 23px 14px 18px;
  overflow-x: hidden;
  overflow-y: auto;
  background: #F8F9FB;
  color: #1F2937;
  border-right: 1px solid #E5E7EB;
  scrollbar-width: thin;
  scrollbar-color: #CBD5E1 transparent;
}

.sidebar::-webkit-scrollbar {
  width: 5px;
}

.sidebar::-webkit-scrollbar-thumb {
  background: #CBD5E1;
  border-radius: 10px;
}

/* Brand */
.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
  background-color: #FFFFFF;
  width: 114%;
  margin-left: -11px;
  margin-top: -20px;
  padding: 12px 14px;
  border-bottom: 1px solid #E5E7EB;
}

.brand-logo {
  display: grid;
  place-items: center;
  width: 58px;
  height: 58px;
  flex-shrink: 0;
  border-radius: 50%;
  overflow: hidden;
  background: #FFFFFF;
}

.brand-logo img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.brand-text {
  margin-top: 2px;
  min-width: 0;
}

.brand h5 {
  margin: 0 0 3px;
  font-size: 17px;
  font-weight: 700;
  color: #111827;
}

.brand small {
  color: #64748B;
  font-size: 11px;
}

/* Navigation */
.sidebar-nav {
  display: flex;
  flex-direction: column;
  gap: 7px;
  flex: 1;
  margin-top: 15px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 14px;
  width: 100%;
  min-height: 43px;
  padding: 0 16px;
  box-sizing: border-box;
  border: 1px solid transparent;
  border-radius: 8px;
  background: transparent;
  color: #374151;
  text-decoration: none;
  cursor: pointer;
  font-family: inherit;
  font-size: 14px;
  font-weight: 500;
  text-align: left;
  transition: background 0.2s ease, color 0.2s ease, border-color 0.2s ease;
}

.nav-item > i:first-child {
  width: 22px;
  flex-shrink: 0;
  font-size: 18px;
  text-align: center;
}

.nav-item:hover {
  background: #E8F0FE;
  color: #1D4ED8;
}

.nav-item.active {
  background: #2563EB;
  border-color: #1D4ED8;
  color: #FFFFFF;
  font-weight: 600;
}

.nav-item:focus-visible {
  outline: 2px solid #1D4ED8;
  outline-offset: 2px;
}

.dropdown-toggle-custom {
  font-family: inherit;
}

.dropdown-toggle-custom.active {
  background: #2563EB;
  border-color: #1D4ED8;
  color: #FFFFFF;
  font-weight: 600;
}

.dropdown-toggle-custom:not(.active):hover {
  background: #E8F0FE;
  color: #1D4ED8;
}

.dropdown-toggle-custom:focus-visible {
  outline: 2px solid #2563EB;
  outline-offset: 2px;
}

/* Dropdown Menu */
.product-menu {
  display: flex;
  flex-direction: column;
}

.product-submenu {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 6px 0 6px 27px;
}

.submenu-item {
  display: flex;
  align-items: center;
  gap: 11px;
  min-height: 37px;
  padding: 0 12px;
  border: 1px solid transparent;
  border-radius: 7px;
  color: #475569;
  background: transparent;
  text-decoration: none;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.2s ease, color 0.2s ease;
}

.submenu-item i {
  flex-shrink: 0;
  font-size: 15px;
}

.submenu-item:hover {
  background: #DBEAFE;
  color: #1D4ED8;
}

.submenu-item.active {
  background: #2563EB;
  border-color: #1D4ED8;
  color: #FFFFFF;
  font-weight: 600;
}

.submenu-item:focus-visible {
  background: #2563EB;
  color: #FFFFFF;
  outline: 2px solid #1D4ED8;
  outline-offset: 2px;
}

.submenu-item.active:hover {
  background: #1D4ED8;
  color: #FFFFFF;
}

.ms-auto {
  margin-left: auto;
}

/* Sidebar Bottom */
.sidebar-bottom {
  margin-top: auto;
  padding-top: 28px;
  flex-shrink: 0;
}

.offline-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 12px;
  margin-bottom: 20px;
  border: 1px solid #E2E8F0;
  border-radius: 9px;
  background: #FFFFFF;
  color: #334155;
}

.offline-card > i {
  color: #059669;
  font-size: 21px;
}

.offline-card strong,
.sidebar-admin strong {
  display: block;
  font-size: 12px;
  color: #1F2937;
  font-weight: 600;
}

.offline-card small,
.sidebar-admin small {
  display: block;
  margin-top: 4px;
  color: #64748B;
  font-size: 10px;
}

/* Admin Profile */
.sidebar-admin {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 17px 8px 0;
  border-top: 1px solid #E2E8F0;
}

.avatar {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  flex-shrink: 0;
  border-radius: 50%;
  color: #FFFFFF;
  background: #64748B;
  font-size: 22px;
}

.admin-info {
  min-width: 0;
}

/* Mobile Menu */
.mobile-menu-toggle,
.sidebar-backdrop {
  display: none;
}

@media (max-width: 950px) {
  .sidebar-wrapper {
    width: 0;
    min-width: 0;
    flex: 0 0 0;
  }

  .mobile-menu-toggle {
    display: flex;
    position: fixed;
    top: 12px;
    left: 12px;
    z-index: 1200;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: 44px;
    padding: 0;
    border: 0;
    border-radius: 10px;
    background: #2563EB;
    color: #FFFFFF;
    box-shadow: 0 3px 12px rgba(0, 0, 0, 0.15);
    font-size: 23px;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }

  .mobile-menu-toggle:hover {
    background: #1D4ED8;
  }

  .mobile-menu-toggle:focus-visible {
    outline: 3px solid #93C5FD;
    outline-offset: 3px;
  }

  .sidebar {
    position: fixed;
    top: 0;
    bottom: 0;
    left: 0;
    z-index: 1100;
    width: 280px;
    min-width: 280px;
    height: 100vh;
    height: 100dvh;
    min-height: 0;
    padding-top: 72px;
    overflow-y: auto;
    overscroll-behavior: contain;
    background: #F8F9FB;
    transform: translateX(-100%);
    visibility: hidden;
    transition: transform 0.25s ease, visibility 0.25s ease;
  }

  .sidebar.sidebar-open {
    transform: translateX(0);
    visibility: visible;
  }

  .sidebar-backdrop {
    display: block;
    position: fixed;
    inset: 0;
    z-index: 1050;
    background: rgba(15, 23, 42, 0.50);
    -webkit-tap-highlight-color: transparent;
  }

  .brand {
    padding-bottom: 10px;
  }

  .sidebar-bottom {
    padding-bottom: 12px;
  }
}

@media (max-width: 360px) {
  .sidebar {
    width: 86vw;
    min-width: 0;
  }

  .mobile-menu-toggle {
    width: 42px;
    height: 42px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .nav-item,
  .submenu-item,
  .sidebar,
  .mobile-menu-toggle {
    transition: none;
  }
}
</style>
