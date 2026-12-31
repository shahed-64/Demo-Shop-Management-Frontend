<template>
  <div class="sell-page">
    <!-- HEADER -->
    <header class="topbar no-print">
      <div class="brand">
        <div class="brand-icon"><i class="bi bi-shop"></i></div>
        <div>
          <h5>My Shop</h5>
          <small>Smart Shop Management</small>
        </div>
      </div>

      <a href="/dummyProduct/producDash">Back to Dashboard</a>

      <div class="top-actions">
        <button class="icon-button notification">
          <i class="bi bi-bell"></i>
          <span>3</span>
        </button>
        <div class="admin-avatar">
          <i class="bi bi-person-fill"></i>
        </div>
        <button class="admin-button">
          Admin <i class="bi bi-chevron-down"></i>
        </button>
      </div>
    </header>

    <main class="page-content no-print">
      <!-- PAGE TITLE -->
      <section class="page-heading">
        <div class="heading-left">
          <div class="heading-icon">
            <i class="bi bi-cart3"></i>
          </div>
          <div>
            <h1>Sell Product</h1>
            <p>Add products to cart and complete the sale</p>
          </div>
        </div>

        <div class="heading-right">
          <div class="date-box">
            <i class="bi bi-calendar3"></i>
            {{ currentDate }}
          </div>

          <button class="btn-primary new-sale" @click="resetSale">
            <i class="bi bi-arrow-repeat"></i>
            New Sale
          </button>
        </div>
      </section>

      <!-- MAIN WORKSPACE -->
      <section class="workspace">
        <!-- PRODUCT CATALOG -->
        <div class="catalog-panel">
          <div class="catalog-tools">
            <div class="search-box">
              <i class="bi bi-search"></i>

              <input
                v-model.trim="search"
                type="search"
                placeholder="Search product by name, SKU or barcode..."
              />

              <button
                type="button"
                class="scanner-trigger"
                title="Scan Barcode"
                @click="openBarcodeScanner"
              >
                <i class="bi bi-upc-scan"></i>
                <span>Scan</span>
              </button>
            </div>

            <select v-model="selectedCategory" class="category-select">
              <option value="">All Categories</option>
              <option
                v-for="category in categories"
                :key="category.id"
                :value="String(category.id)"
              >
                {{ category.name }}
              </option>
            </select>

            <select
              v-model="selectedSubcategory"
              class="category-select"
              :disabled="!selectedCategory"
            >
              <option value="">All Subcategories</option>
              <option
                v-for="subcategory in filteredSubcategories"
                :key="subcategory.id"
                :value="String(subcategory.id)"
              >
                {{ subcategory.name }}
              </option>
            </select>
          </div>

          <div v-if="loadingProducts" class="loading-state">
            <span class="spinner"></span>
            Loading products...
          </div>

          <div v-else class="product-grid">
            <article
              v-for="product in filteredProducts"
              :key="product.id"
              class="product-card"
            >
              <button class="product-menu" @click="showProductInfo(product)">
                <i class="bi bi-three-dots-vertical"></i>
              </button>

              <div class="product-image-wrap">
                <img
                  v-if="product.image"
                  :src="product.image"
                  :alt="product.name"
                  class="product-image"
                  @error="product.image = ''"
                />
                <div v-else class="image-placeholder">
                  <i class="bi bi-image"></i>
                </div>
              </div>

              <div class="product-info">
                <h3 :title="product.name">{{ product.name }}</h3>

                <div class="category-labels">
                  <span class="category-pill">{{ product.category }}</span>
                  <span v-if="product.subcategory" class="subcategory-pill">
                    {{ product.subcategory }}
                  </span>
                </div>

                <div class="product-price">
                  {{ money(product.price) }}
                </div>

                <span
                  class="stock-pill"
                  :class="{ 'low-stock': product.stock < 10 }"
                >
                  <i class="bi bi-box-seam"></i>
                  Stock: {{ product.stock }}
                </span>
              </div>

              <button
                class="add-button"
                :disabled="product.stock < 1 || isProductAtLimit(product)"
                @click="addToCart(product)"
              >
                <i class="bi bi-cart-plus"></i>
                {{
                  product.stock < 1
                    ? 'Out of Stock'
                    : isProductAtLimit(product)
                      ? 'Stock Limit Reached'
                      : hasVariants(product)
                        ? 'Choose Variant'
                        : 'Add to Cart'
                }}
              </button>
            </article>

            <div v-if="filteredProducts.length === 0" class="empty-products">
              <i class="bi bi-search"></i>
              <h3>No products found</h3>
              <p>Try another product name, code or category.</p>
            </div>
          </div>

          <p v-if="productError" class="error-message">
            {{ productError }}
          </p>
        </div>

        <!-- CURRENT CART -->
        <aside class="cart-panel">
          <div class="cart-title-row">
            <h2>
              <i class="bi bi-cart3"></i>
              Current Cart
              <span class="cart-count">{{ cart.length }}</span>
            </h2>

            <button
              class="clear-all"
              :disabled="cart.length === 0"
              @click="clearCart"
            >
              <i class="bi bi-trash3"></i>
              Clear All
            </button>
          </div>

          <div class="cart-table-wrap">
            <table class="cart-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Product</th>
                  <th>Qty</th>
                  <th>Price</th>
                  <th>Total</th>
                  <th></th>
                </tr>
              </thead>

              <tbody>
                <tr v-for="(item, index) in cart" :key="item.id">
                  <td>{{ index + 1 }}</td>

                  <td>
                    <div class="cart-product">
                      <img
                        v-if="item.image"
                        :src="item.image"
                        :alt="item.name"
                        @error="item.image = ''"
                      />
                      <div v-else class="cart-image-placeholder">
                        <i class="bi bi-image"></i>
                      </div>

                      <div>
                        <strong>{{ item.name }}</strong>
                        <small v-if="item.variantName">
                          {{ item.variantName }}
                        </small>
                        <small>{{ item.code }}</small>
                      </div>
                    </div>
                  </td>

                  <td>
                    <div class="qty-control">
                      <button @click="changeQty(item, -1)">
                        <i class="bi bi-dash"></i>
                      </button>

                      <span>{{ item.qty }}</span>

                      <button
                        :disabled="item.qty >= item.stock"
                        @click="changeQty(item, 1)"
                      >
                        <i class="bi bi-plus"></i>
                      </button>
                    </div>
                  </td>

                  <td>
                    <input
                      v-model.number="item.price"
                      type="number"
                      min="0"
                      step="0.01"
                      class="cart-price-input"
                      @change="item.price = Math.max(0, Number(item.price) || 0)"
                    />
                  </td>

                  <td class="line-total">
                    {{ money(item.price * item.qty) }}
                  </td>

                  <td>
                    <button
                      class="remove-item"
                      @click="removeFromCart(item.id)"
                    >
                      <i class="bi bi-x-lg"></i>
                    </button>
                  </td>
                </tr>

                <tr v-if="cart.length === 0">
                  <td colspan="6" class="empty-cart">
                    <i class="bi bi-cart-x"></i>
                    <strong>Your cart is empty</strong>
                    <span>Add products to start a sale.</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- TOTALS -->
          <div class="totals-box">
            <div class="total-row">
              <span>Subtotal</span>
              <strong>{{ money(subtotal) }}</strong>
            </div>

            <div class="discount-row">
              <label for="discount">Discount (৳)</label>

              <div class="discount-input">
                <input
                  id="discount"
                  v-model.number="discountInput"
                  type="number"
                  min="0"
                  :max="subtotal"
                  step="0.01"
                  placeholder="Enter discount amount"
                />

                <button type="button" @click="applyDiscount">Apply</button>
              </div>

              <strong>{{ discountPercentage }}%</strong>
            </div>

            <div class="total-row">
              <span>Discount Amount</span>
              <strong>{{ money(discount) }}</strong>
            </div>

            <div class="total-final">
              <span>Total</span>
              <strong>{{ money(total) }}</strong>
            </div>
          </div>

          <!-- CUSTOMER -->
          <section class="customer-section">
            <div class="customer-section-header">
              <div class="customer-heading">
                <i class="bi bi-person-circle"></i>
                <div>
                  <h3>Customer</h3>
                  <p>Select an existing customer or create a new one</p>
                </div>
              </div>
            </div>

            <!-- CUSTOMER MODE -->
            <div class="customer-mode-options">
              <button
                type="button"
                :class="{ active: customerMode === 'select' }"
                @click="setCustomerMode('select')"
              >
                <i class="bi bi-search"></i>
                Select Customer
              </button>

              <button
                type="button"
                :class="{ active: customerMode === 'create' }"
                @click="setCustomerMode('create')"
              >
                <i class="bi bi-person-plus"></i>
                Create Customer
              </button>
            </div>

            <Transition name="customer-slide" mode="out-in">
              <!-- SELECT CUSTOMER -->
              <div
                v-if="customerMode === 'select'"
                key="select"
                class="customer-select-area"
              >
                <label class="customer-field-label">Choose Customer</label>

                <div class="customer-search-wrapper">
                  <i class="bi bi-search search-icon"></i>

                  <input
                    type="text"
                    v-model="customerSearch"
                    placeholder="Search by customer name or phone..."
                    autocomplete="off"
                    @focus="showCustomerDropdown = true"
                    @input="showCustomerDropdown = true"
                    @keydown.esc="showCustomerDropdown = false"
                  />

                  <button
                    v-if="customerSearch"
                    type="button"
                    class="clear-search-btn"
                    @click="clearCustomerSearch"
                  >
                    <i class="bi bi-x-circle"></i>
                  </button>
                </div>

                <!-- SELECTED CUSTOMER -->
                <div
                  v-if="selectedCustomerInfo"
                  class="selected-customer-info"
                >
                  <div class="selected-customer-icon">
                    <i class="bi bi-person-check"></i>
                  </div>

                  <div class="selected-customer-details">
                    <strong>{{ selectedCustomerInfo.name }}</strong>
                    <small>
                      {{ selectedCustomerInfo.phone || 'No phone number' }}
                    </small>
                  </div>

                  <span class="selected-label">Selected</span>
                </div>

                <!-- CUSTOMER DROPDOWN -->
                <div
                  v-if="showCustomerDropdown"
                  class="customer-dropdown"
                >
                  <!-- WALK-IN CUSTOMER -->
                  <button
                    type="button"
                    class="customer-option walk-in-option"
                    :class="{ selected: selectedCustomer === '' }"
                    @click="selectCustomer('')"
                  >
                    <div class="customer-option-icon walk-in-icon">
                      <i class="bi bi-person-walking"></i>
                    </div>

                    <div class="customer-option-details">
                      <strong>Walk-in Customer</strong>
                      <small>General customer / No customer account</small>
                    </div>

                    <i
                      v-if="selectedCustomer === ''"
                      class="bi bi-check-circle-fill option-check"
                    ></i>
                  </button>

                  <div class="customer-dropdown-divider"></div>

                  <!-- EXISTING CUSTOMERS -->
                  <button
                    v-for="customer in filteredCustomers"
                    :key="customer.id"
                    type="button"
                    class="customer-option"
                    :class="{
                      selected: String(selectedCustomer) === String(customer.id)
                    }"
                    @click="selectCustomer(customer.id)"
                  >
                    <div class="customer-option-icon">
                      <i class="bi bi-person"></i>
                    </div>

                    <div class="customer-option-details">
                      <strong>{{ customer.name }}</strong>
                      <small>{{ customer.phone || 'No phone number' }}</small>
                    </div>

                    <i
                      v-if="String(selectedCustomer) === String(customer.id)"
                      class="bi bi-check-circle-fill option-check"
                    ></i>
                  </button>

                  <div
                    v-if="filteredCustomers.length === 0"
                    class="customer-no-result"
                  >
                    <i class="bi bi-person-x"></i>
                    <span>No customer found</span>
                  </div>
                </div>
              </div>

              <!-- CREATE CUSTOMER -->
              <form
                v-else
                key="create"
                class="customer-create-form"
                @submit.prevent="saveCustomer"
              >
                <div class="create-customer-heading">
                  <div class="create-customer-icon">
                    <i class="bi bi-person-plus"></i>
                  </div>

                  <div>
                    <h4>New Customer</h4>
                    <p>Add a customer to your customer list</p>
                  </div>
                </div>

                <div class="customer-form-grid">
                  <div class="customer-form-group">
                    <label>Customer Name <span>*</span></label>
                    <input
                      v-model.trim="newCustomer.name"
                      type="text"
                      placeholder="Enter customer name"
                      maxlength="255"
                      required
                    />
                  </div>

                  <div class="customer-form-group">
                    <label>Phone Number</label>
                    <input
                      v-model.trim="newCustomer.phone"
                      type="tel"
                      placeholder="Enter phone number"
                      maxlength="20"
                    />
                  </div>
                </div>

                <p v-if="customerFormError" class="customer-form-error">
                  <i class="bi bi-exclamation-circle"></i>
                  {{ customerFormError }}
                </p>

                <div class="customer-form-actions">
                  <button
                    type="button"
                    class="customer-cancel-btn"
                    @click="setCustomerMode('select')"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    class="customer-save-btn"
                    :disabled="!newCustomer.name.trim()"
                  >
                    <i class="bi bi-check-lg"></i>
                    Save Customer
                  </button>
                </div>
              </form>
            </Transition>
          </section>

          <!-- PAYMENT METHOD -->
          <section class="payment-section">
            <h3>
              <i class="bi bi-wallet2"></i>
              Payment Method
            </h3>

            <div class="payment-options">
              <button
                v-for="method in paymentMethods"
                :key="method.value"
                :class="{ selected: paymentMethod === method.value }"
                @click="paymentMethod = method.value"
              >
                <i :class="method.icon"></i>
                {{ method.label }}
              </button>
            </div>
          </section>

          <!-- PAID AND DUE -->
          <section class="paid-section">
            <label for="paidAmount">Paid Amount (৳)</label>
            <input
              id="paidAmount"
              v-model.number="paidAmountInput"
              type="number"
              min="0"
              :max="total"
              placeholder="Enter paid amount"
            />

            <div class="payment-summary">
              <div>
                <span>Paid</span>
                <strong>{{ money(validPaidAmount) }}</strong>
              </div>
              <div>
                <span>Due</span>
                <strong class="due-amount">{{ money(dueAmount) }}</strong>
              </div>
            </div>
          </section>

          <!-- COMPLETE SALE -->
          <button
            class="complete-sale"
            :disabled="cart.length === 0 || submitting"
            @click="completeSale"
          >
            <span v-if="submitting" class="spinner spinner-white"></span>
            <template v-else>
              <i class="bi bi-lock"></i>
              Complete Sale
            </template>
          </button>

          <p
            v-if="notice"
            class="notice-message"
            :class="{ 'notice-error': noticeType === 'error' }"
            role="status"
          >
            {{ notice }}
          </p>
        </aside>
      </section>
    </main>

    <!-- PRODUCT DETAILS MODAL -->
    <div
      v-if="infoProduct"
      class="modal-backdrop no-print"
      @click.self="infoProduct = null"
    >
      <div class="info-modal" role="dialog" aria-modal="true">
        <button class="modal-close" @click="infoProduct = null">
          <i class="bi bi-x-lg"></i>
        </button>

        <img
          v-if="infoProduct.image"
          :src="infoProduct.image"
          :alt="infoProduct.name"
        />

        <div v-else class="modal-image-placeholder">
          <i class="bi bi-image"></i>
        </div>

        <h3>{{ infoProduct.name }}</h3>

        <p>
          {{ infoProduct.category }}
          <span v-if="infoProduct.subcategory">
            · {{ infoProduct.subcategory }}
          </span>
          · Code: {{ infoProduct.code || 'N/A' }}
        </p>

        <strong>{{ money(infoProduct.price) }}</strong>

        <span class="stock-pill">
          <i class="bi bi-box-seam"></i>
          Stock: {{ infoProduct.stock }}
        </span>

        <div v-if="hasVariants(infoProduct)" class="modal-variants">
          <strong>Available Variants</strong>
          <div
            v-for="variant in infoProduct.variants"
            :key="variant.id"
            class="variant-info-row"
          >
            <span>{{ variantName(variant) || 'Default Variant' }}</span>
            <span>{{ money(variant.sale_price) }}</span>
            <span>Stock: {{ variant.stock }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- VARIANT SELECTION MODAL -->
    <div
      v-if="variantProduct"
      class="modal-backdrop no-print"
      @click.self="closeVariantModal"
    >
      <div class="variant-modal" role="dialog" aria-modal="true">
        <button class="modal-close" @click="closeVariantModal">
          <i class="bi bi-x-lg"></i>
        </button>

        <h3>Select Product Variant</h3>
        <p>{{ variantProduct.name }}</p>

        <label for="variantSelect">Size / Color / Variant</label>
        <select
          id="variantSelect"
          v-model="selectedVariantId"
          class="form-select"
        >
          <option value="">Select a variant</option>
          <option
            v-for="variant in availableVariants"
            :key="variant.id"
            :value="String(variant.id)"
            :disabled="Number(variant.stock) < 1"
          >
            {{ variantName(variant) || `Variant #${variant.id}` }}
            — {{ money(variant.sale_price) }}
            — Stock: {{ variant.stock }}
          </option>
        </select>

        <div v-if="selectedVariant" class="selected-variant-info">
          <div>
            <span>Price</span>
            <strong>{{ money(selectedVariant.sale_price) }}</strong>
          </div>
          <div>
            <span>Available Stock</span>
            <strong>{{ selectedVariant.stock }}</strong>
          </div>
        </div>

        <button
          class="complete-sale variant-add-button"
          :disabled="!selectedVariant || Number(selectedVariant.stock) < 1"
          @click="addSelectedVariant"
        >
          <i class="bi bi-cart-plus"></i>
          Add to Cart
        </button>
      </div>
    </div>

    <!-- BARCODE SCANNER MODAL -->
    <div
      v-if="scannerOpen"
      class="modal-backdrop no-print"
      @click.self="closeBarcodeScanner"
    >
      <div class="scanner-modal" role="dialog" aria-modal="true">
        <button class="modal-close" @click="closeBarcodeScanner">
          <i class="bi bi-x-lg"></i>
        </button>

        <h3>
          <i class="bi bi-upc-scan"></i>
          Scan Barcode
        </h3>

        <p>Place the product barcode in front of your camera.</p>

        <div id="barcode-reader"></div>

        <div
          v-if="scannerStatus"
          class="scanner-status"
          :class="{ 'scanner-status-error': scannerError }"
        >
          {{ scannerStatus }}
        </div>

        <button
          class="complete-sale scanner-close-button"
          @click="closeBarcodeScanner"
        >
          Close Scanner
        </button>
      </div>
    </div>

    <!-- INVOICE PREVIEW -->
    <div
      v-if="invoice"
      class="invoice-overlay no-print"
      @click.self="closeInvoice"
    >
      <div class="invoice-dialog">
        <div class="invoice-toolbar">
          <div>
            <h3>
              <i class="bi bi-receipt"></i>
              Sale Invoice
            </h3>
            <p>Sale completed successfully</p>
          </div>

          <button class="invoice-close" @click="closeInvoice">
            <i class="bi bi-x-lg"></i>
          </button>
        </div>

        <div class="invoice-format-control">
          <span>Print Format</span>
          <div>
            <button
              :class="{ active: invoiceFormat === 'a4' }"
              @click="invoiceFormat = 'a4'"
            >
              A4
            </button>
            <button
              :class="{ active: invoiceFormat === 'thermal' }"
              @click="invoiceFormat = 'thermal'"
            >
              80mm Receipt
            </button>
          </div>
        </div>

        <div
          id="printable-invoice"
          class="invoice-paper"
          :class="invoiceFormat"
        >
          <div class="invoice-shop-header">
            <h1>{{ shopInfo.name }}</h1>
            <p>{{ shopInfo.address }}</p>
            <p>Phone: {{ shopInfo.phone }}</p>
            <p v-if="shopInfo.email">{{ shopInfo.email }}</p>
          </div>

          <div class="invoice-title">
            <h2>SALES INVOICE</h2>
            <span>Customer Copy</span>
          </div>

          <div class="invoice-meta">
            <div>
              <span>Invoice No:</span>
              <strong>{{ invoice.invoice_no }}</strong>
            </div>
            <div>
              <span>Date:</span>
              <strong>{{ formatInvoiceDate(invoice.sale_date) }}</strong>
            </div>
            <div>
              <span>Customer:</span>
              <strong>{{ invoice.customer?.name || 'Walk-in Customer' }}</strong>
            </div>
            <div v-if="invoice.customer?.phone">
              <span>Phone:</span>
              <strong>{{ invoice.customer.phone }}</strong>
            </div>
          </div>

          <table class="invoice-items-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Product</th>
                <th>Qty</th>
                <th>Price</th>
                <th>Total</th>
              </tr>
            </thead>

            <tbody>
              <tr
                v-for="(item, index) in invoice.items || []"
                :key="item.id || index"
              >
                <td>{{ index + 1 }}</td>
                <td>
                  <strong>{{ item.product_name }}</strong>
                  <small v-if="item.variant_name">
                    {{ item.variant_name }}
                  </small>
                </td>
                <td>{{ Number(item.quantity) }}</td>
                <td>{{ money(item.unit_price) }}</td>
                <td>{{ money(item.total) }}</td>
              </tr>
            </tbody>
          </table>

          <div class="invoice-totals">
            <div>
              <span>Subtotal</span>
              <strong>{{ money(invoice.subtotal) }}</strong>
            </div>
            <div>
              <span>Discount</span>
              <strong>{{ money(invoice.discount) }}</strong>
            </div>
            <div class="invoice-grand-total">
              <span>Grand Total</span>
              <strong>{{ money(invoice.total_amount) }}</strong>
            </div>
            <div>
              <span>Paid Amount</span>
              <strong>{{ money(invoice.paid_amount) }}</strong>
            </div>
            <div>
              <span>Due Amount</span>
              <strong>{{ money(invoice.due_amount) }}</strong>
            </div>
          </div>

          <div class="invoice-payment">
            <span>Payment Method:</span>
            <strong>{{ String(invoice.payment_method || 'cash').toUpperCase() }}</strong>
          </div>

          <div class="invoice-status">
            Payment Status:
            <strong>{{ String(invoice.payment_status || 'paid').toUpperCase() }}</strong>
          </div>

          <div class="invoice-footer">
            <p>Thank you for shopping with us!</p>
            <small>{{ shopInfo.footer }}</small>
          </div>
        </div>

        <div class="invoice-actions">
          <button class="invoice-secondary-btn" @click="closeInvoice">
            Close
          </button>

          <button class="invoice-print-btn" @click="printInvoice">
            <i class="bi bi-printer"></i>
            Print Invoice
          </button>
        </div>
      </div>
    </div>

    <!-- PRINT-ONLY INVOICE -->
    <div v-if="invoice" class="print-only-invoice">
      <div
        class="invoice-paper"
        :class="invoiceFormat"
      >
        <div class="invoice-shop-header">
          <h1>{{ shopInfo.name }}</h1>
          <p>{{ shopInfo.address }}</p>
          <p>Phone: {{ shopInfo.phone }}</p>
          <p v-if="shopInfo.email">{{ shopInfo.email }}</p>
        </div>

        <div class="invoice-title">
          <h2>SALES INVOICE</h2>
          <span>Customer Copy</span>
        </div>

        <div class="invoice-meta">
          <div>
            <span>Invoice No:</span>
            <strong>{{ invoice.invoice_no }}</strong>
          </div>
          <div>
            <span>Date:</span>
            <strong>{{ formatInvoiceDate(invoice.sale_date) }}</strong>
          </div>
          <div>
            <span>Customer:</span>
            <strong>{{ invoice.customer?.name || 'Walk-in Customer' }}</strong>
          </div>
          <div v-if="invoice.customer?.phone">
            <span>Phone:</span>
            <strong>{{ invoice.customer.phone }}</strong>
          </div>
        </div>

        <table class="invoice-items-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Product</th>
              <th>Qty</th>
              <th>Price</th>
              <th>Total</th>
            </tr>
          </thead>

          <tbody>
            <tr
              v-for="(item, index) in invoice.items || []"
              :key="item.id || index"
            >
              <td>{{ index + 1 }}</td>
              <td>
                <strong>{{ item.product_name }}</strong>
                <small v-if="item.variant_name">
                  {{ item.variant_name }}
                </small>
              </td>
              <td>{{ Number(item.quantity) }}</td>
              <td>{{ money(item.unit_price) }}</td>
              <td>{{ money(item.total) }}</td>
            </tr>
          </tbody>
        </table>

        <div class="invoice-totals">
          <div>
            <span>Subtotal</span>
            <strong>{{ money(invoice.subtotal) }}</strong>
          </div>
          <div>
            <span>Discount</span>
            <strong>{{ money(invoice.discount) }}</strong>
          </div>
          <div class="invoice-grand-total">
            <span>Grand Total</span>
            <strong>{{ money(invoice.total_amount) }}</strong>
          </div>
          <div>
            <span>Paid Amount</span>
            <strong>{{ money(invoice.paid_amount) }}</strong>
          </div>
          <div>
            <span>Due Amount</span>
            <strong>{{ money(invoice.due_amount) }}</strong>
          </div>
        </div>

        <div class="invoice-payment">
          <span>Payment Method:</span>
          <strong>{{ String(invoice.payment_method || 'cash').toUpperCase() }}</strong>
        </div>

        <div class="invoice-status">
          Payment Status:
          <strong>{{ String(invoice.payment_status || 'paid').toUpperCase() }}</strong>
        </div>

        <div class="invoice-footer">
          <p>Thank you for shopping with us!</p>
          <small>{{ shopInfo.footer }}</small>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import {
  computed,
  onMounted,
  onBeforeUnmount,
  ref,
  watch,
  nextTick,
} from 'vue'

import {
  Html5Qrcode,
  Html5QrcodeSupportedFormats,
} from 'html5-qrcode'

import api from '@/services/api'

const search = ref('')
const selectedCategory = ref('')
const selectedSubcategory = ref('')

const categories = ref([])
const subcategories = ref([])
const products = ref([])
const customers = ref([])

const loadingProducts = ref(false)
const productError = ref('')
const submitting = ref(false)

const discountInput = ref(0)
const appliedDiscount = ref(0)

const paymentMethod = ref('cash')
const selectedCustomer = ref('')
const paidAmountInput = ref(0)
const paidAmountTouched = ref(false)

const notice = ref('')
const noticeType = ref('success')

const infoProduct = ref(null)
const variantProduct = ref(null)
const selectedVariantId = ref('')

const cart = ref([])

const invoice = ref(null)
const invoiceFormat = ref('a4')

// CUSTOMER SECTION
const customerMode = ref('select')
const customerSearch = ref('')
const showCustomerDropdown = ref(false)
const customerFormError = ref('')
const savingCustomer = ref(false)

const newCustomer = ref({
  name: '',
  phone: '',
})

const shopInfo = ref({
  name: 'My Shop',
  address: 'Your Shop Address',
  phone: '01XXXXXXXXX',
  email: '',
  footer: 'Please visit again.',
})

// BARCODE SCANNER
const scannerOpen = ref(false)
const scannerStarting = ref(false)
const scannerStatus = ref('')
const scannerError = ref(false)

let html5QrCode = null
let lastScannedCode = ''
let lastScannedTime = 0
let scannerPausedForVariant = false

// BARCODE BEEP SOUND
let audioContext = null

function playScanBeep() {
  try {
    const AudioContextClass =
      window.AudioContext || window.webkitAudioContext

    if (!AudioContextClass) return

    if (!audioContext) {
      audioContext = new AudioContextClass()
    }

    if (audioContext.state === 'suspended') {
      audioContext.resume()
    }

    const oscillator = audioContext.createOscillator()
    const gain = audioContext.createGain()

    oscillator.type = 'sine'
    oscillator.frequency.value = 1800

    gain.gain.setValueAtTime(0.25, audioContext.currentTime)

    gain.gain.exponentialRampToValueAtTime(
      0.001,
      audioContext.currentTime + 0.12
    )

    oscillator.connect(gain)
    gain.connect(audioContext.destination)

    oscillator.start()
    oscillator.stop(audioContext.currentTime + 0.12)
  } catch (error) {
    console.error('Beep sound error:', error)
  }
}

const currentDate = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: true,
}).format(new Date())

const paymentMethods = [
  { value: 'cash', label: 'Cash', icon: 'bi bi-cash-coin' },
  { value: 'card', label: 'Card', icon: 'bi bi-credit-card' },
  { value: 'bkash', label: 'Bkash', icon: 'bi bi-send' },
  { value: 'nagad', label: 'Nagad', icon: 'bi bi-phone' },
]

const filteredSubcategories = computed(() => {
  if (!selectedCategory.value) return []

  return subcategories.value.filter(
    item => String(item.category_id) === String(selectedCategory.value)
  )
})

const filteredProducts = computed(() => {
  const term = search.value.toLowerCase()

  return products.value.filter(product => {
    const searchableText = [
      product.name,
      product.code,
      product.sku,
      product.barcode,
      product.category,
      product.subcategory,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()

    const matchesSearch = !term || searchableText.includes(term)

    const matchesCategory =
      !selectedCategory.value ||
      String(product.category_id) === String(selectedCategory.value)

    const matchesSubcategory =
      !selectedSubcategory.value ||
      String(product.subcategory_id) === String(selectedSubcategory.value)

    return matchesSearch && matchesCategory && matchesSubcategory
  })
})

// CUSTOMER SEARCH RESULTS
const filteredCustomers = computed(() => {
  const term = customerSearch.value.trim().toLowerCase()

  if (!term) return customers.value

  return customers.value.filter(customer => {
    const name = String(customer.name || '').toLowerCase()
    const phone = String(customer.phone || '').toLowerCase()

    return name.includes(term) || phone.includes(term)
  })
})

// CURRENTLY SELECTED CUSTOMER
const selectedCustomerInfo = computed(() => {
  if (!selectedCustomer.value) {
    return {
      name: 'Walk-in Customer',
      phone: '',
    }
  }

  return customers.value.find(
    customer =>
      String(customer.id) === String(selectedCustomer.value)
  ) || null
})

// SUBTOTAL
const subtotal = computed(() => {
  return cart.value.reduce(
    (sum, item) => sum + Number(item.price) * Number(item.qty),
    0
  )
})

// DISCOUNT AMOUNT IN BDT
const discount = computed(() => {
  return Math.min(
    Math.max(0, Number(appliedDiscount.value) || 0),
    subtotal.value
  )
})

// DISCOUNT PERCENTAGE DISPLAY
const discountPercentage = computed(() => {
  if (subtotal.value <= 0) return '0.00'

  return ((discount.value / subtotal.value) * 100).toFixed(2)
})

// FINAL TOTAL
const total = computed(() => {
  return Math.max(0, subtotal.value - discount.value)
})

const validPaidAmount = computed(() => {
  const amount = Number(paidAmountInput.value) || 0
  return Math.min(Math.max(0, amount), total.value)
})

const dueAmount = computed(() => {
  return Math.max(0, total.value - validPaidAmount.value)
})

const availableVariants = computed(() => {
  if (!variantProduct.value) return []

  return (variantProduct.value.variants || []).filter(
    variant =>
      variant.is_active === undefined ||
      variant.is_active === true ||
      Number(variant.is_active) === 1
  )
})

const selectedVariant = computed(() => {
  return availableVariants.value.find(
    variant => String(variant.id) === String(selectedVariantId.value)
  ) || null
})

watch(selectedCategory, () => {
  selectedSubcategory.value = ''
})

watch(total, newTotal => {
  if (!paidAmountTouched.value) {
    paidAmountInput.value = newTotal
  } else if (Number(paidAmountInput.value) > newTotal) {
    paidAmountInput.value = newTotal
  }
})

watch(paidAmountInput, () => {
  paidAmountTouched.value = true
})

// CUSTOMER MODE
function setCustomerMode(mode) {
  customerMode.value = mode
  showCustomerDropdown.value = false
  customerFormError.value = ''

  if (mode === 'create') {
    newCustomer.value = {
      name: '',
      phone: '',
    }
  }
}

// SELECT CUSTOMER
function selectCustomer(customerId) {
  selectedCustomer.value = customerId
    ? String(customerId)
    : ''

  if (customerId) {
    const customer = customers.value.find(
      item => String(item.id) === String(customerId)
    )

    customerSearch.value = customer?.name || ''
  } else {
    customerSearch.value = ''
  }

  showCustomerDropdown.value = false
}

// CLEAR CUSTOMER SEARCH
function clearCustomerSearch() {
  customerSearch.value = ''
  showCustomerDropdown.value = true
}

// SAVE CUSTOMER TO DATABASE
async function saveCustomer() {
  if (savingCustomer.value) return

  const name = newCustomer.value.name.trim()
  const phone = newCustomer.value.phone.trim()

  if (!name) {
    customerFormError.value = 'Customer name is required.'
    return
  }

  savingCustomer.value = true
  customerFormError.value = ''

  try {
    const response = await api.post('/customers', {
      name,
      phone: phone || null,
    })

    const customer = response.data?.customer

    if (!customer || !customer.id) {
      throw new Error('Customer information was not returned by the server.')
    }

    customers.value.unshift(customer)

    selectedCustomer.value = String(customer.id)
    customerSearch.value = customer.name

    customerMode.value = 'select'
    showCustomerDropdown.value = false

    newCustomer.value = {
      name: '',
      phone: '',
    }

    customerFormError.value = ''

    showSuccess('Customer added successfully.')
  } catch (error) {
    console.error('Customer creation error:', error)

    const errors = error.response?.data?.errors

    customerFormError.value = errors
      ? Object.values(errors).flat().find(Boolean)
      : error.response?.data?.message ||
        error.message ||
        'Customer could not be saved.'
  } finally {
    savingCustomer.value = false
  }
}

function money(amount) {
  return new Intl.NumberFormat('en-BD', {
    style: 'currency',
    currency: 'BDT',
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0)
}

function getArray(response, keys = []) {
  const data = response?.data

  if (Array.isArray(data)) return data

  for (const key of keys) {
    if (Array.isArray(data?.[key])) return data[key]
    if (Array.isArray(data?.[key]?.data)) return data[key].data
  }

  if (Array.isArray(data?.data)) return data.data

  return []
}

function getApiOrigin() {
  try {
    return new URL(api.defaults.baseURL).origin
  } catch {
    return window.location.origin
  }
}

function imageUrl(path) {
  if (!path) return ''

  const value = String(path)

  if (/^https?:\/\//i.test(value)) return value

  const origin = getApiOrigin()

  if (value.startsWith('/')) return `${origin}${value}`

  if (value.startsWith('storage/')) return `${origin}/${value}`

  return `${origin}/storage/${value}`
}

function variantName(variant) {
  return [
    variant.size,
    variant.color,
    variant.name,
  ].filter(Boolean).join(' / ')
}

function hasVariants(product) {
  return Array.isArray(product?.variants) && product.variants.length > 0
}

function normalizeProduct(product) {
  const category =
    product.category?.name ||
    categories.value.find(item => String(item.id) === String(product.category_id))?.name ||
    'Uncategorized'

  const subcategory =
    product.subcategory?.name ||
    subcategories.value.find(item => String(item.id) === String(product.subcategory_id))?.name ||
    ''

  const variants = Array.isArray(product.variants) ? product.variants : []

  const activeVariants = variants.filter(
    variant =>
      variant.is_active === undefined ||
      variant.is_active === true ||
      Number(variant.is_active) === 1
  )

  const variantStock = activeVariants.reduce(
    (sum, variant) => sum + Number(variant.stock || 0),
    0
  )

  const variantPrices = activeVariants
    .map(variant => Number(variant.sale_price))
    .filter(price => Number.isFinite(price) && price >= 0)

  const price = variants.length
    ? (variantPrices.length
        ? Math.min(...variantPrices)
        : Number(product.sale_price || 0))
    : Number(product.sale_price || 0)

  return {
    ...product,
    id: product.id,
    name: product.name || 'Unnamed Product',
    code: product.sku || product.code || '',
    sku: product.sku || '',
    barcode: product.barcode || '',
    category_id: product.category_id,
    subcategory_id: product.subcategory_id,
    category,
    subcategory,
    price,
    stock: variants.length ? variantStock : Number(product.stock || 0),
    image: imageUrl(product.image_url || product.image_path || product.image),
    variants,
  }
}

async function loadCategories() {
  try {
    const response = await api.get('/product-categories')
    categories.value = getArray(response, ['categories', 'product_categories'])
  } catch (error) {
    console.error('Category loading error:', error)
    categories.value = []
  }
}

async function loadSubcategories() {
  try {
    const response = await api.get('/product-subcategories')
    subcategories.value = getArray(response, ['subcategories', 'product_subcategories'])
  } catch (error) {
    console.error('Subcategory loading error:', error)
    subcategories.value = []
  }
}

async function loadProducts() {
  loadingProducts.value = true
  productError.value = ''

  try {
    const response = await api.get('/products')
    products.value = getArray(response, ['products']).map(normalizeProduct)
  } catch (error) {
    console.error('Product loading error:', error)

    productError.value =
      error.response?.data?.message ||
      'Products could not be loaded. Please check the Products API.'

    products.value = []
  } finally {
    loadingProducts.value = false
  }
}

async function loadCustomers() {
  try {
    const response = await api.get('/customers')

    customers.value = getArray(response, ['customers']).filter(
      customer =>
        customer.is_active === undefined ||
        customer.is_active === true ||
        Number(customer.is_active) === 1
    )
  } catch (error) {
    console.error('Customer loading error:', error)
    customers.value = []
  }
}

async function loadInitialData() {
  await Promise.all([
    loadCategories(),
    loadSubcategories(),
    loadCustomers(),
  ])

  await loadProducts()
}

function cartQuantity(productId, variantId = null) {
  return cart.value
    .filter(item =>
      String(item.productId) === String(productId) &&
      String(item.variantId || '') === String(variantId || '')
    )
    .reduce((sum, item) => sum + Number(item.qty), 0)
}

function isProductAtLimit(product) {
  return cartQuantity(product.id) >= product.stock
}

function addToCart(product) {
  notice.value = ''

  if (product.stock < 1) {
    showError('This product is out of stock.')
    return
  }

  if (hasVariants(product)) {
    variantProduct.value = product
    selectedVariantId.value = ''
    return
  }

  addCartItem(product, null)
}

function addSelectedVariant() {
  if (!selectedVariant.value || !variantProduct.value) return

  addCartItem(variantProduct.value, selectedVariant.value)
  closeVariantModal()
}

function normalizeBarcode(value) {
  return String(value || '')
    .trim()
    .replace(/\s+/g, '')
    .toUpperCase()
}

// OPEN CAMERA SCANNER
async function openBarcodeScanner() {
  if (scannerStarting.value || scannerOpen.value) return

  scannerOpen.value = true
  scannerStarting.value = true
  scannerStatus.value = 'Starting camera...'
  scannerError.value = false
  scannerPausedForVariant = false

  await nextTick()

  if (!scannerOpen.value) {
    scannerStarting.value = false
    return
  }

  try {
    html5QrCode = new Html5Qrcode('barcode-reader', {
      formatsToSupport: [
        Html5QrcodeSupportedFormats.EAN_13,
        Html5QrcodeSupportedFormats.EAN_8,
        Html5QrcodeSupportedFormats.UPC_A,
        Html5QrcodeSupportedFormats.UPC_E,
        Html5QrcodeSupportedFormats.CODE_39,
        Html5QrcodeSupportedFormats.CODE_93,
        Html5QrcodeSupportedFormats.CODE_128,
        Html5QrcodeSupportedFormats.ITF,
        Html5QrcodeSupportedFormats.CODABAR,
      ],
      verbose: false,
    })

    await html5QrCode.start(
      { facingMode: 'environment' },
      {
        fps: 10,
        qrbox: {
          width: 280,
          height: 150,
        },
        aspectRatio: 1.5,
      },
      handleBarcodeScan,
      () => {}
    )

    if (!scannerOpen.value) {
      await cleanupBarcodeScanner()
      return
    }

    scannerStatus.value = 'Camera is ready. Scan a product barcode.'
    scannerError.value = false
  } catch (error) {
    console.error('Barcode scanner error:', error)

    scannerStatus.value =
      error?.message ||
      'Camera could not be started. Please allow camera permission.'

    scannerError.value = true

    await cleanupBarcodeScanner()
  } finally {
    scannerStarting.value = false
  }
}

// CLEANUP CAMERA
async function cleanupBarcodeScanner() {
  if (!html5QrCode) return

  const scanner = html5QrCode

  try {
    if (scanner.isScanning) {
      await scanner.stop()
    }

    await scanner.clear()
  } catch (error) {
    console.error('Scanner cleanup error:', error)
  } finally {
    if (html5QrCode === scanner) {
      html5QrCode = null
    }
  }
}

// CLOSE CAMERA SCANNER
async function closeBarcodeScanner() {
  scannerOpen.value = false
  scannerPausedForVariant = false

  scannerStatus.value = ''
  scannerError.value = false

  if (scannerStarting.value) return

  await cleanupBarcodeScanner()
}

// HANDLE SCANNED BARCODE
function handleBarcodeScan(decodedText) {
  if (scannerPausedForVariant) return

  const barcode = normalizeBarcode(decodedText)

  if (!barcode) return

  const now = Date.now()

  if (
    barcode === lastScannedCode &&
    now - lastScannedTime < 1500
  ) {
    return
  }

  lastScannedCode = barcode
  lastScannedTime = now

  // Play beep after a barcode is successfully detected.
  playScanBeep()

  scannerError.value = false

  let matchedProduct = null
  let matchedVariant = null

  for (const product of products.value) {
    const variant = (product.variants || []).find(item =>
      normalizeBarcode(item.barcode) === barcode &&
      (
        item.is_active === undefined ||
        item.is_active === true ||
        Number(item.is_active) === 1
      )
    )

    if (variant) {
      matchedProduct = product
      matchedVariant = variant
      break
    }
  }

  if (matchedProduct && matchedVariant) {
    if (Number(matchedVariant.stock) < 1) {
      scannerStatus.value =
        `${matchedProduct.name}: Variant out of stock.`
      scannerError.value = true
      return
    }

    const added = addCartItem(matchedProduct, matchedVariant)

    if (added) {
      scannerStatus.value =
        `Added: ${matchedProduct.name} - ${variantName(matchedVariant)}`
      scannerError.value = false
    } else {
      scannerStatus.value = 'Available stock limit reached.'
      scannerError.value = true
    }

    return
  }

  matchedProduct = products.value.find(product =>
    normalizeBarcode(product.barcode) === barcode
  )

  if (!matchedProduct) {
    scannerStatus.value = `Barcode not found: ${barcode}`
    scannerError.value = true
    return
  }

  if (Number(matchedProduct.stock) < 1) {
    scannerStatus.value = `${matchedProduct.name}: Out of stock.`
    scannerError.value = true
    return
  }

  if (hasVariants(matchedProduct)) {
    scannerPausedForVariant = true
    variantProduct.value = matchedProduct
    selectedVariantId.value = ''

    scannerStatus.value =
      `${matchedProduct.name}: Please select a variant.`

    return
  }

  const added = addCartItem(matchedProduct, null)

  if (added) {
    scannerStatus.value = `Added: ${matchedProduct.name}`
    scannerError.value = false
  } else {
    scannerStatus.value = 'Available stock limit reached.'
    scannerError.value = true
  }
}

// ADD PRODUCT OR VARIANT TO CART
function addCartItem(product, variant) {
  const variantId = variant?.id || null

  const stock = variant
    ? Number(variant.stock || 0)
    : Number(product.stock || 0)

  const price = variant
    ? Number(variant.sale_price || 0)
    : Number(product.price || 0)

  const existing = cart.value.find(item =>
    String(item.productId) === String(product.id) &&
    String(item.variantId || '') === String(variantId || '')
  )

  if ((existing?.qty || 0) >= stock) {
    showError('Available stock limit reached.')
    return false
  }

  if (existing) {
    existing.qty++
  } else {
    cart.value.push({
      id: `${product.id}-${variantId || 'default'}`,
      productId: product.id,
      variantId,
      name: product.name,
      code: variant?.sku || product.code || product.sku || '',
      barcode: variant?.barcode || product.barcode || '',
      variantName: variant ? variantName(variant) : '',
      category: product.category,
      subcategory: product.subcategory,
      price,
      stock,
      image: product.image,
      qty: 1,
    })
  }

  notice.value = ''

  return true
}

function changeQty(item, amount) {
  const nextQty = Number(item.qty) + amount

  if (nextQty < 1) {
    removeFromCart(item.id)
    return
  }

  if (nextQty <= Number(item.stock)) {
    item.qty = nextQty
  } else {
    showError('You cannot add more than the available stock.')
  }
}

function removeFromCart(id) {
  cart.value = cart.value.filter(item => item.id !== id)
  notice.value = ''
}

function clearCart() {
  cart.value = []
  discountInput.value = 0
  appliedDiscount.value = 0
  paidAmountInput.value = 0
  paidAmountTouched.value = false
  notice.value = ''
}

// APPLY DISCOUNT AMOUNT IN BDT
function applyDiscount() {
  const amount = Number(discountInput.value) || 0

  if (amount < 0) {
    showError('Discount amount cannot be negative.')
    return
  }

  if (amount > subtotal.value) {
    showError('Discount cannot exceed subtotal.')
    return
  }

  appliedDiscount.value = Number(amount.toFixed(2))
  discountInput.value = appliedDiscount.value

  notice.value = ''
}

function resetSale() {
  cart.value = []
  discountInput.value = 0
  appliedDiscount.value = 0
  paymentMethod.value = 'cash'
  selectedCustomer.value = ''
  customerSearch.value = ''
  customerMode.value = 'select'
  showCustomerDropdown.value = false
  customerFormError.value = ''
  newCustomer.value = {
    name: '',
    phone: '',
  }
  paidAmountInput.value = 0
  paidAmountTouched.value = false
  notice.value = ''
  noticeType.value = 'success'
  search.value = ''
  selectedCategory.value = ''
  selectedSubcategory.value = ''
  infoProduct.value = null
  variantProduct.value = null
  selectedVariantId.value = ''
  invoice.value = null
}

function showProductInfo(product) {
  infoProduct.value = product
}

function closeVariantModal() {
  variantProduct.value = null
  selectedVariantId.value = ''
  scannerPausedForVariant = false
}

function showError(message) {
  notice.value = message
  noticeType.value = 'error'
}

function showSuccess(message) {
  notice.value = message
  noticeType.value = 'success'
}

function formatInvoiceDate(date) {
  if (!date) return new Date().toLocaleString('en-GB')

  const parsedDate = new Date(date)

  if (Number.isNaN(parsedDate.getTime())) return date

  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(parsedDate)
}

function closeInvoice() {
  invoice.value = null
}

function printInvoice() {
  if (!invoice.value) return

  window.print()
}

async function completeSale() {
  if (submitting.value) return

  if (cart.value.length === 0) {
    showError('Please add at least one product.')
    return
  }

  if (Number(discountInput.value) < 0) {
    showError('Discount amount cannot be negative.')
    return
  }

  if (discount.value > subtotal.value) {
    showError('Discount cannot exceed subtotal.')
    return
  }

  if (Number(paidAmountInput.value) < 0) {
    showError('Paid amount cannot be negative.')
    return
  }

  if (Number(paidAmountInput.value) > total.value) {
    showError('Paid amount cannot exceed the sale total.')
    return
  }

  const invalidItem = cart.value.find(
    item => Number(item.qty) > Number(item.stock)
  )

  if (invalidItem) {
    showError(`Insufficient stock for ${invalidItem.name}.`)
    return
  }

  const payload = {
    customer_id: selectedCustomer.value
      ? Number(selectedCustomer.value)
      : null,

    // Backend receives the calculated BDT discount amount.
    discount: Number(discount.value),

    paid_amount: Number(paidAmountInput.value),
    payment_method: paymentMethod.value,

    items: cart.value.map(item => ({
      product_id: Number(item.productId),
      variant_id: item.variantId ? Number(item.variantId) : null,
      quantity: Number(item.qty),
      unit_price: Number(item.price),
    })),
  }

  submitting.value = true
  notice.value = ''

  try {
    const response = await api.post('/sales', payload)

    const sale = response.data?.sale

    if (!sale) {
      throw new Error(
        'Sale was saved but invoice data was not returned by the server.'
      )
    }

    invoice.value = {
      ...sale,
      items: sale.items || [],
      customer: sale.customer || null,
    }

    invoiceFormat.value = 'a4'

    cart.value = []
    discountInput.value = 0
    appliedDiscount.value = 0
    selectedCustomer.value = ''
    customerSearch.value = ''
    paidAmountInput.value = 0
    paidAmountTouched.value = false
    paymentMethod.value = 'cash'

    notice.value = ''

    await loadProducts()
  } catch (error) {
    console.error('Sale submission error:', error)
    console.log('422 RESPONSE:', error.response?.data)

    const validationErrors = error.response?.data?.errors

    if (validationErrors) {
      const firstError = Object.values(validationErrors)
        .flat()
        .find(Boolean)

      showError(
        firstError ||
        error.response?.data?.message ||
        'Sale could not be completed.'
      )
    } else {
      showError(
        error.response?.data?.message ||
        error.message ||
        'Sale could not be completed. Please try again.'
      )
    }
  } finally {
    submitting.value = false
  }
}

onMounted(loadInitialData)

onBeforeUnmount(async () => {
  scannerOpen.value = false
  scannerPausedForVariant = false

  if (!scannerStarting.value) {
    await cleanupBarcodeScanner()
  }

  if (audioContext) {
    await audioContext.close()
    audioContext = null
  }
})
</script>
<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

* {
  box-sizing: border-box;
}

.sell-page {
  min-height: 100vh;
  color: #10234b;
  background: #f5f8fc;
  font-family: Inter, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  font-size: 14px;
}

/* HEADER */
.topbar {
  min-height: 72px;
  padding: 0 30px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  background: #fff;
  border-bottom: 1px solid #e4ebf4;
}

.brand,
.top-actions,
.heading-left,
.heading-right {
  display: flex;
  align-items: center;
}

.brand {
  gap: 13px;
}

.brand-icon {
  width: 42px;
  height: 42px;
  display: grid;
  place-items: center;
  color: #1264ef;
  font-size: 30px;
}

.brand h5 {
  margin: 0 0 3px;
  font-size: 20px;
  font-weight: 700;
}

.brand small {
  color: #60708e;
  font-size: 12px;
}

.topbar > a {
  color: #1264ef;
  text-decoration: none;
  font-weight: 600;
}

.top-actions {
  gap: 14px;
}

.icon-button {
  position: relative;
  border: 0;
  background: transparent;
  color: #19345d;
  font-size: 22px;
  padding: 8px;
}

.notification span {
  position: absolute;
  top: 0;
  right: 0;
  width: 17px;
  height: 17px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: #ef4444;
  color: white;
  font-size: 10px;
  font-weight: 700;
}

.admin-avatar {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  background: #647895;
  color: white;
  display: grid;
  place-items: center;
  font-size: 24px;
}

.admin-button {
  display: flex;
  align-items: center;
  gap: 12px;
  border: 0;
  background: transparent;
  color: #12264b;
  font-weight: 600;
}

/* PAGE HEADING */
.page-content {
  padding: 28px 27px 30px;
  max-width: 1900px;
  margin: 0 auto;
}

.page-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  margin-bottom: 23px;
}

.heading-left {
  gap: 18px;
}

.heading-icon {
  width: 56px;
  height: 56px;
  border-radius: 11px;
  display: grid;
  place-items: center;
  background: #1768f5;
  color: white;
  font-size: 29px;
  box-shadow: 0 5px 12px #1768f526;
}

.page-heading h1 {
  margin: 0 0 5px;
  font-size: 27px;
  font-weight: 750;
}

.page-heading p {
  margin: 0;
  color: #536787;
  font-size: 13px;
}

.heading-right {
  gap: 16px;
}

.date-box {
  display: flex;
  align-items: center;
  gap: 11px;
  border: 1px solid #d7e0ed;
  background: #fff;
  border-radius: 8px;
  padding: 13px 16px;
  white-space: nowrap;
}

.btn-primary {
  background: #1264f5;
  color: white;
  border: 1px solid #1264f5;
  border-radius: 7px;
  font-weight: 600;
  padding: 13px 20px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  cursor: pointer;
}

.btn-primary:hover,
.add-button:hover:not(:disabled),
.complete-sale:hover:not(:disabled) {
  background: #0753d6;
}

.new-sale {
  min-width: 135px;
}

/* MAIN LAYOUT */
.workspace {
  display: grid;
  grid-template-columns: minmax(0, 1.75fr) minmax(490px, 1.05fr);
  gap: 12px;
  align-items: stretch;
}

.catalog-panel,
.cart-panel {
  min-width: 0;
  background: #fff;
  border: 1px solid #e0e8f2;
  border-radius: 10px;
  box-shadow: 0 2px 6px #1a3a6810;
}

.catalog-panel {
  padding: 15px 13px 14px;
}

/* SEARCH */
.catalog-tools {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 180px 180px;
  gap: 10px;
  margin-bottom: 18px;
}

.search-box {
  min-width: 0;
  height: 47px;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 15px;
  border: 1px solid #d5dfec;
  border-radius: 8px;
  color: #496080;
}

.search-box:focus-within {
  border-color: #5590ff;
  box-shadow: 0 0 0 3px #1264f512;
}

.search-box input {
  width: 100%;
  min-width: 0;
  border: 0;
  outline: 0;
  background: transparent;
  color: #10234b;
  font: inherit;
}

.category-select,
.form-select {
  width: 100%;
  min-width: 0;
  height: 47px;
  border: 1px solid #d5dfec;
  border-radius: 8px;
  background: #fff;
  padding: 0 14px;
  color: #10234b;
  font: inherit;
}

.category-select:disabled {
  background: #f2f5f9;
  color: #9aa8bb;
}

/* PRODUCT CARDS */
.product-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
}

.product-card {
  position: relative;
  min-width: 0;
  border: 1px solid #dfe7f1;
  border-radius: 9px;
  padding: 11px 12px 13px;
  display: flex;
  flex-direction: column;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.product-card:hover {
  border-color: #b6cefa;
  box-shadow: 0 4px 14px #1d4d8910;
}

.product-menu {
  position: absolute;
  z-index: 1;
  top: 10px;
  right: 8px;
  padding: 0 3px;
  color: #344c71;
  border: 0;
  background: transparent;
  font-size: 19px;
  cursor: pointer;
}

.product-image-wrap {
  height: 132px;
  display: flex;
  justify-content: center;
  align-items: center;
  margin-bottom: 6px;
}

.product-image {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.image-placeholder,
.cart-image-placeholder,
.modal-image-placeholder {
  display: grid;
  place-items: center;
  color: #a5b3c6;
  background: #f5f8fc;
}

.image-placeholder {
  width: 100%;
  height: 100%;
  border-radius: 7px;
  font-size: 36px;
}

.product-info h3 {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  margin: 0 0 7px;
  font-size: 14px;
  font-weight: 650;
  color: #10234b;
}

.category-labels {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

.category-pill,
.subcategory-pill {
  display: inline-flex;
  align-items: center;
  border-radius: 7px;
  padding: 4px 8px;
  font-size: 10px;
  line-height: 1.2;
  max-width: 100%;
}

.category-pill {
  background: #eaf3ff;
  color: #1264e9;
}

.subcategory-pill {
  background: #f1eaff;
  color: #7540bb;
}

.product-price {
  margin: 12px 0 8px;
  font-size: 16px;
  font-weight: 750;
  color: #12264b;
}

.stock-pill {
  width: fit-content;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 7px;
  border-radius: 5px;
  background: #d6f6e4;
  color: #14753c;
  font-size: 11px;
  font-weight: 600;
}

.stock-pill.low-stock {
  background: #fff1d6;
  color: #9a5b00;
}

.add-button {
  width: 100%;
  min-height: 37px;
  margin-top: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 8px 5px;
  border: 1px solid #1264f5;
  border-radius: 6px;
  background: #1264f5;
  color: #fff;
  font: inherit;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}

.add-button:disabled {
  background: #a5b5cc;
  border-color: #a5b5cc;
  cursor: not-allowed;
}

.empty-products {
  grid-column: 1 / -1;
  padding: 55px 20px;
  text-align: center;
  color: #60708e;
}

.empty-products i {
  font-size: 34px;
}

.empty-products h3 {
  margin: 10px 0 5px;
  color: #10234b;
}

.empty-products p {
  margin: 0;
}

.loading-state {
  min-height: 250px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  color: #60708e;
}

.spinner {
  width: 19px;
  height: 19px;
  border: 2px solid #d8e4f5;
  border-top-color: #1264f5;
  border-radius: 50%;
  display: inline-block;
  animation: spin 0.7s linear infinite;
}

.spinner-white {
  border-color: #ffffff55;
  border-top-color: #fff;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.error-message {
  margin: 12px 0 0;
  color: #c62828;
  font-size: 12px;
}

/* CART */
.cart-panel {
  padding: 15px 14px 14px;
  display: flex;
  flex-direction: column;
}

.cart-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;
}

.cart-title-row h2 {
  margin: 0;
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 17px;
  font-weight: 750;
  white-space: nowrap;
}

.cart-title-row h2 > i {
  font-size: 21px;
}

.cart-count {
  display: inline-grid;
  place-items: center;
  min-width: 22px;
  height: 22px;
  border-radius: 50%;
  background: #eaf3ff;
  color: #1264e9;
  font-size: 11px;
}

.clear-all {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 7px 10px;
  border: 1px solid #ffd0d0;
  border-radius: 6px;
  background: #fff;
  color: #e33434;
  font-size: 12px;
  cursor: pointer;
}

.clear-all:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.cart-table-wrap {
  overflow-x: auto;
  border: 1px solid #e7edf5;
  border-radius: 7px;
}

.cart-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
  white-space: nowrap;
}

.cart-table th {
  background: #fbfcfe;
  color: #354b6c;
  font-weight: 600;
  text-align: left;
  padding: 10px 6px;
  border-bottom: 1px solid #e8eef5;
}

.cart-table td {
  padding: 10px 6px;
  border-bottom: 1px solid #edf1f6;
  color: #10234b;
}

.cart-table tbody tr:last-child td {
  border-bottom: 0;
}

.cart-product {
  display: flex;
  align-items: center;
  gap: 9px;
  min-width: 115px;
}

.cart-product img,
.cart-image-placeholder {
  width: 41px;
  height: 45px;
  object-fit: contain;
  border: 1px solid #edf1f6;
  border-radius: 7px;
}

.cart-image-placeholder {
  font-size: 17px;
}

.cart-product div:not(.cart-image-placeholder) {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.cart-product strong {
  max-width: 105px;
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: 12px;
  font-weight: 600;
}

.cart-product small {
  color: #61728d;
  font-size: 10px;
}

.qty-control {
  display: inline-flex;
  align-items: center;
  border: 1px solid #d9e2ee;
  border-radius: 6px;
  overflow: hidden;
  height: 32px;
}

.qty-control button {
  width: 26px;
  height: 30px;
  border: 0;
  background: #fff;
  color: #18345c;
  cursor: pointer;
}

.qty-control button:disabled {
  color: #b7c1d0;
  cursor: not-allowed;
}

.qty-control span {
  min-width: 23px;
  text-align: center;
}

.line-total {
  font-weight: 600;
}

.remove-item {
  width: 21px;
  height: 21px;
  border: 0;
  border-radius: 50%;
  background: #ffe2e2;
  color: #d52d2d;
  font-size: 10px;
  cursor: pointer;
}

.empty-cart {
  padding: 32px 12px !important;
  text-align: center;
}

.empty-cart i,
.empty-cart strong,
.empty-cart span {
  display: block;
}

.empty-cart i {
  font-size: 26px;
  color: #8a9bb4;
  margin-bottom: 8px;
}

.empty-cart strong {
  font-size: 13px;
  margin-bottom: 4px;
}

.empty-cart span {
  color: #70809a;
}

/* TOTALS */
.totals-box {
  padding: 15px 12px 0;
  margin-top: 14px;
  border: 1px solid #e7edf5;
  border-radius: 7px;
  background: #fbfcfe;
}

.total-row,
.discount-row {
  display: grid;
  grid-template-columns: 82px minmax(0, 1fr) auto;
  align-items: center;
  gap: 8px;
  margin-bottom: 14px;
}

.total-row {
  grid-template-columns: 1fr auto;
}

.total-row strong,
.discount-row > strong {
  font-size: 12px;
}

.discount-input {
  display: flex;
  min-width: 0;
}

.discount-input input {
  width: 100%;
  min-width: 0;
  height: 36px;
  border: 1px solid #d8e2ef;
  border-radius: 6px 0 0 6px;
  padding: 0 10px;
  outline: 0;
  font: inherit;
  font-size: 11px;
}

.discount-input button {
  border: 1px solid #1264f5;
  border-radius: 0 6px 6px 0;
  background: #1264f5;
  color: white;
  padding: 0 12px;
  font-size: 12px;
  cursor: pointer;
}

.total-final {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 17px 0 18px;
  border-top: 1px solid #dfe7f1;
  font-size: 20px;
  font-weight: 750;
}

.total-final strong {
  color: #064cc4;
  font-size: 22px;
}

/* CUSTOMER */
/* CUSTOMER */
.customer-section {
  margin-top: 19px;
}

.customer-section h3,
.payment-section h3 {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0 0 12px;
  font-size: 14px;
  font-weight: 700;
}

.customer-section h3 i,
.payment-section h3 i {
  font-size: 19px;
}

/* CUSTOMER MODE OPTIONS */
.customer-mode-options {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 9px;
  margin-bottom: 12px;
}

.customer-mode-options button {
  min-height: 42px;
  padding: 9px 12px;
  border: 1px solid #dce5f0;
  border-radius: 7px;
  background: #fff;
  color: #344b6c;
  font: inherit;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.customer-mode-options button:hover {
  border-color: #1264f5;
  color: #1264f5;
}

.customer-mode-options button.selected {
  border-color: #1264f5;
  background: #eaf3ff;
  color: #1264f5;
}

/* CUSTOMER SELECT */
.customer-select-area {
  width: 100%;
}

.customer-section .form-select {
  height: 43px;
}

/* CREATE CUSTOMER FORM */
.customer-create-form {
  padding: 14px;
  border: 1px solid #dce5f0;
  border-radius: 8px;
  background: #fbfcfe;
}

.customer-form-group {
  margin-bottom: 12px;
}

.customer-form-group label {
  display: block;
  margin-bottom: 7px;
  color: #354b6c;
  font-size: 12px;
  font-weight: 600;
}

.customer-form-group input {
  width: 100%;
  height: 42px;
  padding: 0 12px;
  border: 1px solid #d5dfec;
  border-radius: 7px;
  background: #fff;
  color: #10234b;
  font: inherit;
  font-size: 13px;
  outline: none;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.customer-form-group input:focus {
  border-color: #5590ff;
  box-shadow: 0 0 0 3px #1264f512;
}

.customer-form-group input::placeholder {
  color: #9aa8bb;
}

.customer-form-error {
  margin: 0 0 10px;
  color: #c62828;
  font-size: 12px;
  line-height: 1.5;
}

.customer-form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 9px;
  margin-top: 14px;
}

.customer-form-actions button {
  min-height: 39px;
  padding: 8px 15px;
  border: 1px solid #d5dfec;
  border-radius: 6px;
  background: #fff;
  color: #344b6c;
  font: inherit;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.customer-form-actions button:last-child {
  border-color: #1264f5;
  background: #1264f5;
  color: #fff;
}

.customer-form-actions button:last-child:hover:not(:disabled) {
  background: #0753d6;
}

.customer-form-actions button:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

/* CUSTOMER FORM TRANSITION */
.customer-slide-enter-active,
.customer-slide-leave-active {
  overflow: hidden;
  transition:
    opacity 0.25s ease,
    transform 0.25s ease,
    max-height 0.3s ease;
}

.customer-slide-enter-from,
.customer-slide-leave-to {
  max-height: 0;
  opacity: 0;
  transform: translateY(-8px);
}

.customer-slide-enter-to,
.customer-slide-leave-from {
  max-height: 250px;
  opacity: 1;
  transform: translateY(0);
}
/* PAYMENT */
.payment-section {
  margin-top: 19px;
}

.payment-options {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 9px;
}

.payment-options button {
  min-height: 49px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  border: 1px solid #dce5f0;
  border-radius: 7px;
  background: #fff;
  color: #10234b;
  font: inherit;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
}

.payment-options button i {
  font-size: 17px;
}

.payment-options button.selected {
  border-color: #1264f5;
  background: #1264f5;
  color: #fff;
  box-shadow: 0 3px 8px #1264f526;
}

/* PAID / DUE */
.paid-section {
  margin-top: 18px;
}

.paid-section > label {
  display: block;
  margin-bottom: 8px;
  font-weight: 600;
  font-size: 12px;
}

.paid-section > input {
  width: 100%;
  height: 42px;
  padding: 0 12px;
  border: 1px solid #d8e2ef;
  border-radius: 7px;
  outline: none;
  font: inherit;
}

.paid-section > input:focus {
  border-color: #5590ff;
  box-shadow: 0 0 0 3px #1264f512;
}

.payment-summary {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-top: 10px;
}

.payment-summary > div {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px;
  border-radius: 6px;
  background: #f4f7fb;
  font-size: 12px;
}

.payment-summary strong {
  color: #16703a;
}

.payment-summary .due-amount {
  color: #d97706;
}

/* COMPLETE SALE */
.complete-sale {
  width: 100%;
  min-height: 48px;
  margin-top: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  border: 1px solid #1264f5;
  border-radius: 7px;
  background: #1264f5;
  color: white;
  font: inherit;
  font-size: 14px;
  font-weight: 650;
  cursor: pointer;
}

.complete-sale:disabled {
  background: #a5b5cc;
  border-color: #a5b5cc;
  cursor: not-allowed;
}

.notice-message {
  margin: 12px 0 0;
  padding: 10px 12px;
  border-radius: 6px;
  background: #e8f8ee;
  color: #16703a;
  font-size: 12px;
  line-height: 1.5;
  overflow-wrap: anywhere;
}

.notice-message.notice-error {
  background: #fff0f0;
  color: #c62828;
}

/* COMMON MODALS */
.modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: grid;
  place-items: center;
  padding: 20px;
  background: #0b1d38a6;
}

.info-modal,
.variant-modal {
  position: relative;
  width: min(420px, 100%);
  max-height: 90vh;
  overflow-y: auto;
  padding: 25px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;
  border-radius: 14px;
  background: #fff;
  box-shadow: 0 18px 60px #0003;
}

.info-modal > img {
  align-self: center;
  width: 180px;
  height: 160px;
  object-fit: contain;
}

.modal-image-placeholder {
  align-self: center;
  width: 180px;
  height: 160px;
  border-radius: 8px;
  font-size: 45px;
}

.info-modal h3,
.variant-modal h3 {
  margin: 0;
  font-size: 21px;
}

.info-modal p,
.variant-modal > p {
  margin: 0;
  color: #60708e;
}

.info-modal > strong {
  font-size: 20px;
}

.modal-close {
  position: absolute;
  top: 12px;
  right: 12px;
  width: 32px;
  height: 32px;
  border: 0;
  border-radius: 50%;
  background: #f0f4f9;
  color: #243b5d;
  cursor: pointer;
}

.modal-variants {
  width: 100%;
  margin-top: 10px;
}

.modal-variants > strong {
  display: block;
  margin-bottom: 8px;
}

.variant-info-row {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 8px;
  padding: 9px 0;
  border-bottom: 1px solid #edf1f6;
  font-size: 11px;
}

.variant-modal {
  gap: 14px;
}

.variant-modal > label {
  font-weight: 600;
  font-size: 12px;
}

.variant-modal .form-select {
  height: 45px;
}

.selected-variant-info {
  width: 100%;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.selected-variant-info > div {
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 12px;
  border-radius: 7px;
  background: #f4f7fb;
}

.selected-variant-info span {
  color: #60708e;
  font-size: 11px;
}

.variant-add-button {
  margin-top: 5px;
}

/* INVOICE PREVIEW */
.invoice-overlay {
  position: fixed;
  inset: 0;
  z-index: 2000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  overflow-y: auto;
  background: #0b1d38b8;
}

.invoice-dialog {
  width: min(850px, 100%);
  max-height: 95vh;
  overflow-y: auto;
  padding: 20px;
  border-radius: 14px;
  background: #f3f6fb;
  box-shadow: 0 20px 70px #0004;
}

.invoice-toolbar {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 15px;
}

.invoice-toolbar h3 {
  margin: 0 0 4px;
  font-size: 20px;
}

.invoice-toolbar h3 i {
  color: #1264f5;
}

.invoice-toolbar p {
  margin: 0;
  color: #64748b;
  font-size: 12px;
}

.invoice-close {
  width: 35px;
  height: 35px;
  border: 0;
  border-radius: 50%;
  background: #e5ebf3;
  color: #243b5d;
  cursor: pointer;
}

.invoice-format-control {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  margin-bottom: 15px;
  padding: 10px 12px;
  border-radius: 8px;
  background: white;
}

.invoice-format-control > span {
  font-size: 12px;
  font-weight: 700;
}

.invoice-format-control > div {
  display: flex;
  gap: 7px;
}

.invoice-format-control button {
  padding: 8px 13px;
  border: 1px solid #d8e2ef;
  border-radius: 6px;
  background: white;
  color: #334155;
  font-size: 12px;
  cursor: pointer;
}

.invoice-format-control button.active {
  border-color: #1264f5;
  background: #1264f5;
  color: white;
}

/* INVOICE PAPER */
.invoice-paper {
  width: 100%;
  max-width: 720px;
  margin: 0 auto;
  padding: 38px;
  background: white;
  color: #172033;
  border: 1px solid #e3e8ef;
  box-shadow: 0 3px 15px #10234b12;
}

.invoice-shop-header {
  text-align: center;
  padding-bottom: 16px;
  border-bottom: 2px solid #172033;
}

.invoice-shop-header h1 {
  margin: 0 0 7px;
  font-size: 27px;
  font-weight: 800;
}

.invoice-shop-header p {
  margin: 3px 0;
  font-size: 11px;
  color: #475569;
}

.invoice-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 18px 0 12px;
}

.invoice-title h2 {
  margin: 0;
  font-size: 16px;
  letter-spacing: 1px;
}

.invoice-title span {
  color: #64748b;
  font-size: 10px;
}

.invoice-meta {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px 18px;
  padding: 12px 0;
  border-top: 1px solid #e2e8f0;
  border-bottom: 1px solid #e2e8f0;
}

.invoice-meta > div {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  font-size: 11px;
}

.invoice-meta span {
  color: #64748b;
}

.invoice-meta strong {
  overflow-wrap: anywhere;
}

.invoice-items-table {
  width: 100%;
  margin-top: 18px;
  border-collapse: collapse;
  font-size: 11px;
}

.invoice-items-table th {
  padding: 10px 7px;
  text-align: left;
  color: #334155;
  background: #f1f5f9;
  border-bottom: 1px solid #cbd5e1;
}

.invoice-items-table td {
  padding: 10px 7px;
  border-bottom: 1px solid #e2e8f0;
  vertical-align: top;
}

.invoice-items-table td strong,
.invoice-items-table td small {
  display: block;
}

.invoice-items-table td small {
  margin-top: 3px;
  color: #64748b;
}

.invoice-totals {
  width: min(320px, 100%);
  margin: 18px 0 0 auto;
}

.invoice-totals > div {
  display: flex;
  justify-content: space-between;
  gap: 15px;
  padding: 6px 0;
  font-size: 11px;
}

.invoice-grand-total {
  margin: 5px 0;
  padding: 10px 0 !important;
  border-top: 1px solid #334155;
  border-bottom: 1px solid #334155;
  font-size: 14px !important;
  font-weight: 800;
}

.invoice-payment,
.invoice-status {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  margin-top: 12px;
  padding: 9px 0;
  border-bottom: 1px dashed #cbd5e1;
  font-size: 11px;
}

.invoice-footer {
  margin-top: 28px;
  padding-top: 15px;
  border-top: 1px dashed #cbd5e1;
  text-align: center;
}

.invoice-footer p {
  margin: 0 0 6px;
  font-size: 13px;
  font-weight: 700;
}

.invoice-footer small {
  color: #64748b;
  font-size: 10px;
}

.invoice-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 16px;
}

.invoice-secondary-btn,
.invoice-print-btn {
  min-height: 42px;
  padding: 0 18px;
  border-radius: 7px;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}

.invoice-secondary-btn {
  border: 1px solid #d5dfec;
  background: white;
  color: #334155;
}

.invoice-print-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  border: 1px solid #1264f5;
  background: #1264f5;
  color: white;
}

.print-only-invoice {
  display: none;
}

/* RESPONSIVE */
@media (min-width: 1500px) {
  .product-image-wrap {
    height: 145px;
  }

  .product-card {
    padding: 13px;
  }
}

@media (max-width: 1350px) {
  .workspace {
    grid-template-columns: minmax(0, 1.2fr) minmax(440px, 1fr);
  }

  .catalog-tools {
    grid-template-columns: minmax(0, 1fr) 150px 150px;
  }

  .product-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .product-image-wrap {
    height: 145px;
  }

  .cart-panel {
    padding: 13px 10px;
  }

  .cart-table {
    font-size: 11px;
  }

  .cart-table th,
  .cart-table td {
    padding-left: 5px;
    padding-right: 5px;
  }
}

@media (max-width: 1000px) {
  .workspace {
    grid-template-columns: 1fr;
  }

  .product-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 700px) {
  .topbar {
    min-height: 64px;
    padding: 10px 15px;
    flex-wrap: wrap;
    gap: 10px;
  }

  .brand-icon {
    font-size: 26px;
    width: 32px;
  }

  .brand h5 {
    font-size: 17px;
  }

  .brand small {
    font-size: 10px;
  }

  .top-actions {
    gap: 8px;
  }

  .admin-avatar {
    width: 32px;
    height: 32px;
    font-size: 20px;
  }

  .admin-button {
    gap: 5px;
    font-size: 12px;
  }

  .page-content {
    padding: 18px 10px;
  }

  .page-heading {
    align-items: flex-start;
    flex-direction: column;
  }

  .heading-icon {
    width: 48px;
    height: 48px;
    font-size: 24px;
  }

  .page-heading h1 {
    font-size: 23px;
  }

  .heading-right {
    width: 100%;
    justify-content: space-between;
    gap: 8px;
  }

  .date-box {
    padding: 10px;
    font-size: 11px;
  }

  .new-sale {
    min-width: 0;
    padding: 11px 13px;
  }

  .catalog-panel {
    padding: 10px;
  }

  .catalog-tools {
    grid-template-columns: 1fr;
    gap: 9px;
    margin-bottom: 12px;
  }

  .search-box,
  .category-select {
    height: 43px;
  }

  .product-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 9px;
  }

  .product-card {
    padding: 8px;
  }

  .product-image-wrap {
    height: 105px;
  }

  .product-info h3 {
    font-size: 13px;
  }

  .product-price {
    font-size: 14px;
    margin: 9px 0 7px;
  }

  .add-button {
    margin-top: 11px;
    font-size: 11px;
  }

  .cart-panel {
    padding: 11px 8px;
  }

  .cart-title-row h2 {
    font-size: 15px;
  }

  .cart-table {
    min-width: 520px;
  }

  .totals-box {
    padding: 12px 9px 0;
  }

  .discount-row {
    grid-template-columns: 60px minmax(0, 1fr) auto;
    gap: 5px;
  }

  .discount-input button {
    padding: 0 8px;
  }

  .payment-options {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .complete-sale {
    margin-top: 18px;
  }

  .invoice-dialog {
    padding: 12px;
  }

  .invoice-paper {
    padding: 18px 12px;
  }

  .invoice-meta {
    grid-template-columns: 1fr;
  }

  .invoice-items-table {
    font-size: 9px;
  }

  .invoice-items-table th,
  .invoice-items-table td {
    padding: 7px 4px;
  }

  .invoice-format-control {
    align-items: flex-start;
    flex-direction: column;
  }
}

/* PRINT */
@media print {
  @page {
    size: A4;
    margin: 12mm;
  }

  body {
    margin: 0 !important;
    padding: 0 !important;
    background: #fff !important;
  }

  body * {
    visibility: hidden !important;
  }

  .print-only-invoice,
  .print-only-invoice * {
    visibility: visible !important;
  }

  .print-only-invoice {
    display: block !important;
    position: absolute !important;
    inset: 0 auto auto 0 !important;
    width: 100% !important;
    margin: 0 !important;
    padding: 0 !important;
    background: white !important;
  }

  .print-only-invoice .invoice-paper {
    display: block !important;
    width: 100% !important;
    max-width: none !important;
    margin: 0 !important;
    padding: 0 !important;
    border: 0 !important;
    box-shadow: none !important;
  }

  .invoice-paper.thermal {
    width: 72mm !important;
    max-width: 72mm !important;
    margin: 0 auto !important;
    padding: 2mm !important;
    font-size: 10px !important;
  }

  .invoice-paper.thermal .invoice-shop-header h1 {
    font-size: 17px;
  }

  .invoice-paper.thermal .invoice-shop-header p,
  .invoice-paper.thermal .invoice-meta > div,
  .invoice-paper.thermal .invoice-items-table,
  .invoice-paper.thermal .invoice-totals > div,
  .invoice-paper.thermal .invoice-payment,
  .invoice-paper.thermal .invoice-status {
    font-size: 9px;
  }

  .invoice-paper.thermal .invoice-meta {
    grid-template-columns: 1fr;
  }

  .invoice-paper.thermal .invoice-items-table th,
  .invoice-paper.thermal .invoice-items-table td {
    padding: 5px 2px;
  }

  .invoice-paper.thermal .invoice-title h2 {
    font-size: 12px;
  }

  .invoice-paper.thermal .invoice-footer p {
    font-size: 11px;
  }

  .invoice-items-table tr,
  .invoice-totals,
  .invoice-payment,
  .invoice-status {
    break-inside: avoid;
  }
}
.cart-price-input {
  width: 110px;
  min-width: 90px;
  padding: 7px 8px;
  border: 1px solid #dce3ed;
  border-radius: 7px;
  background: #fff;
  color: #1e293b;
  font-size: 13px;
  font-weight: 600;
  text-align: right;
  outline: none;
}

.cart-price-input:focus {
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.10);
}
/* BARCODE SCANNER */

.search-box {
  gap: 10px;
}

.scanner-trigger {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 35px;
  padding: 0 11px;
  border: 1px solid #1264f5;
  border-radius: 6px;
  background: #1264f5;
  color: #fff;
  font: inherit;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}

.scanner-trigger:hover {
  background: #0753d6;
}

.scanner-trigger i {
  font-size: 17px;
}

.scanner-modal {
  position: relative;
  width: min(480px, 100%);
  max-height: 90vh;
  overflow-y: auto;
  padding: 25px;
  border-radius: 14px;
  background: #fff;
  box-shadow: 0 18px 60px #0003;
}

.scanner-modal h3 {
  margin: 0 0 8px;
  font-size: 21px;
}

.scanner-modal h3 i {
  color: #1264f5;
}

.scanner-modal > p {
  margin: 0 0 18px;
  color: #60708e;
  font-size: 13px;
}

#barcode-reader {
  width: 100%;
  overflow: hidden;
  border: 1px solid #dce5f0;
  border-radius: 9px;
}

#barcode-reader video {
  width: 100% !important;
  border-radius: 8px;
}

#barcode-reader button {
  margin: 8px;
  padding: 8px 12px;
  border: 1px solid #1264f5;
  border-radius: 6px;
  background: #1264f5;
  color: #fff;
  cursor: pointer;
}

#barcode-reader select {
  max-width: 100%;
  padding: 7px;
  border: 1px solid #dce5f0;
  border-radius: 6px;
}

.scanner-status {
  margin-top: 14px;
  padding: 11px;
  border-radius: 7px;
  background: #e8f8ee;
  color: #16703a;
  font-size: 12px;
  overflow-wrap: anywhere;
}

.scanner-status-error {
  background: #fff0f0;
  color: #c62828;
}

.scanner-close-button {
  margin-top: 15px;
}

@media (max-width: 700px) {
  .scanner-trigger {
    padding: 0 9px;
  }

  .scanner-trigger span {
    display: none;
  }

  .scanner-modal {
    padding: 20px 14px;
  }
}
/* SELECT CUSTOMER CARD */
.customer-select-area {
  width: 100%;
  padding: 14px;
  border: 1px solid #dce5f0;
  border-radius: 8px;
  background: #fbfcfe;
}

.customer-select-area h4,
.customer-select-area h5 {
  margin: 0 0 12px;
  color: #354b6c;
  font-size: 13px;
  font-weight: 700;
}

/* SEARCH CUSTOMER */
.customer-select-area .customer-search {
  position: relative;
  margin-bottom: 12px;
}

.customer-select-area .customer-search input {
  width: 100%;
  height: 42px;
  padding: 0 12px 0 38px;
  border: 1px solid #d5dfec;
  border-radius: 7px;
  background: #fff;
  color: #10234b;
  font-size: 13px;
  outline: none;
  transition: all 0.2s ease;
}

.customer-select-area .customer-search input:focus {
  border-color: #5590ff;
  box-shadow: 0 0 0 3px #1264f512;
}

.customer-select-area .customer-search input::placeholder {
  color: #9aa8bb;
}

.customer-select-area .customer-search i {
  position: absolute;
  top: 50%;
  left: 13px;
  transform: translateY(-50%);
  color: #71839c;
  font-size: 15px;
  pointer-events: none;
}

/* CUSTOMER LIST */
.customer-select-area .customer-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 230px;
  overflow-y: auto;
}

.customer-select-area .customer-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 11px 12px;
  border: 1px solid #e1e8f1;
  border-radius: 7px;
  background: #fff;
  cursor: pointer;
  transition: all 0.2s ease;
}

.customer-select-area .customer-item:hover {
  border-color: #8bb5ff;
  background: #f4f8ff;
}

.customer-select-area .customer-item.selected {
  border-color: #1264f5;
  background: #eaf3ff;
}

.customer-select-area .customer-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.customer-select-area .customer-name {
  color: #10234b;
  font-size: 13px;
  font-weight: 700;
}

.customer-select-area .customer-phone {
  color: #718096;
  font-size: 11px;
}

.customer-select-area .customer-status {
  flex-shrink: 0;
  padding: 4px 9px;
  border-radius: 20px;
  background: #eaf3ff;
  color: #1264f5;
  font-size: 10px;
  font-weight: 600;
}

/* WALK-IN CUSTOMER */
.customer-select-area .walk-in-customer {
  border-color: #dce5f0;
}

/* EMPTY SEARCH RESULT */
.customer-select-area .no-customer {
  padding: 15px;
  color: #718096;
  font-size: 12px;
  text-align: center;
}

/* SCROLLBAR */
.customer-select-area .customer-list::-webkit-scrollbar {
  width: 5px;
}

.customer-select-area .customer-list::-webkit-scrollbar-thumb {
  border-radius: 10px;
  background: #cbd5e1;
}
/* SELECT CUSTOMER */
.customer-select-area {
  width: 100%;
  padding: 16px;
  border: 1px solid #dce5f0;
  border-radius: 9px;
  background: #fbfcfe;
  position: relative;
}

/* FIELD LABEL */
.customer-field-label {
  display: block;
  margin-bottom: 8px;
  color: #354b6c;
  font-size: 12px;
  font-weight: 700;
}

/* SEARCH INPUT */
.customer-search-wrapper {
  position: relative;
  width: 100%;
  margin-bottom: 13px;
}

.customer-search-wrapper .search-icon {
  position: absolute;
  left: 13px;
  top: 50%;
  transform: translateY(-50%);
  color: #8292a8;
  font-size: 15px;
  pointer-events: none;
}

.customer-search-wrapper input {
  width: 100%;
  height: 44px;
  padding: 0 40px 0 39px;
  border: 1px solid #d5dfec;
  border-radius: 7px;
  background: #fff;
  color: #10234b;
  font-family: inherit;
  font-size: 12px;
  outline: none;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.customer-search-wrapper input:focus {
  border-color: #5590ff;
  box-shadow: 0 0 0 3px rgba(18, 100, 245, 0.08);
}

.customer-search-wrapper input::placeholder {
  color: #9aa8bb;
}

.clear-search-btn {
  position: absolute;
  right: 10px;
  top: 50%;
  transform: translateY(-50%);
  width: 25px;
  height: 25px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: transparent;
  color: #8292a8;
  cursor: pointer;
}

/* SELECTED CUSTOMER */
.selected-customer-info {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 11px 12px;
  margin-bottom: 12px;
  border: 1px solid #b9d3ff;
  border-radius: 8px;
  background: #eff6ff;
}

.selected-customer-icon {
  width: 37px;
  height: 37px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  background: #dbeafe;
  color: #1264f5;
  font-size: 17px;
}

.selected-customer-details {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.selected-customer-details strong {
  color: #18345b;
  font-size: 12px;
  font-weight: 700;
  overflow-wrap: anywhere;
}

.selected-customer-details small {
  color: #71839c;
  font-size: 11px;
}

.selected-label {
  flex-shrink: 0;
  padding: 5px 9px;
  border-radius: 20px;
  background: #dbeafe;
  color: #1264f5;
  font-size: 10px;
  font-weight: 700;
}

/* CUSTOMER DROPDOWN */
.customer-dropdown {
  display: flex;
  flex-direction: column;
  gap: 7px;
  width: 100%;
  max-height: 230px;
  padding: 8px;
  overflow-y: auto;
  border: 1px solid #e0e7f0;
  border-radius: 8px;
  background: #fff;
  box-shadow: 0 4px 12px rgba(15, 35, 70, 0.04);
}

.customer-option {
  width: 100%;
  min-height: 57px;
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 9px 10px;
  border: 1px solid transparent;
  border-radius: 7px;
  background: #fff;
  text-align: left;
  cursor: pointer;
  transition: background 0.2s, border-color 0.2s;
}

.customer-option:hover {
  border-color: #d6e5ff;
  background: #f5f8ff;
}

.customer-option.selected {
  border-color: #b9d3ff;
  background: #eff6ff;
}

.customer-option-icon {
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  background: #f0f3f8;
  color: #64748b;
  font-size: 16px;
}

.customer-option.selected .customer-option-icon {
  background: #dbeafe;
  color: #1264f5;
}

.customer-option-details {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.customer-option-details strong {
  color: #263b5a;
  font-size: 12px;
  font-weight: 700;
  overflow-wrap: anywhere;
}

.customer-option-details small {
  color: #8795a9;
  font-size: 10px;
  line-height: 1.4;
}

.option-check {
  flex-shrink: 0;
  color: #1264f5;
  font-size: 16px;
}

/* WALK-IN OPTION */
.walk-in-option {
  background: #fafcff;
}

.walk-in-icon {
  background: #e9f2ff;
  color: #1264f5;
}

/* DIVIDER */
.customer-dropdown-divider {
  height: 1px;
  flex-shrink: 0;
  margin: 2px 3px;
  background: #e9edf3;
}

/* EMPTY RESULT */
.customer-no-result {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 7px;
  padding: 22px 10px;
  color: #94a3b8;
  font-size: 12px;
}

.customer-no-result i {
  font-size: 23px;
}

/* DROPDOWN SCROLLBAR */
.customer-dropdown::-webkit-scrollbar {
  width: 5px;
}

.customer-dropdown::-webkit-scrollbar-thumb {
  border-radius: 10px;
  background: #cbd5e1;
}

.customer-dropdown::-webkit-scrollbar-track {
  background: transparent;
}

/* MOBILE */
@media (max-width: 480px) {
  .customer-select-area {
    padding: 12px;
  }

  .selected-customer-info {
    gap: 8px;
    padding: 9px;
  }

  .selected-label {
    padding: 4px 7px;
    font-size: 9px;
  }

  .customer-option {
    gap: 8px;
    padding: 8px;
  }
}
</style>