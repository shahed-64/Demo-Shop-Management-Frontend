
<template>
  <div class="app-layout">
    <SidebarMenuView />

    <main class="main-content">
      <div class="all-sales-page">

        <!-- PAGE HEADER -->
        <div class="page-header">
          <div>
            <div class="breadcrumb">
              Sales <i class="bi bi-chevron-right"></i> All Sales
            </div>
            <h2>All Sales</h2>
            <p>Manage, track and review all your sales transactions.</p>
          </div>

          <div class="header-actions">
            <button class="btn-exchange" @click="openExchangeModal">
              <i class="bi bi-arrow-left-right"></i>
              New Exchange
            </button>

            <button class="btn-primary-custom" @click="goToNewSale">
              <i class="bi bi-plus-lg"></i>
              New Sale (POS)
            </button>
          </div>
        </div>

        <!-- SUMMARY CARDS -->
        <div class="summary-grid">
          <div class="summary-card">
            <div class="summary-icon blue">
              <i class="bi bi-receipt"></i>
            </div>
            <div class="summary-info">
              <span>Total Sales</span>
              <h3>{{ filteredSales.length }}</h3>
              <small>Transactions found</small>
            </div>
          </div>

          <div class="summary-card">
            <div class="summary-icon purple">
              <i class="bi bi-cash-stack"></i>
            </div>
            <div class="summary-info">
              <span>Total Sales Amount</span>
              <h3>{{ formatCurrency(totalSalesAmount) }}</h3>
              <small>Filtered sales amount</small>
            </div>
          </div>

          <div class="summary-card">
            <div class="summary-icon green">
              <i class="bi bi-check-circle"></i>
            </div>
            <div class="summary-info">
              <span>Total Paid</span>
              <h3>{{ formatCurrency(totalPaid) }}</h3>
              <small>Amount received</small>
            </div>
          </div>

          <div class="summary-card">
            <div class="summary-icon orange">
              <i class="bi bi-hourglass-split"></i>
            </div>
            <div class="summary-info">
              <span>Total Due</span>
              <h3>{{ formatCurrency(totalDue) }}</h3>
              <small>Outstanding amount</small>
            </div>
          </div>
        </div>

        <!-- SALES TABLE -->
        <section class="content-card">
          <div class="content-card-header">
            <div>
              <h5>Sales Transactions</h5>
              <p>View and manage all sales invoices.</p>
            </div>

            <button class="btn-outline-custom" @click="exportCSV">
              <i class="bi bi-download"></i>
              Export CSV
            </button>
          </div>

          <!-- FILTERS -->
          <div class="filter-area">
            <div class="search-box">
              <i class="bi bi-search"></i>
              <input
                v-model="searchQuery"
                type="text"
                placeholder="Search invoice, customer or phone..."
              />
              <button
                v-if="searchQuery"
                class="clear-search"
                @click="searchQuery = ''"
              >
                <i class="bi bi-x-lg"></i>
              </button>
            </div>

            <select v-model="paymentFilter" class="filter-select">
              <option value="all">All Payment Status</option>
              <option value="Paid">Paid</option>
              <option value="Partial">Partial</option>
              <option value="Due">Due</option>
            </select>

            <select v-model="dateFilter" class="filter-select">
              <option value="all">All Dates</option>
              <option value="today">Today</option>
              <option value="7days">Last 7 Days</option>
              <option value="30days">Last 30 Days</option>
            </select>

            <button class="btn-reset" @click="resetFilters">
              <i class="bi bi-arrow-counterclockwise"></i>
              Reset
            </button>
          </div>

          <!-- TABLE -->
          <div class="table-responsive">
            <table class="sales-table">
              <thead>
                <tr>
                  <th>Invoice No.</th>
                  <th>Date</th>
                  <th>Customer</th>
                  <th>Total Amount</th>
                  <th>Paid</th>
                  <th>Due</th>
                  <th>Payment Status</th>
                  <th class="text-center">Actions</th>
                </tr>
              </thead>

              <tbody>
                <tr v-for="sale in paginatedSales" :key="sale.id">
                  <td>
                    <span class="invoice-number">{{ sale.invoice }}</span>
                  </td>

                  <td>
                    <div class="date-cell">
                      <span>{{ formatDate(sale.date) }}</span>
                      <small>{{ formatTime(sale.date) }}</small>
                    </div>
                  </td>

                  <td>
                    <div class="customer-cell">
                      <div class="customer-avatar">
                        {{ getInitials(sale.customer) }}
                      </div>
                      <div>
                        <strong>{{ sale.customer }}</strong>
                        <small>{{ sale.phone }}</small>
                      </div>
                    </div>
                  </td>

                  <td class="amount-cell">
                    {{ formatCurrency(sale.total) }}
                  </td>

                  <td class="paid-amount">
                    {{ formatCurrency(sale.paid) }}
                  </td>

                  <td :class="{ 'due-amount': sale.due > 0 }">
                    {{ formatCurrency(sale.due) }}
                  </td>

                  <td>
                    <span
                      class="status-badge"
                      :class="statusClass(sale.status)"
                    >
                      <span class="status-dot"></span>
                      {{ sale.status }}
                    </span>
                  </td>

                  <td>
                    <div class="action-buttons">
                      <button
                        class="action-btn view-btn"
                        title="View Details"
                        @click="viewSale(sale)"
                      >
                        <i class="bi bi-eye"></i>
                      </button>

                      <button
                        class="action-btn print-btn"
                        title="Print Invoice"
                        @click="printSale(sale)"
                      >
                        <i class="bi bi-printer"></i>
                      </button>
                    </div>
                  </td>
                </tr>

                <tr v-if="paginatedSales.length === 0">
                  <td colspan="8">
                    <div class="empty-state">
                      <i class="bi bi-receipt-cutoff"></i>
                      <h6>No sales found</h6>
                      <p>Try changing your search or filter options.</p>
                      <button class="btn-reset" @click="resetFilters">
                        Clear Filters
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- PAGINATION -->
          <div
            class="pagination-area"
            v-if="filteredSales.length > 0"
          >
            <div class="pagination-info">
              Showing <strong>{{ startItem }}</strong> to
              <strong>{{ endItem }}</strong> of
              <strong>{{ filteredSales.length }}</strong> sales
            </div>

            <div class="pagination-controls">
              <select
                v-model.number="itemsPerPage"
                class="page-size-select"
              >
                <option :value="5">5 / page</option>
                <option :value="10">10 / page</option>
                <option :value="20">20 / page</option>
              </select>

              <button
                class="page-btn"
                :disabled="currentPage === 1"
                @click="currentPage--"
              >
                <i class="bi bi-chevron-left"></i>
              </button>

              <button
                v-for="page in visiblePages"
                :key="page"
                class="page-btn"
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
                <i class="bi bi-chevron-right"></i>
              </button>
            </div>
          </div>
        </section>
      </div>
    </main>

    <!-- =========================
         NEW EXCHANGE MODAL
    ========================= -->

    <div
      v-if="showExchangeModal"
      class="modal-overlay exchange-overlay"
      @click.self="closeExchangeModal"
    >
      <section class="exchange-modal">

        <div class="modal-header-custom">
          <div>
            <h5>New Product Exchange</h5>
            <p>Find an original invoice and exchange products.</p>
          </div>

          <button
            class="modal-close"
            :disabled="exchangeSaving"
            @click="closeExchangeModal"
          >
            <i class="bi bi-x-lg"></i>
          </button>
        </div>

        <div class="exchange-body">

          <!-- STEP 1: SEARCH INVOICE -->
          <div class="exchange-section">
            <h6 class="exchange-section-title">
              <span class="step-number">1</span>
              Find Original Invoice
            </h6>

            <div class="exchange-search-row">
              <div class="exchange-search-input">
                <i class="bi bi-search"></i>

                <input
                  v-model="exchangeSearch"
                  type="text"
                  placeholder="Enter invoice number..."
                  @keyup.enter="searchSaleForExchange"
                />
              </div>

              <button
                class="btn-primary-custom"
                :disabled="exchangeSearching || !exchangeSearch.trim()"
                @click="searchSaleForExchange"
              >
                <span
                  v-if="exchangeSearching"
                  class="exchange-spinner"
                ></span>
                <i v-else class="bi bi-search"></i>
                Search
              </button>
            </div>

            <p v-if="exchangeSearchError" class="exchange-error">
              {{ exchangeSearchError }}
            </p>

            <div
              v-if="exchangeSale"
              class="exchange-invoice-info"
            >
              <div>
                <small>Invoice Number</small>
                <strong>{{ exchangeSale.invoice_no }}</strong>
              </div>

              <div>
                <small>Customer</small>
                <strong>
                  {{ exchangeSale.customer?.name || 'Walk-in Customer' }}
                </strong>
              </div>

              <div>
                <small>Invoice Date</small>
                <strong>
                  {{ formatDate(exchangeSale.sale_date || exchangeSale.created_at) }}
                </strong>
              </div>

              <div>
                <small>Invoice Total</small>
                <strong>
                  {{ formatCurrency(exchangeSale.total_amount) }}
                </strong>
              </div>
            </div>
          </div>

          <!-- STEP 2: SELECT OLD PRODUCTS -->
          <div v-if="exchangeSale" class="exchange-section">
            <h6 class="exchange-section-title">
              <span class="step-number">2</span>
              Select Products to Exchange
            </h6>

            <p class="exchange-help">
              Select one or more products from this invoice. Only the remaining
              exchangeable quantity can be exchanged.
            </p>

            <div class="exchange-old-items">
              <div
                v-for="item in exchangeSale.items || []"
                :key="item.id"
                class="exchange-old-item"
              >
                <div class="exchange-old-item-top">
                  <label class="exchange-checkbox">
                    <input
                      type="checkbox"
                      :checked="isExchangeItemSelected(item.id)"
                      :disabled="Number(item.exchangeable_quantity ?? item.quantity ?? 0) <= 0"
                      @change="toggleExchangeItem(item)"
                    />

                    <span>
                      <strong>
                        {{ item.product_name || item.product?.name || 'Unknown Product' }}
                      </strong>

                      <small>
                        {{ item.variant_name || item.sku || 'No variant' }}
                      </small>
                    </span>
                  </label>

                  <span
                    class="exchange-available-badge"
                    :class="{
                      unavailable: Number(item.exchangeable_quantity ?? item.quantity ?? 0) <= 0
                    }"
                  >
                    Available: {{ item.exchangeable_quantity ?? item.quantity }}
                  </span>
                </div>

                <div class="exchange-old-item-details">
                  <div>
                    <small>Sold Qty</small>
                    <strong>{{ item.quantity }}</strong>
                  </div>

                  <div>
                    <small>Already Returned</small>
                    <strong>{{ item.returned_quantity || 0 }}</strong>
                  </div>

                  <div>
                    <small>Already Exchanged</small>
                    <strong>{{ item.exchanged_quantity || 0 }}</strong>
                  </div>

                  <div>
                    <small>Unit Price</small>
                    <strong>{{ formatCurrency(item.unit_price) }}</strong>
                  </div>
                </div>

                <!-- SELECTED ITEM FORM -->
                <div
                  v-if="isExchangeItemSelected(item.id)"
                  class="exchange-item-form"
                >
                  <div class="exchange-form-grid">
                    <div class="exchange-field">
                      <label>Old Quantity</label>
                      <input
                        type="number"
                        min="1"
                        :max="Number(item.exchangeable_quantity ?? item.quantity)"
                        :value="getExchangeItem(item.id).old_quantity"
                        @input="updateExchangeItem(item.id, 'old_quantity', $event.target.value)"
                      />
                    </div>

                    <div class="exchange-field">
                      <label>Old Product Condition</label>
                      <select
                        :value="getExchangeItem(item.id).old_product_condition"
                        @change="updateExchangeItem(item.id, 'old_product_condition', $event.target.value)"
                      >
                        <option value="good">Good - Add to Stock</option>
                        <option value="damaged">Damaged - No Stock Return</option>
                      </select>
                    </div>
                  </div>

                  <div class="exchange-replacement-heading">
                    <i class="bi bi-arrow-down-circle"></i>
                    Replacement Product
                  </div>

                  <div class="exchange-field">
                    <label>Search Replacement Product</label>

                    <input
                      type="text"
                      :value="getExchangeItem(item.id).product_search"
                      placeholder="Search product name, SKU or barcode..."
                      @input="searchReplacementProducts(item.id, $event.target.value)"
                    />

                    <small
                      v-if="getExchangeItem(item.id).product_loading"
                      class="exchange-muted"
                    >
                      Searching products...
                    </small>

                    <div
                      v-if="getExchangeItem(item.id).product_results.length"
                      class="replacement-results"
                    >
                      <button
                        v-for="product in getExchangeItem(item.id).product_results"
                        :key="product.id"
                        type="button"
                        class="replacement-result"
                        @click="selectReplacementProduct(item.id, product)"
                      >
                        <span>
                          <strong>{{ product.name }}</strong>
                          <small>
                            SKU: {{ product.sku || 'N/A' }}
                            · Stock: {{ product.stock ?? 0 }}
                          </small>
                        </span>

                        <strong>
                          {{ formatCurrency(product.sale_price) }}
                        </strong>
                      </button>
                    </div>
                  </div>

                  <div
                    v-if="getExchangeItem(item.id).new_product"
                    class="selected-replacement"
                  >
                    <div class="selected-replacement-info">
                      <strong>
                        {{ getExchangeItem(item.id).new_product.name }}
                      </strong>

                      <small>
                        {{ getExchangeItem(item.id).new_product.sku || 'No SKU' }}
                      </small>
                    </div>

                    <button
                      type="button"
                      class="remove-replacement"
                      @click="clearReplacementProduct(item.id)"
                    >
                      <i class="bi bi-x-lg"></i>
                    </button>
                  </div>

                  <!-- VARIANT -->
                  <div
                    v-if="getExchangeItem(item.id).new_product?.variants?.length"
                    class="exchange-field"
                  >
                    <label>Select Variant</label>

                    <select
                      :value="getExchangeItem(item.id).new_variant_id || ''"
                      @change="selectReplacementVariant(item.id, $event.target.value)"
                    >
                      <option value="">Select variant</option>

                      <option
                        v-for="variant in getActiveVariants(getExchangeItem(item.id).new_product)"
                        :key="variant.id"
                        :value="variant.id"
                      >
                        {{ variant.size || '' }}
                        {{ variant.color || '' }}
                        · Stock: {{ variant.stock }}
                        · {{ formatCurrency(variant.sale_price) }}
                      </option>
                    </select>
                  </div>

                  <!-- NEW QUANTITY -->
                  <div
                    v-if="getExchangeItem(item.id).new_product"
                    class="exchange-form-grid"
                  >
                    <div class="exchange-field">
                      <label>Replacement Quantity</label>
                      <input
                        type="number"
                        min="1"
                        :value="getExchangeItem(item.id).new_quantity"
                        @input="updateExchangeItem(item.id, 'new_quantity', $event.target.value)"
                      />
                    </div>

                    <div class="exchange-field">
                      <label>Replacement Unit Price</label>
                      <input
                        type="text"
                        readonly
                        :value="formatCurrency(getReplacementPrice(getExchangeItem(item.id)))"
                      />
                    </div>
                  </div>

                  <p
                    v-if="getExchangeItem(item.id).product_error"
                    class="exchange-error"
                  >
                    {{ getExchangeItem(item.id).product_error }}
                  </p>
                </div>
              </div>

              <div
                v-if="!exchangeSale.items?.length"
                class="exchange-empty"
              >
                No products found in this invoice.
              </div>
            </div>
          </div>

          <!-- STEP 3: EXCHANGE SUMMARY -->
          <div
            v-if="exchangeSale && selectedExchangeItems.length"
            class="exchange-section"
          >
            <h6 class="exchange-section-title">
              <span class="step-number">3</span>
              Exchange Summary
            </h6>

            <div class="exchange-summary">
              <div>
                <span>Old Products Value (Estimated)</span>
                <strong>{{ formatCurrency(estimatedOldTotal) }}</strong>
              </div>

              <div>
                <span>Replacement Products Value</span>
                <strong>{{ formatCurrency(estimatedNewTotal) }}</strong>
              </div>

              <div class="exchange-difference">
                <span>
                  {{
                    estimatedDifference > 0.009
                      ? 'Customer Will Pay'
                      : estimatedDifference < -0.009
                        ? 'Customer Refund / Credit'
                        : 'No Price Difference'
                  }}
                </span>

                <strong
                  :class="{
                    'difference-positive': estimatedDifference > 0.009,
                    'difference-negative': estimatedDifference < -0.009
                  }"
                >
                  {{ formatCurrency(Math.abs(estimatedDifference)) }}
                </strong>
              </div>
            </div>

            <!-- REFUND OR CUSTOMER CREDIT -->
            <div
              v-if="estimatedDifference < -0.009"
              class="exchange-settlement"
            >
              <div class="exchange-field">
                <label>How should the customer receive the difference?</label>

                <select v-model="exchangeSettlementMethod">
                  <option value="cash_refund">Cash Refund</option>
                  <option value="customer_credit">Add to Customer Credit</option>
                </select>
              </div>
            </div>

            <!-- CUSTOMER PAYMENT -->
            <div
              v-else-if="estimatedDifference > 0.009"
              class="exchange-settlement"
            >
              <div class="exchange-field">
                <label>Customer Payment Method</label>

                <select v-model="exchangePaymentMethod">
                  <option value="cash">Cash</option>
                  <option value="card">Card</option>
                  <option value="bkash">bKash</option>
                  <option value="nagad">Nagad</option>
                </select>
              </div>
            </div>

            <div
              v-else
              class="exchange-no-difference"
            >
              <i class="bi bi-check-circle"></i>
              No additional payment or refund is required.
            </div>

            <div class="exchange-field exchange-notes">
              <label>Notes (Optional)</label>
              <textarea
                v-model="exchangeNotes"
                rows="2"
                placeholder="Exchange notes..."
              ></textarea>
            </div>

            <p class="exchange-disclaimer">
              * Amounts shown are estimates. Final exchange values are
              calculated and validated by the server.
            </p>
          </div>

          <p
            v-if="exchangeError"
            class="exchange-error exchange-main-error"
          >
            {{ exchangeError }}
          </p>

        </div>

        <div class="modal-footer-custom">
          <button
            class="btn-outline-custom"
            :disabled="exchangeSaving"
            @click="closeExchangeModal"
          >
            Cancel
          </button>

          <button
            v-if="exchangeSale"
            class="btn-primary-custom"
            :disabled="exchangeSaving || !canSubmitExchange"
            @click="submitExchange"
          >
            <span
              v-if="exchangeSaving"
              class="exchange-spinner"
            ></span>

            <i v-else class="bi bi-check2-circle"></i>

            {{ exchangeSaving ? 'Processing...' : 'Complete Exchange' }}
          </button>
        </div>

      </section>
    </div>

    <!-- =========================
         SALE DETAILS MODAL
    ========================= -->

    <div
      v-if="selectedSale"
      class="modal-overlay"
      @click.self="selectedSale = null"
      @keydown.esc="selectedSale = null"
    >
      <section class="sale-modal">
        <div class="modal-header-custom">
          <div>
            <h5>Sale Details</h5>
            <p>Invoice {{ selectedSale.invoice }}</p>
          </div>

          <button
            class="modal-close"
            @click="selectedSale = null"
          >
            <i class="bi bi-x-lg"></i>
          </button>
        </div>

        <div class="modal-body-custom">
          <div class="invoice-top">
            <div class="invoice-brand">
              <div class="invoice-brand-icon">
                <i class="bi bi-shop"></i>
              </div>
              <div>
                <h4>My Shop</h4>
                <span>Sales Invoice</span>
              </div>
            </div>

            <span
              class="status-badge"
              :class="statusClass(selectedSale.status)"
            >
              <span class="status-dot"></span>
              {{ selectedSale.status }}
            </span>
          </div>

          <div class="invoice-info-grid">
            <div>
              <label>Invoice Number</label>
              <strong>{{ selectedSale.invoice }}</strong>
            </div>

            <div>
              <label>Date & Time</label>
              <strong>
                {{ formatDate(selectedSale.date) }}
                {{ formatTime(selectedSale.date) }}
              </strong>
            </div>

            <div>
              <label>Customer</label>
              <strong>{{ selectedSale.customer }}</strong>
            </div>

            <div>
              <label>Phone</label>
              <strong>{{ selectedSale.phone }}</strong>
            </div>
          </div>

          <div class="invoice-items-heading">
            <h6>Items Summary</h6>
            <span>{{ selectedSale.items.length }} item(s)</span>
          </div>

          <div class="table-responsive">
            <table class="invoice-items-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Qty</th>
                  <th>Price</th>
                  <th>Total</th>
                </tr>
              </thead>

              <tbody>
                <tr
                  v-for="(item, index) in selectedSale.items"
                  :key="index"
                >
                  <td>{{ item.name }}</td>
                  <td>{{ item.qty }}</td>
                  <td>{{ formatCurrency(item.price) }}</td>
                  <td>{{ formatCurrency(item.total) }}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="invoice-totals">
            <div>
              <span>Subtotal</span>
              <strong>{{ formatCurrency(selectedSale.subtotal) }}</strong>
            </div>

            <div>
              <span>Discount</span>
              <strong>{{ formatCurrency(selectedSale.discount) }}</strong>
            </div>

            <div class="invoice-total">
              <span>Total Amount</span>
              <strong>{{ formatCurrency(selectedSale.total) }}</strong>
            </div>

            <div>
              <span>Paid Amount</span>
              <strong class="paid-amount">
                {{ formatCurrency(selectedSale.paid) }}
              </strong>
            </div>

            <div>
              <span>Due Amount</span>
              <strong :class="{ 'due-amount': selectedSale.due > 0 }">
                {{ formatCurrency(selectedSale.due) }}
              </strong>
            </div>
          </div>

          <div v-if="selectedSale.note" class="invoice-note">
            <strong>Note:</strong> {{ selectedSale.note }}
          </div>
        </div>

        <div class="modal-footer-custom">
          <button
            class="btn-outline-custom"
            @click="selectedSale = null"
          >
            Close
          </button>

          <button
            class="btn-primary-custom"
            @click="printSale(selectedSale)"
          >
            <i class="bi bi-printer"></i>
            Print Invoice
          </button>
        </div>
      </section>
    </div>

  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import SidebarMenuView from './SidebarMenuView.vue'
import api from '@/services/api'

const router = useRouter()

const searchQuery = ref('')
const paymentFilter = ref('all')
const dateFilter = ref('all')
const currentPage = ref(1)
const itemsPerPage = ref(10)
const selectedSale = ref(null)

const sales = ref([])
const loading = ref(false)
const errorMessage = ref('')

/* =========================
   PRODUCT EXCHANGE STATE
========================= */

const showExchangeModal = ref(false)

const exchangeSearch = ref('')
const exchangeSearching = ref(false)
const exchangeSearchError = ref('')

const exchangeSale = ref(null)
const exchangeItems = ref([])

const exchangeSaving = ref(false)
const exchangeError = ref('')

const exchangeSettlementMethod = ref('cash_refund')
const exchangePaymentMethod = ref('cash')
const exchangeNotes = ref('')

/* =========================
   LOAD SALES FROM DATABASE
========================= */

async function fetchSales() {
  loading.value = true
  errorMessage.value = ''

  try {
    const response = await api.get('/sales')

    const result = response.data?.data ?? response.data

    if (!result?.success) {
      throw new Error(result?.message || 'Failed to load sales.')
    }

    sales.value = (result.sales || []).map((sale) => {
      const items = (sale.items || []).map((item) => ({
        id: item.id,
        name:
          item.product_name ||
          item.variant_name ||
          item.product?.name ||
          'Unknown Product',

        qty: Number(item.quantity || 0),
        price: Number(item.unit_price || 0),
        discount: Number(item.discount || 0),
        total: Number(item.total || 0)
      }))

      const customer = sale.customer || {}

      return {
        id: sale.id,
        invoice: sale.invoice_no || `SALE-${sale.id}`,
        date: sale.sale_date || sale.created_at,
        customer: customer.name || 'Walk-in Customer',
        phone: customer.phone || 'N/A',
        subtotal: Number(sale.subtotal || 0),
        discount: Number(sale.discount || 0),
        total: Number(sale.total_amount || 0),
        paid: Number(sale.paid_amount || 0),
        due: Number(sale.due_amount || 0),
        status: normalizePaymentStatus(sale.payment_status),
        saleStatus: sale.status,
        paymentMethod: sale.payment_method || '',
        note: sale.notes || '',
        items
      }
    })

  } catch (error) {
    console.error('Sales loading error:', error)

    errorMessage.value =
      error.response?.data?.message ||
      error.message ||
      'Unable to load sales.'

    sales.value = []
  } finally {
    loading.value = false
  }
}

function normalizePaymentStatus(status) {
  const value = String(status || '').toLowerCase()

  if (value === 'paid') return 'Paid'
  if (value === 'partial') return 'Partial'
  if (value === 'due') return 'Due'

  return status || 'Due'
}

onMounted(() => {
  fetchSales()
})

/* =========================
   FILTER SALES
========================= */

const filteredSales = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()
  const now = new Date()

  return sales.value.filter((sale) => {
    const matchesSearch =
      !query ||
      sale.invoice.toLowerCase().includes(query) ||
      sale.customer.toLowerCase().includes(query) ||
      sale.phone.toLowerCase().includes(query)

    const matchesPayment =
      paymentFilter.value === 'all' ||
      sale.status === paymentFilter.value

    const saleDate = new Date(sale.date)
    let matchesDate = true

    if (dateFilter.value === 'today') {
      matchesDate =
        saleDate.toDateString() === now.toDateString()

    } else if (dateFilter.value === '7days') {
      const start = new Date(now)
      start.setDate(now.getDate() - 6)
      start.setHours(0, 0, 0, 0)

      matchesDate =
        saleDate >= start && saleDate <= now

    } else if (dateFilter.value === '30days') {
      const start = new Date(now)
      start.setDate(now.getDate() - 29)
      start.setHours(0, 0, 0, 0)

      matchesDate =
        saleDate >= start && saleDate <= now
    }

    return matchesSearch && matchesPayment && matchesDate
  })
})

/* =========================
   SUMMARY
========================= */

const totalSalesAmount = computed(() =>
  filteredSales.value.reduce(
    (sum, sale) => sum + sale.total,
    0
  )
)

const totalPaid = computed(() =>
  filteredSales.value.reduce(
    (sum, sale) => sum + sale.paid,
    0
  )
)

const totalDue = computed(() =>
  filteredSales.value.reduce(
    (sum, sale) => sum + sale.due,
    0
  )
)

/* =========================
   PAGINATION
========================= */

const totalPages = computed(() =>
  Math.max(
    1,
    Math.ceil(filteredSales.value.length / itemsPerPage.value)
  )
)

const paginatedSales = computed(() => {
  const start =
    (currentPage.value - 1) * itemsPerPage.value

  return filteredSales.value.slice(
    start,
    start + itemsPerPage.value
  )
})

const startItem = computed(() =>
  filteredSales.value.length
    ? (currentPage.value - 1) * itemsPerPage.value + 1
    : 0
)

const endItem = computed(() =>
  Math.min(
    currentPage.value * itemsPerPage.value,
    filteredSales.value.length
  )
)

const visiblePages = computed(() => {
  const pages = []

  const start = Math.max(1, currentPage.value - 2)
  const end = Math.min(totalPages.value, currentPage.value + 2)

  for (let page = start; page <= end; page++) {
    pages.push(page)
  }

  return pages
})

watch(
  [searchQuery, paymentFilter, dateFilter, itemsPerPage],
  () => {
    currentPage.value = 1
  }
)

watch(totalPages, (pages) => {
  if (currentPage.value > pages) {
    currentPage.value = pages
  }
})

/* =========================
   FORMATTERS
========================= */

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-BD', {
    style: 'currency',
    currency: 'BDT',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(Number(amount || 0))
}

function formatDate(date) {
  if (!date) return 'N/A'

  return new Date(date).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })
}

function formatTime(date) {
  if (!date) return ''

  return new Date(date).toLocaleTimeString('en-BD', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  })
}

function getInitials(name) {
  return String(name || 'Walk-in')
    .split(' ')
    .map((part) => part.charAt(0))
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

function statusClass(status) {
  return {
    Paid: 'status-paid',
    Partial: 'status-partial',
    Due: 'status-due'
  }[status] || 'status-due'
}

/* =========================
   ACTIONS
========================= */

function resetFilters() {
  searchQuery.value = ''
  paymentFilter.value = 'all'
  dateFilter.value = 'all'
  currentPage.value = 1
}

function viewSale(sale) {
  selectedSale.value = sale
}

function goToNewSale() {
  router.push('/new-sale')
}

function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character])
}

/* =========================
   PRINT INVOICE
========================= */

function printSale(sale) {
  const printWindow = window.open('', '_blank', 'width=850,height=700')

  if (!printWindow) {
    alert('Please allow pop-ups to print the invoice.')
    return
  }

  const itemRows = sale.items.map((item) => `
    <tr>
      <td>${escapeHTML(item.name)}</td>
      <td>${item.qty}</td>
      <td>${formatCurrency(item.price)}</td>
      <td>${formatCurrency(item.total)}</td>
    </tr>
  `).join('')

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>Invoice ${escapeHTML(sale.invoice)}</title>
        <meta charset="UTF-8">
        <style>
          body { font-family: Arial, sans-serif; padding: 30px; color: #222; }
          .header { display: flex; justify-content: space-between; margin-bottom: 25px; }
          .muted { color: #666; font-size: 13px; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th, td { padding: 12px 8px; border-bottom: 1px solid #ddd; text-align: left; }
          th { background: #f4f6fa; }
          .totals { width: 300px; margin: 20px 0 0 auto; }
          .totals div { display: flex; justify-content: space-between; padding: 7px 0; }
          .grand-total { font-size: 18px; font-weight: bold; border-top: 2px solid #222; }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <h1>My Shop</h1>
            <p class="muted">Sales Invoice</p>
          </div>
          <div>
            <h2>${escapeHTML(sale.invoice)}</h2>
            <p>${formatDate(sale.date)} ${formatTime(sale.date)}</p>
          </div>
        </div>

        <p><strong>Customer:</strong> ${escapeHTML(sale.customer)}</p>
        <p><strong>Phone:</strong> ${escapeHTML(sale.phone)}</p>

        <table>
          <thead>
            <tr>
              <th>Product</th>
              <th>Qty</th>
              <th>Price</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>${itemRows}</tbody>
        </table>

        <div class="totals">
          <div><span>Subtotal</span><strong>${formatCurrency(sale.subtotal)}</strong></div>
          <div><span>Discount</span><strong>${formatCurrency(sale.discount)}</strong></div>
          <div class="grand-total"><span>Total</span><strong>${formatCurrency(sale.total)}</strong></div>
          <div><span>Paid</span><strong>${formatCurrency(sale.paid)}</strong></div>
          <div><span>Due</span><strong>${formatCurrency(sale.due)}</strong></div>
        </div>

        <p style="margin-top:35px;text-align:center;">
          Thank you for shopping with us!
        </p>

        <script>
          window.onload = function() { window.print(); };
        <\/script>
      </body>
    </html>
  `)

  printWindow.document.close()
}

/* =========================
   EXPORT CSV
========================= */

function exportCSV() {
  const headers = [
    'Invoice',
    'Date',
    'Customer',
    'Phone',
    'Total Amount',
    'Paid Amount',
    'Due Amount',
    'Payment Status'
  ]

  const rows = filteredSales.value.map((sale) => [
    sale.invoice,
    formatDate(sale.date),
    sale.customer,
    sale.phone,
    sale.total,
    sale.paid,
    sale.due,
    sale.status
  ])

  const csvContent = [headers, ...rows]
    .map((row) =>
      row.map((value) =>
        `"${String(value ?? '').replace(/"/g, '""')}"`
      ).join(',')
    )
    .join('\r\n')

  const blob = new Blob(['\uFEFF' + csvContent], {
    type: 'text/csv;charset=utf-8;'
  })

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = 'all-sales.csv'

  document.body.appendChild(link)
  link.click()
  link.remove()

  URL.revokeObjectURL(url)
}

/* =================================================
   PRODUCT EXCHANGE FUNCTIONS
================================================= */

/* OPEN / CLOSE */

function openExchangeModal() {
  resetExchangeForm()
  showExchangeModal.value = true
}

function closeExchangeModal() {
  if (exchangeSaving.value) return

  showExchangeModal.value = false
  resetExchangeForm()
}

function resetExchangeForm() {
  exchangeSearch.value = ''
  exchangeSearchError.value = ''

  exchangeSale.value = null
  exchangeItems.value = []

  exchangeSaving.value = false
  exchangeError.value = ''

  exchangeSettlementMethod.value = 'cash_refund'
  exchangePaymentMethod.value = 'cash'
  exchangeNotes.value = ''
}

/* SEARCH ORIGINAL INVOICE */

async function searchSaleForExchange() {
  const search = exchangeSearch.value.trim()

  if (!search) {
    exchangeSearchError.value = 'Please enter an invoice number.'
    return
  }

  exchangeSearching.value = true
  exchangeSearchError.value = ''
  exchangeError.value = ''

  exchangeSale.value = null
  exchangeItems.value = []

  try {
    const response = await api.get('/sales-exchanges/search-sale', {
      params: { search }
    })

    const result = response.data?.data ?? response.data

    const foundSales = Array.isArray(result?.sales)
      ? result.sales
      : Array.isArray(result?.data)
        ? result.data
        : []

    if (!foundSales.length) {
      exchangeSearchError.value =
        result?.message || 'No completed invoice found.'
      return
    }

    // Exact invoice match only.
    // Never automatically select the first search result.
    const sale = foundSales.find(
      item =>
        String(item.invoice_no || '').trim().toLowerCase() ===
        search.toLowerCase()
    )

    if (!sale) {
      exchangeSearchError.value =
        'Exact invoice number not found. Please enter the complete invoice number.'
      return
    }

    if (String(sale.status || '').toLowerCase() !== 'completed') {
      exchangeSearchError.value =
        'Only completed sales can be exchanged.'
      return
    }

    exchangeSale.value = sale

    exchangeItems.value = (sale.items || []).map(item => ({
      sale_item_id: item.id,

      selected: false,

      old_quantity: 1,
      old_product_condition: 'good',

      product_search: '',
      product_loading: false,
      product_results: [],

      new_product: null,
      new_product_id: null,
      new_variant_id: null,

      new_quantity: 1,

      product_error: ''
    }))

  } catch (error) {
    console.error('Exchange invoice search error:', error)

    exchangeSearchError.value =
      error.response?.data?.message ||
      error.message ||
      'Unable to search this invoice.'
  } finally {
    exchangeSearching.value = false
  }
}

/* SELECT OLD SALE ITEMS */

function getExchangeItem(saleItemId) {
  return exchangeItems.value.find(
    item => Number(item.sale_item_id) === Number(saleItemId)
  )
}

function isExchangeItemSelected(saleItemId) {
  return Boolean(getExchangeItem(saleItemId)?.selected)
}

function toggleExchangeItem(saleItem) {
  const form = getExchangeItem(saleItem.id)

  if (!form) return

  const available = Number(
    saleItem.exchangeable_quantity ?? saleItem.quantity ?? 0
  )

  if (available <= 0) return

  form.selected = !form.selected
  form.product_error = ''

  if (form.selected) {
    form.old_quantity = 1
    form.new_quantity = 1
  } else {
    form.new_product = null
    form.new_product_id = null
    form.new_variant_id = null
    form.product_search = ''
    form.product_results = []
  }
}

function updateExchangeItem(saleItemId, field, value) {
  const form = getExchangeItem(saleItemId)

  if (!form) return

  if (field === 'old_quantity' || field === 'new_quantity') {
    const number = Number(value)
    form[field] = number > 0 ? number : 1
  } else {
    form[field] = value
  }

  form.product_error = ''
}

/* SEARCH REPLACEMENT PRODUCTS */

async function searchReplacementProducts(saleItemId, search) {
  const form = getExchangeItem(saleItemId)

  if (!form) return

  form.product_search = search
  form.product_error = ''

  if (!search.trim()) {
    form.product_results = []
    return
  }

  form.product_loading = true

  try {
    const response = await api.get('/products', {
      params: {
        search: search.trim(),
        is_active: 1,
        per_page: 100
      }
    })

    const result = response.data?.data ?? response.data

    const products = Array.isArray(result?.data)
      ? result.data
      : Array.isArray(result?.products)
        ? result.products
        : Array.isArray(result)
          ? result
          : []

    form.product_results = products.filter(
      product => Number(product.is_active) === 1
    )

  } catch (error) {
    console.error('Replacement product search error:', error)

    form.product_results = []

    form.product_error =
      error.response?.data?.message ||
      'Unable to load replacement products.'
  } finally {
    form.product_loading = false
  }
}

/* SELECT REPLACEMENT PRODUCT */

function selectReplacementProduct(saleItemId, product) {
  const form = getExchangeItem(saleItemId)

  if (!form) return

  form.new_product = product
  form.new_product_id = product.id
  form.new_variant_id = null

  form.product_search = product.name
  form.product_results = []
  form.product_error = ''

  if (
    product.variants?.length &&
    !getActiveVariants(product).length
  ) {
    form.product_error =
      'This product has variants, but no active variant is available.'
  }
}

function clearReplacementProduct(saleItemId) {
  const form = getExchangeItem(saleItemId)

  if (!form) return

  form.new_product = null
  form.new_product_id = null
  form.new_variant_id = null

  form.product_search = ''
  form.product_results = []
  form.product_error = ''
}

function getActiveVariants(product) {
  return (product?.variants || []).filter(
    variant => Number(variant.is_active) === 1
  )
}

function selectReplacementVariant(saleItemId, variantId) {
  const form = getExchangeItem(saleItemId)

  if (!form) return

  form.new_variant_id = variantId ? Number(variantId) : null
  form.product_error = ''
}

/* PRICE AND STOCK */

function getReplacementPrice(form) {
  if (!form?.new_product) return 0

  if (form.new_variant_id) {
    const variant = form.new_product.variants?.find(
      item => Number(item.id) === Number(form.new_variant_id)
    )

    return Number(
      variant?.sale_price ?? form.new_product.sale_price ?? 0
    )
  }

  return Number(form.new_product.sale_price || 0)
}

function getReplacementStock(form) {
  if (!form?.new_product) return 0

  if (form.new_variant_id) {
    const variant = form.new_product.variants?.find(
      item => Number(item.id) === Number(form.new_variant_id)
    )

    return Number(variant?.stock || 0)
  }

  return Number(form.new_product.stock || 0)
}

/* OLD PRODUCT PRICE ESTIMATION */

function getOldItemEstimatedUnitPrice(saleItem) {
  const quantity = Number(saleItem.quantity || 0)

  if (quantity <= 0) return 0

  const unitPrice = Number(saleItem.unit_price || 0)

  // Original product line gross value
  const lineGross = unitPrice * quantity

  // Item-level discount
  const itemDiscount = Number(saleItem.discount || 0)

  // Original invoice discount
  const saleSubtotal = Number(exchangeSale.value?.subtotal || 0)
  const saleDiscount = Number(exchangeSale.value?.discount || 0)

  // Allocate invoice discount proportionally
  const allocatedSaleDiscount = saleSubtotal > 0
    ? (lineGross / saleSubtotal) * saleDiscount
    : 0

  // Final old product value after discounts
  const lineNet = Math.max(
    0,
    lineGross - itemDiscount - allocatedSaleDiscount
  )

  return lineNet / quantity
}

/* SELECTED ITEMS */

const selectedExchangeItems = computed(() =>
  exchangeItems.value.filter(item => item.selected)
)

/* ESTIMATED OLD VALUE */

const estimatedOldTotal = computed(() => {
  if (!exchangeSale.value) return 0

  return selectedExchangeItems.value.reduce((sum, form) => {
    const saleItem = exchangeSale.value.items?.find(
      item => Number(item.id) === Number(form.sale_item_id)
    )

    if (!saleItem) return sum

    return sum +
      getOldItemEstimatedUnitPrice(saleItem) *
      Number(form.old_quantity || 0)
  }, 0)
})

/* ESTIMATED NEW VALUE */

const estimatedNewTotal = computed(() =>
  selectedExchangeItems.value.reduce((sum, form) => {
    return sum +
      getReplacementPrice(form) *
      Number(form.new_quantity || 0)
  }, 0)
)

/* PRICE DIFFERENCE */

const estimatedDifference = computed(() =>
  Number(
    (estimatedNewTotal.value - estimatedOldTotal.value).toFixed(2)
  )
)

/* FORM VALIDATION */

const canSubmitExchange = computed(() => {
  if (!exchangeSale.value) return false

  if (!selectedExchangeItems.value.length) return false

  for (const form of selectedExchangeItems.value) {
    const saleItem = exchangeSale.value.items?.find(
      item => Number(item.id) === Number(form.sale_item_id)
    )

    if (!saleItem || !form.new_product) return false

    const oldQuantity = Number(form.old_quantity)
    const newQuantity = Number(form.new_quantity)

    const available = Number(
      saleItem.exchangeable_quantity ?? saleItem.quantity ?? 0
    )

    if (
      !Number.isInteger(oldQuantity) ||
      oldQuantity < 1 ||
      oldQuantity > available
    ) {
      return false
    }

    if (!Number.isInteger(newQuantity) || newQuantity < 1) {
      return false
    }

    const variants = getActiveVariants(form.new_product)

    if (
      form.new_product.variants?.length &&
      !form.new_variant_id
    ) {
      return false
    }

    if (
      form.new_variant_id &&
      !variants.some(
        variant => Number(variant.id) === Number(form.new_variant_id)
      )
    ) {
      return false
    }

    if (getReplacementStock(form) < newQuantity) {
      return false
    }
  }

  if (estimatedDifference.value < -0.009) {
    return ['cash_refund', 'customer_credit'].includes(
      exchangeSettlementMethod.value
    )
  }

  return true
})

/* LOCAL DATE */

function getLocalDate() {
  const date = new Date()

  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

/* SUBMIT EXCHANGE */

async function submitExchange() {
  if (!canSubmitExchange.value || exchangeSaving.value) return

  exchangeSaving.value = true
  exchangeError.value = ''

  try {
    let settlementMethod = 'no_difference'

    if (estimatedDifference.value > 0.009) {
      settlementMethod = 'customer_paid'
    } else if (estimatedDifference.value < -0.009) {
      settlementMethod = exchangeSettlementMethod.value
    }

    const payload = {
      sale_id: exchangeSale.value.id,

      exchange_date: getLocalDate(),

      settlement_method: settlementMethod,

      payment_method:
        settlementMethod === 'customer_paid'
          ? exchangePaymentMethod.value
          : null,

      notes: exchangeNotes.value || null,

      items: selectedExchangeItems.value.map(form => ({
        sale_item_id: form.sale_item_id,

        new_product_id: form.new_product_id,

        new_variant_id: form.new_variant_id || null,

        old_quantity: Number(form.old_quantity),

        new_quantity: Number(form.new_quantity),

        old_product_condition: form.old_product_condition,

        notes: null
      }))
    }

    const response = await api.post('/sales-exchanges', payload)

    const result = response.data?.data ?? response.data

    if (result?.success === false) {
      throw new Error(
        result.message || 'Exchange could not be completed.'
      )
    }

    alert(
      `Exchange completed successfully!${
        result?.exchange?.exchange_no
          ? `\nExchange No: ${result.exchange.exchange_no}`
          : ''
      }`
    )

    closeExchangeModal()

    // Original sales list refresh.
    // Original invoice totals are not changed by this frontend.
    await fetchSales()

  } catch (error) {
    console.error('Exchange submission error:', error)

    const validationErrors = error.response?.data?.errors

    exchangeError.value =
      error.response?.data?.message ||
      (validationErrors
        ? Object.values(validationErrors).flat().join(' ')
        : error.message || 'Unable to complete exchange.')

  } finally {
    exchangeSaving.value = false
  }
}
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

.all-sales-page {
  width: 100%;
  min-height: 100%;
  padding: 26px;
  color: #202938;
  background: #f5f7fb;
  font-family: inherit;
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  margin-bottom: 26px;
}

.breadcrumb {
  display: flex;
  align-items: center;
  gap: 9px;
  margin-bottom: 8px;
  color: #7b8495;
  font-size: 12px;
}

.breadcrumb i {
  font-size: 10px;
}

.page-header h2 {
  margin: 0 0 6px;
  color: #172338;
  font-size: 25px;
  font-weight: 750;
  letter-spacing: -0.5px;
}

.page-header p {
  margin: 0;
  color: #7c8798;
  font-size: 13px;
}

.btn-primary-custom,
.btn-outline-custom,
.btn-reset {
  min-height: 40px;
  padding: 10px 15px;
  border-radius: 8px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: 0.2s ease;
  white-space: nowrap;
}

.btn-primary-custom {
  color: #fff;
  background: #2563eb;
  border: 1px solid #2563eb;
  box-shadow: 0 3px 8px rgba(37, 99, 235, 0.13);
}

.btn-primary-custom:hover {
  background: #1d4ed8;
}

.btn-primary-custom:disabled,
.btn-outline-custom:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.btn-outline-custom {
  color: #344054;
  background: #fff;
  border: 1px solid #dfe4ec;
}

.btn-outline-custom:hover {
  background: #f8fafc;
  border-color: #b8c3d4;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 17px;
  margin-bottom: 24px;
}

.summary-card {
  display: flex;
  align-items: center;
  gap: 15px;
  min-width: 0;
  padding: 20px;
  background: #fff;
  border: 1px solid #e9edf4;
  border-radius: 12px;
  box-shadow: 0 3px 12px rgba(31, 45, 61, 0.025);
}

.summary-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 49px;
  height: 49px;
  flex: 0 0 49px;
  border-radius: 11px;
  font-size: 21px;
}

.summary-icon.blue {
  color: #2563eb;
  background: #eaf1ff;
}

.summary-icon.purple {
  color: #7c3aed;
  background: #f1eaff;
}

.summary-icon.green {
  color: #15966a;
  background: #e3f8ef;
}

.summary-icon.orange {
  color: #d97706;
  background: #fff2dc;
}

.summary-info {
  min-width: 0;
}

.summary-info span {
  display: block;
  margin-bottom: 7px;
  color: #7b8495;
  font-size: 12px;
}

.summary-info h3 {
  margin: 0 0 5px;
  color: #1b2638;
  font-size: 21px;
  font-weight: 750;
  letter-spacing: -0.4px;
  overflow-wrap: anywhere;
}

.summary-info small {
  color: #9aa3b2;
  font-size: 11px;
}

.content-card {
  overflow: hidden;
  background: #fff;
  border: 1px solid #e8edf4;
  border-radius: 12px;
  box-shadow: 0 3px 12px rgba(31, 45, 61, 0.025);
}

.content-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
  padding: 21px 22px;
  border-bottom: 1px solid #edf0f5;
}

.content-card-header h5 {
  margin: 0 0 5px;
  color: #202b3d;
  font-size: 15px;
  font-weight: 700;
}

.content-card-header p {
  margin: 0;
  color: #8a94a5;
  font-size: 12px;
}

.filter-area {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 11px;
  padding: 18px 22px;
  border-bottom: 1px solid #edf0f5;
}

.search-box {
  position: relative;
  flex: 1 1 260px;
  max-width: 380px;
}

.search-box > i {
  position: absolute;
  top: 50%;
  left: 13px;
  color: #929daf;
  font-size: 14px;
  transform: translateY(-50%);
}

.search-box input {
  width: 100%;
  height: 40px;
  padding: 0 35px;
  color: #273449;
  background: #fff;
  border: 1px solid #e0e5ed;
  border-radius: 8px;
  outline: none;
  font-size: 12px;
}

.search-box input:focus,
.filter-select:focus,
.page-size-select:focus {
  border-color: #8ab0ff;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.08);
}

.search-box input::placeholder {
  color: #a0a8b6;
}

.clear-search {
  position: absolute;
  top: 50%;
  right: 9px;
  color: #7b8495;
  background: transparent;
  border: 0;
  transform: translateY(-50%);
  cursor: pointer;
}

.filter-select,
.page-size-select {
  height: 40px;
  padding: 0 30px 0 11px;
  color: #465267;
  background-color: #fff;
  border: 1px solid #e0e5ed;
  border-radius: 8px;
  outline: none;
  font-size: 12px;
  cursor: pointer;
}

.btn-reset {
  min-height: 40px;
  color: #667085;
  background: #fff;
  border: 1px solid #e0e5ed;
}

.btn-reset:hover {
  color: #2563eb;
  background: #f7faff;
  border-color: #a9c4ff;
}

.table-responsive {
  width: 100%;
  overflow-x: auto;
}

.sales-table {
  width: 100%;
  border-collapse: collapse;
  white-space: nowrap;
}

.sales-table thead th {
  padding: 14px 16px;
  color: #788397;
  background: #f8fafd;
  border-bottom: 1px solid #e9edf4;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.35px;
}

.sales-table thead th:first-child,
.sales-table tbody td:first-child {
  padding-left: 22px;
}

.sales-table tbody td {
  padding: 15px 16px;
  color: #475467;
  border-bottom: 1px solid #eff2f6;
  font-size: 12px;
  vertical-align: middle;
}

.sales-table tbody tr:last-child td {
  border-bottom: 0;
}

.sales-table tbody tr:hover {
  background: #fbfcff;
}

.invoice-number {
  color: #2563eb;
  font-weight: 700;
}

.date-cell {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.date-cell small,
.customer-cell small {
  display: block;
  margin-top: 4px;
  color: #98a1b0;
  font-size: 11px;
}

.customer-cell {
  display: flex;
  align-items: center;
  gap: 10px;
}

.customer-avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  flex: 0 0 34px;
  color: #315cba;
  background: #edf2ff;
  border-radius: 50%;
  font-size: 11px;
  font-weight: 700;
}

.customer-cell strong {
  display: block;
  color: #344054;
  font-weight: 600;
}

.amount-cell {
  color: #263449 !important;
  font-weight: 700;
}

.paid-amount {
  color: #149467 !important;
  font-weight: 600;
}

.due-amount {
  color: #dc6b37 !important;
  font-weight: 600;
}

.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 600;
}

.status-dot {
  width: 6px;
  height: 6px;
  background: currentColor;
  border-radius: 50%;
}

.status-paid {
  color: #13885d;
  background: #e8f8f0;
}

.status-partial {
  color: #b77912;
  background: #fff5dc;
}

.status-due {
  color: #d14d4d;
  background: #fff0f0;
}

.action-buttons {
  display: flex;
  justify-content: center;
  gap: 7px;
}

.action-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 31px;
  height: 31px;
  border: 1px solid transparent;
  border-radius: 7px;
  cursor: pointer;
  transition: 0.2s ease;
}

.view-btn {
  color: #2563eb;
  background: #edf3ff;
}

.view-btn:hover {
  background: #dce8ff;
}

.print-btn {
  color: #667085;
  background: #f1f3f7;
}

.print-btn:hover {
  background: #e3e7ee;
}

.empty-state {
  padding: 55px 20px;
  text-align: center;
}

.empty-state > i {
  color: #b4c0d1;
  font-size: 36px;
}

.empty-state h6 {
  margin: 12px 0 6px;
  color: #344054;
  font-size: 15px;
}

.empty-state p {
  margin-bottom: 15px;
  color: #98a1b0;
  font-size: 12px;
}

.pagination-area {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
  padding: 17px 22px;
  border-top: 1px solid #edf0f5;
}

.pagination-info {
  color: #8a94a5;
  font-size: 12px;
}

.pagination-info strong {
  color: #475467;
}

.pagination-controls {
  display: flex;
  align-items: center;
  gap: 6px;
}

.page-size-select {
  height: 34px;
  margin-right: 5px;
}

.page-btn {
  width: 32px;
  height: 32px;
  color: #667085;
  background: #fff;
  border: 1px solid #e0e5ed;
  border-radius: 7px;
  font-size: 12px;
  cursor: pointer;
}

.page-btn:hover:not(:disabled) {
  color: #2563eb;
  border-color: #a9c4ff;
}

.page-btn.active {
  color: #fff;
  background: #2563eb;
  border-color: #2563eb;
}

.page-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

/* =========================
   GENERAL MODAL
========================= */

.modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 2000;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow-y: auto;
  padding: 25px 15px;
  background: rgba(15, 23, 42, 0.56);
}

.sale-modal {
  width: 100%;
  max-width: 720px;
  max-height: 92vh;
  overflow-y: auto;
  background: #fff;
  border-radius: 14px;
  box-shadow: 0 20px 70px rgba(0, 0, 0, 0.2);
}

.modal-header-custom {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  padding: 21px 24px;
  border-bottom: 1px solid #edf0f5;
}

.modal-header-custom h5 {
  margin: 0 0 5px;
  color: #202b3d;
  font-size: 17px;
  font-weight: 700;
}

.modal-header-custom p {
  margin: 0;
  color: #8a94a5;
  font-size: 12px;
}

.modal-close {
  width: 33px;
  height: 33px;
  color: #667085;
  background: #f2f4f7;
  border: 0;
  border-radius: 8px;
  cursor: pointer;
}

.modal-body-custom {
  padding: 24px;
}

.invoice-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
  padding-bottom: 22px;
  border-bottom: 1px dashed #dfe4ec;
}

.invoice-brand {
  display: flex;
  align-items: center;
  gap: 12px;
}

.invoice-brand-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  color: #2563eb;
  background: #eaf1ff;
  border-radius: 10px;
  font-size: 22px;
}

.invoice-brand h4 {
  margin: 0 0 4px;
  color: #1d2939;
  font-size: 17px;
  font-weight: 750;
}

.invoice-brand span {
  color: #8a94a5;
  font-size: 12px;
}

.invoice-info-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
  padding: 22px 0;
}

.invoice-info-grid label {
  display: block;
  margin-bottom: 6px;
  color: #98a1b0;
  font-size: 11px;
}

.invoice-info-grid strong {
  color: #344054;
  font-size: 12px;
  font-weight: 600;
  overflow-wrap: anywhere;
}

.invoice-items-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 5px 0 12px;
}

.invoice-items-heading h6 {
  margin: 0;
  color: #344054;
  font-size: 13px;
  font-weight: 700;
}

.invoice-items-heading span {
  color: #8a94a5;
  font-size: 11px;
}

.invoice-items-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
}

.invoice-items-table th {
  padding: 11px 10px;
  color: #788397;
  background: #f8fafd;
  text-align: left;
  font-size: 10px;
  text-transform: uppercase;
}

.invoice-items-table td {
  padding: 12px 10px;
  color: #475467;
  border-bottom: 1px solid #edf0f5;
}

.invoice-totals {
  width: 100%;
  max-width: 300px;
  margin: 20px 0 0 auto;
}

.invoice-totals > div {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
  padding: 8px 0;
  color: #7b8495;
  font-size: 12px;
}

.invoice-totals strong {
  color: #344054;
  font-weight: 600;
  text-align: right;
}

.invoice-totals .invoice-total {
  margin: 5px 0;
  padding: 13px 0;
  color: #263449;
  border-top: 1px solid #dfe4ec;
  border-bottom: 1px solid #dfe4ec;
  font-size: 14px;
  font-weight: 700;
}

.invoice-totals .invoice-total strong {
  color: #2563eb;
  font-size: 16px;
}

.invoice-note {
  margin-top: 20px;
  padding: 12px;
  color: #667085;
  background: #f8fafd;
  border-radius: 8px;
  font-size: 12px;
}

.modal-footer-custom {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 17px 24px;
  border-top: 1px solid #edf0f5;
}

/* =========================
   EXCHANGE BUTTON
========================= */

.header-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.btn-exchange {
  min-height: 40px;
  padding: 10px 15px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: #6d3cc8;
  background: #f4edff;
  border: 1px solid #e4d5ff;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  transition: 0.2s ease;
}

.btn-exchange:hover {
  color: #fff;
  background: #7544ce;
  border-color: #7544ce;
}

/* =========================
   EXCHANGE MODAL
========================= */

.exchange-overlay {
  align-items: flex-start;
}

.exchange-modal {
  width: 100%;
  max-width: 950px;
  max-height: 94vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  background: #fff;
  border-radius: 14px;
  box-shadow: 0 20px 70px rgba(0, 0, 0, 0.2);
}

.exchange-body {
  flex: 1;
  overflow-y: auto;
  padding: 22px 24px;
}

.exchange-section {
  margin-bottom: 24px;
}

.exchange-section:last-child {
  margin-bottom: 0;
}

.exchange-section-title {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0 0 15px;
  color: #263449;
  font-size: 14px;
  font-weight: 700;
}

.step-number {
  width: 25px;
  height: 25px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  background: #2563eb;
  border-radius: 50%;
  font-size: 12px;
}

.exchange-search-row {
  display: flex;
  gap: 10px;
}

.exchange-search-input {
  position: relative;
  flex: 1;
}

.exchange-search-input i {
  position: absolute;
  top: 50%;
  left: 13px;
  color: #98a1b0;
  transform: translateY(-50%);
}

.exchange-search-input input {
  width: 100%;
  height: 42px;
  padding: 0 12px 0 38px;
  border: 1px solid #dfe4ec;
  border-radius: 8px;
  outline: none;
  font-size: 13px;
}

.exchange-search-input input:focus,
.exchange-field input:focus,
.exchange-field select:focus,
.exchange-field textarea:focus {
  border-color: #8ab0ff;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.08);
}

.exchange-invoice-info {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
  margin-top: 17px;
  padding: 16px;
  background: #f7f9fd;
  border: 1px solid #e9edf4;
  border-radius: 9px;
}

.exchange-invoice-info small,
.exchange-old-item-details small {
  display: block;
  margin-bottom: 6px;
  color: #8a94a5;
  font-size: 11px;
}

.exchange-invoice-info strong,
.exchange-old-item-details strong {
  color: #344054;
  font-size: 12px;
  overflow-wrap: anywhere;
}

.exchange-help {
  margin: -5px 0 13px;
  color: #8a94a5;
  font-size: 12px;
  line-height: 1.6;
}

.exchange-old-items {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.exchange-old-item {
  padding: 15px;
  border: 1px solid #e5eaf2;
  border-radius: 10px;
}

.exchange-old-item-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.exchange-checkbox {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  min-width: 0;
  cursor: pointer;
}

.exchange-checkbox input {
  width: 16px;
  height: 16px;
  margin-top: 3px;
  accent-color: #2563eb;
}

.exchange-checkbox strong {
  display: block;
  color: #344054;
  font-size: 13px;
}

.exchange-checkbox small {
  display: block;
  margin-top: 5px;
  color: #98a1b0;
  font-size: 11px;
}

.exchange-available-badge {
  padding: 5px 9px;
  color: #16845d;
  background: #e8f8f0;
  border-radius: 20px;
  font-size: 10px;
  font-weight: 700;
  white-space: nowrap;
}

.exchange-available-badge.unavailable {
  color: #c04444;
  background: #fff0f0;
}

.exchange-old-item-details {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  margin: 14px 0 0 26px;
  padding-top: 12px;
  border-top: 1px solid #eff2f6;
}

.exchange-item-form {
  margin-top: 16px;
  padding: 15px;
  background: #f8faff;
  border: 1px solid #e7edfa;
  border-radius: 9px;
}

.exchange-form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 13px;
}

.exchange-field {
  display: flex;
  flex-direction: column;
  gap: 7px;
  min-width: 0;
  margin-bottom: 13px;
}

.exchange-field:last-child {
  margin-bottom: 0;
}

.exchange-field label {
  color: #667085;
  font-size: 11px;
  font-weight: 600;
}

.exchange-field input,
.exchange-field select,
.exchange-field textarea {
  width: 100%;
  min-height: 39px;
  padding: 9px 11px;
  color: #344054;
  background: #fff;
  border: 1px solid #dfe4ec;
  border-radius: 7px;
  outline: none;
  font-family: inherit;
  font-size: 12px;
}

.exchange-field input[readonly] {
  color: #2563eb;
  background: #f3f6fc;
  font-weight: 700;
}

.exchange-replacement-heading {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 17px 0 12px;
  color: #2563eb;
  font-size: 12px;
  font-weight: 700;
}

.replacement-results {
  max-height: 190px;
  overflow-y: auto;
  background: #fff;
  border: 1px solid #e2e7ef;
  border-radius: 8px;
}

.replacement-result {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 11px 12px;
  color: #344054;
  background: #fff;
  border: 0;
  border-bottom: 1px solid #edf0f5;
  text-align: left;
  cursor: pointer;
}

.replacement-result:last-child {
  border-bottom: 0;
}

.replacement-result:hover {
  background: #f5f8ff;
}

.replacement-result span {
  min-width: 0;
}

.replacement-result strong {
  display: block;
  font-size: 12px;
}

.replacement-result small {
  display: block;
  margin-top: 5px;
  color: #98a1b0;
  font-size: 10px;
}

.selected-replacement {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin: 10px 0 14px;
  padding: 11px 12px;
  background: #eaf7f0;
  border: 1px solid #ccebd9;
  border-radius: 8px;
}

.selected-replacement-info strong {
  display: block;
  color: #18794e;
  font-size: 12px;
}

.selected-replacement-info small {
  display: block;
  margin-top: 4px;
  color: #6d9c82;
  font-size: 10px;
}

.remove-replacement {
  width: 28px;
  height: 28px;
  color: #c04444;
  background: #fff;
  border: 1px solid #f0d1d1;
  border-radius: 6px;
  cursor: pointer;
}

.exchange-summary {
  padding: 15px 17px;
  background: #f7f9fd;
  border: 1px solid #e8edf5;
  border-radius: 9px;
}

.exchange-summary > div {
  display: flex;
  justify-content: space-between;
  gap: 15px;
  padding: 9px 0;
  color: #667085;
  font-size: 12px;
}

.exchange-summary strong {
  color: #344054;
  font-size: 13px;
  text-align: right;
}

.exchange-summary .exchange-difference {
  margin-top: 7px;
  padding-top: 14px;
  border-top: 1px solid #dfe5ee;
  font-weight: 700;
}

.exchange-summary .difference-positive {
  color: #c07816;
}

.exchange-summary .difference-negative {
  color: #16845d;
}

.exchange-settlement {
  margin-top: 15px;
}

.exchange-no-difference {
  display: flex;
  align-items: center;
  gap: 9px;
  margin-top: 15px;
  padding: 12px;
  color: #16845d;
  background: #eaf8f0;
  border-radius: 8px;
  font-size: 12px;
}

.exchange-notes {
  margin-top: 15px;
}

.exchange-disclaimer {
  margin: 13px 0 0;
  color: #98a1b0;
  font-size: 10px;
  line-height: 1.6;
}

.exchange-error {
  margin: 10px 0 0;
  color: #c04444;
  font-size: 12px;
}

.exchange-main-error {
  padding: 12px;
  background: #fff0f0;
  border-radius: 7px;
}

.exchange-muted {
  color: #8a94a5;
  font-size: 11px;
}

.exchange-empty {
  padding: 25px;
  color: #98a1b0;
  background: #f8fafd;
  border-radius: 8px;
  text-align: center;
  font-size: 12px;
}

.exchange-spinner {
  width: 14px;
  height: 14px;
  display: inline-block;
  border: 2px solid rgba(255, 255, 255, 0.4);
  border-top-color: #fff;
  border-radius: 50%;
  animation: exchange-spin 0.7s linear infinite;
}

@keyframes exchange-spin {
  to {
    transform: rotate(360deg);
  }
}

.exchange-modal .modal-footer-custom {
  flex-shrink: 0;
  background: #fff;
}

/* TABLET */
@media (max-width: 1100px) {
  .summary-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .all-sales-page {
    padding: 20px;
  }
}

/* MOBILE */
@media (max-width: 768px) {
  .all-sales-page {
    padding: 15px;
  }

  .page-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .header-actions {
    width: 100%;
  }

  .header-actions button {
    flex: 1;
  }

  .summary-grid {
    gap: 10px;
  }

  .summary-card {
    gap: 10px;
    padding: 14px;
  }

  .summary-icon {
    width: 39px;
    height: 39px;
    flex-basis: 39px;
    font-size: 17px;
  }

  .summary-info h3 {
    font-size: 17px;
  }

  .summary-info span {
    font-size: 11px;
  }

  .summary-info small {
    font-size: 10px;
  }

  .content-card-header {
    padding: 16px;
  }

  .filter-area {
    padding: 15px;
  }

  .search-box {
    flex-basis: 100%;
    max-width: none;
  }

  .filter-select {
    flex: 1 1 140px;
    min-width: 0;
  }

  .pagination-area {
    align-items: flex-start;
    flex-direction: column;
    padding: 16px;
  }

  .pagination-controls {
    flex-wrap: wrap;
  }

  .invoice-info-grid {
    gap: 16px;
  }

  .exchange-modal {
    max-height: 96vh;
  }

  .exchange-body {
    padding: 17px;
  }

  .exchange-invoice-info {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .exchange-old-item-details {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 480px) {
  .header-actions {
    flex-direction: column;
  }

  .header-actions button {
    width: 100%;
  }

  .content-card-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .content-card-header .btn-outline-custom {
    width: 100%;
  }

  .invoice-info-grid {
    grid-template-columns: 1fr;
  }

  .modal-body-custom {
    padding: 17px;
  }

  .modal-header-custom,
  .modal-footer-custom {
    padding: 16px;
  }

  .modal-footer-custom button {
    flex: 1;
  }

  .exchange-search-row {
    flex-direction: column;
  }

  .exchange-search-row button {
    width: 100%;
  }

  .exchange-form-grid {
    grid-template-columns: 1fr;
  }

  .exchange-old-item-top {
    align-items: flex-start;
    flex-direction: column;
  }

  .exchange-invoice-info {
    gap: 12px;
    padding: 12px;
  }

  .exchange-summary > div {
    font-size: 11px;
  }

  .exchange-modal .modal-footer-custom {
    padding: 13px;
  }
}
</style>
