
import { createRouter, createWebHistory } from 'vue-router'

// =========================
// ROUTES
// =========================

const routes = [
  {
    path: '/login',
    name: 'LoginPageView',
    component: () => import('../views/LoginView.vue'),
    meta: { title: 'Login', guestOnly: true },
  },
  {
    path: '/',
    name: 'dashboardView',
    component: () => import('../views/DashboardView.vue'),
    meta: { title: 'Dashboard', requiresAuth: true },
  },
  {
    path: '/sidebarmenu',
    name: 'SidebarMenu',
    component: () => import('../views/SidebarMenuView.vue'),
    meta: { title: 'Sidebar Menu', requiresAuth: true },
  },
  {
    path: '/productAdd',
    name: 'ProductAddView',
    component: () => import('../views/ProductAdd.vue'),
    meta: { title: 'Add Product', requiresAuth: true },
  },
  {
    path: '/allProduct',
    name: 'AllProductView',
    component: () => import('../views/AllProductView.vue'),
    meta: { title: 'All Products', requiresAuth: true },
  },
  {
    path: '/myShop',
    name: 'MyShop',
    component: () => import('../views/MyShopView.vue'),
    meta: { title: 'My Shop', requiresAuth: true },
  },
  {
    path: '/all-sales',
    name: 'AllSalesView',
    component: () => import('../views/AllSalesView.vue'),
    meta: { title: 'All Sales', requiresAuth: true },
  },
  {
    path: '/new-sale',
    name: 'NewSalePos',
    component: () => import('../views/NewSaleView.vue'),
    meta: { title: 'New Sale', requiresAuth: true },
  },
  {
    path: '/sales-return',
    name: 'SalesReturn',
    component: () => import('../views/SalesReturnView.vue'),
    meta: { title: 'Sales Return', requiresAuth: true },
  },
  {
    path: '/product-categories',
    name: 'ProductCategories',
    component: () => import('../views/ProductCategoriesView.vue'),
    meta: { title: 'Product Categories', requiresAuth: true },
  },
  {
    path: '/product-subcategories',
    name: 'ProductSubCategories',
    component: () => import('../views/ProductSubCategoriesView.vue'),
    meta: { title: 'Product Categories', requiresAuth: true },
  },
  {
    path: '/brands',
    name: 'BrandManagement',
    component: () => import('../views/BrandManagementView.vue'),
    meta: { title: 'Brands', requiresAuth: true },
  },
  {
    path: '/units',
    name: 'UnitsManagement',
    component: () => import('../views/UnitsManagementView.vue'),
    meta: { title: 'Units', requiresAuth: true },
  },
  {
    path: '/product-barcode',
    name: 'ProductBarcode',
    component: () => import('../views/ProductBarcodeView.vue'),
    meta: { title: 'Product Barcode', requiresAuth: true },
  },
  {
    path: '/purchases',
    name: 'Purchases',
    component: () => import('../views/AllPurchasesView.vue'),
    meta: { title: 'All Purchases', requiresAuth: true },
  },
  {
    path: '/purchases/create',
    name: 'PurchasesCreate',
    component: () => import('../views/PurchasesCreateView.vue'),
    meta: { title: 'New Purchase', requiresAuth: true },
  },
  {
    path: '/purchase-returns',
    name: 'PurchasesReturn',
    component: () => import('../views/PurchasesReturnView.vue'),
    meta: { title: 'Purchase Returns', requiresAuth: true },
  },
  {
    path: '/stock',
    name: 'Stock',
    component: () => import('../views/StockManagement.vue'),
    meta: { title: 'Stock Management', requiresAuth: true },
  },
  {
    path: '/all-expenses',
    name: 'AllExpenses',
    component: () => import('../views/AllExpense.vue'),
    meta: { title: 'All Expenses', requiresAuth: true },
  },
  {
    path: '/expense-categories',
    name: 'ExpenseCategories',
    component: () => import('../views/ExpenseCategoryView.vue'),
    meta: { title: 'Expense Categories', requiresAuth: true },
  },
  {
    path: '/customers',
    name: 'AllCustomers',
    component: () => import('../views/CustomersView.vue'),
    meta: { title: 'Customers', requiresAuth: true },
  },
  {
    path: '/suppliers',
    name: 'AllSuppliers',
    component: () => import('../views/SuppliersView.vue'),
    meta: { title: 'Suppliers', requiresAuth: true },
  },
  {
    path: '/reports',
    name: 'ReportsDashboard',
    component: () => import('../views/ReportsView.vue'),
    meta: { title: 'Reports', requiresAuth: true },
  },
  {
    path: '/reports/sales',
    name: 'SalesReport',
    component: () => import('../views/SalesReportView.vue'),
    meta: { title: 'Sales Report', requiresAuth: true },
  },
  {
    path: '/reports/purchases',
    name: 'PurchaseReport',
    component: () => import('../views/PurchaseReportView.vue'),
    meta: { title: 'Purchase Report', requiresAuth: true },
  },
  {
    path: '/reports/stock',
    name: 'StockReport',
    component: () => import('../views/StockReportView.vue'),
    meta: { title: 'Stock Report', requiresAuth: true },
  },
  {
    path: '/reports/expenses',
    name: 'ExpenseReport',
    component: () => import('../views/ExpenseReportView.vue'),
    meta: { title: 'Expense Report', requiresAuth: true },
  },
  {
    path: '/reports/profit-loss',
    name: 'ProfitLoss',
    component: () => import('../views/ProfitLossReportView.vue'),
    meta: { title: 'Profit & Loss', requiresAuth: true },
  },
  {
    path: '/reports/Due',
    name: 'DueReports',
    component: () => import('../views/DueReportView.vue'),
    meta: { title: 'Due Reports', requiresAuth: true },
  },
  {
    path: '/ecommerce-orders',
    name: 'EcommerceOrders',
    component: () => import('../views/EcommerceOrdersView.vue'),
    meta: { title: 'E-commerce Orders', requiresAuth: true },
  },

  // =========================
  // E-COMMERCE SLIDER
  // =========================

  {
    path: '/sliders',
    name: 'Sliders',
    component: () => import('../views/SliderView.vue'),
    meta: { title: 'Slider Management', requiresAuth: true },
  },
  {
    path: '/banner',
    name: 'Banner',
    component: () => import('../views/BannerManagementView.vue'),
    meta: { title: 'Banner Management', requiresAuth: true },
  },
  {
    path: '/cat_banner',
    name: 'CatBanner',
    component: () => import('../views/CategoryBannerManagementView.vue'),
    meta: { title: 'Banner Management', requiresAuth: true },
  },

  // =========================
  // ABOUT PAGE MANAGEMENT
  // =========================

  {
    path: '/about-management',
    name: 'AboutManagement',
    component: () => import('../views/AboutManagementView.vue'),
    meta: { title: 'About Page Management', requiresAuth: true },
  },
  // =========================
  // CONTACT MESSAGES
  // =========================

  {
    path: '/client-messages',
    name: 'ContactMessages',
    component: () => import('../views/ContactMessagesView.vue'),
    meta: { title: 'Contact Messages', requiresAuth: true },
  },
  // =========================
  // SETTINGS
  // =========================

  {
    path: '/settings',
    name: 'Settings',
    component: () => import('../views/SettingsView.vue'),
    meta: { title: 'Settings', requiresAuth: true },
  },
  {
  path: '/change-password',
  name: 'ChangePassword',
  component: () => import('../views/ChangePasswordView.vue'),
  meta: { title: 'Password Change' }
  },
  {
    path: '/all_purchase_returns',
    name: 'AllPurchaseReturns',
    component: () => import('../views/AllPurchaseReturnsView.vue'),
    meta: { title: 'All Purchase Returns', requiresAuth: true },
  },
  {
    path: '/sales-returns/create',
    name: 'CreateSalesReturn',
    component: () => import('@/views/NewSalesReturnView.vue'),
    meta: { title: 'Create Sales Return', requiresAuth: true },
  },
  {
    path: '/sales-returns/:id',
    name: 'SalesReturnDetails',
    component: () => import('@/views/SalesReturnDetailsView.vue'),
    meta: { title: 'Sales Return Details', requiresAuth: true },
  },
  {
    path: '/supplierDueReport',
    name: 'SupplierDueReportView',
    component: () => import('@/views/SupplierDueReportView.vue'),
    meta: { title: 'Supplier Due Report', requiresAuth: true },
  },

  // =========================
  // UNKNOWN URL - KEEP LAST
  // =========================

  {
    path: '/:pathMatch(.*)*',
    redirect: '/',
  },
]

// =========================
// CREATE ROUTER
// =========================

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

// =========================
// AUTHENTICATION GUARD
// =========================

router.beforeEach((to) => {
  // Check both Local Storage and Session Storage
  const token =
    localStorage.getItem('shop_token') ||
    sessionStorage.getItem('shop_token')

  const isLoggedIn = Boolean(token)

  // Private pages require login
  if (to.meta.requiresAuth && !isLoggedIn) {
    return {
      name: 'LoginPageView',
      query: { redirect: to.fullPath },
      replace: true,
    }
  }

  // Logged-in users cannot return to Login page
  if (to.meta.guestOnly && isLoggedIn) {
    return {
      name: 'dashboardView',
      replace: true,
    }
  }

  return true
})

// =========================
// UPDATE BROWSER TAB TITLE
// =========================

router.afterEach((to) => {
  document.title = to.meta.title
    ? `${to.meta.title} | Smart Shop Management`
    : 'Smart Shop Management'
})

export default router
