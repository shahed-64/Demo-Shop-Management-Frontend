
<template>
  <div class="page-with-sidebar-layout">
    <SidebarMenuView />

    <div class="layout">
      <div class="product-page container-fluid py-4 px-3 px-lg-4">

        <!-- Topbar -->
        <div class="topbar d-flex justify-content-between align-items-center mb-4">
          <div>
            <h5 class="mb-1 fw-bold">All Products</h5>
            <small class="text-muted">Manage your shop products and inventory</small>
          </div>

          <div class="d-flex align-items-center gap-3">
            <span class="connection-status">
              <i class="bi bi-wifi"></i> Online
            </span>
            <div class="admin-profile">
              <i class="bi bi-person-circle"></i>
              <span>Admin</span>
            </div>
          </div>
        </div>

        <!-- Heading -->
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
          <div>
            <h3 class="fw-bold mb-1">Product Inventory</h3>
            <p class="text-muted mb-0">View, search and manage all your products.</p>
          </div>

          <button class="btn btn-primary add-btn" @click="goToAddProduct">
            <i class="bi bi-plus-lg me-2"></i>
            Add New Product
          </button>
        </div>

        <!-- Summary Cards -->
        <div class="row g-3 mb-4">
          <div class="col-xl-3 col-md-6">
            <div class="summary-card">
              <div class="summary-icon blue"><i class="bi bi-box-seam"></i></div>
              <div>
                <p>Total Products</p>
                <h4>{{ stats.totalProducts }}</h4>
              </div>
            </div>
          </div>

          <div class="col-xl-3 col-md-6">
            <div class="summary-card">
              <div class="summary-icon green"><i class="bi bi-boxes"></i></div>
              <div>
                <p>Total Stock</p>
                <h4>{{ formatNumber(stats.totalStock) }}</h4>
              </div>
            </div>
          </div>

          <div class="col-xl-3 col-md-6">
            <div class="summary-card">
              <div class="summary-icon orange"><i class="bi bi-currency-dollar"></i></div>
              <div>
                <p>Purchase Value</p>
                <h4>৳{{ formatNumber(stats.purchaseValue) }}</h4>
              </div>
            </div>
          </div>

          <div class="col-xl-3 col-md-6">
            <div class="summary-card">
              <div class="summary-icon purple"><i class="bi bi-graph-up-arrow"></i></div>
              <div>
                <p>Sale Value</p>
                <h4>৳{{ formatNumber(stats.saleValue) }}</h4>
              </div>
            </div>
          </div>
        </div>

        <!-- Category Tabs -->
        <div class="category-tabs mb-4">
          <button
            v-for="category in categories"
            :key="category.value"
            :class="{ active: activeCategory === category.value }"
            @click="activeCategory = category.value"
          >
            {{ category.label }}
            <span>{{ categoryCount(category.value) }}</span>
          </button>
        </div>

        <!-- Filters -->
        <div class="filter-card mb-4">
          <div class="row g-3 align-items-center">
            <div class="col-lg-5 col-md-12">
              <div class="search-box">
                <i class="bi bi-search"></i>
                <input
                  v-model="search"
                  type="text"
                  placeholder="Search product name, SKU, barcode, brand..."
                />
                <button v-if="search" @click="search = ''">
                  <i class="bi bi-x-lg"></i>
                </button>
              </div>
            </div>

            <div class="col-lg-2 col-md-4">
              <select v-model="subcategoryFilter" class="form-select">
                <option value="">All Subcategories</option>
                <option
                  v-for="subcategory in subcategories"
                  :key="subcategory.id"
                  :value="String(subcategory.id)"
                >
                  {{ subcategory.name }}
                </option>
              </select>
            </div>

            <div class="col-lg-2 col-md-4">
              <select v-model="stockFilter" class="form-select">
                <option value="">All Stock Status</option>
                <option value="in_stock">In Stock</option>
                <option value="low_stock">Low Stock</option>
                <option value="out_of_stock">Out of Stock</option>
              </select>
            </div>

            <div class="col-lg-3 col-md-4">
              <div class="view-toggle">
                <button
                  :class="{ active: viewMode === 'grid' }"
                  @click="viewMode = 'grid'"
                  title="Grid View"
                >
                  <i class="bi bi-grid"></i>
                </button>
                <button
                  :class="{ active: viewMode === 'list' }"
                  @click="viewMode = 'list'"
                  title="List View"
                >
                  <i class="bi bi-list-ul"></i>
                </button>
                <button class="refresh-btn" @click="loadProducts" :disabled="loading">
                  <i class="bi bi-arrow-clockwise" :class="{ spinning: loading }"></i>
                  Refresh
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Loading -->
        <div v-if="loading" class="loading-state">
          <div class="spinner-border text-primary"></div>
          <p>Loading products...</p>
        </div>

        <!-- Error -->
        <div v-else-if="errorMessage" class="alert alert-danger">
          <i class="bi bi-exclamation-triangle me-2"></i>
          {{ errorMessage }}
          <button class="btn btn-sm btn-outline-danger ms-3" @click="loadProducts">
            Try Again
          </button>
        </div>

        <template v-else>

          <!-- Grid View -->
          <div v-if="viewMode === 'grid'" class="row g-4">
            <div
              v-for="product in paginatedProducts"
              :key="product.id"
              class="col-xl-3 col-lg-4 col-md-6"
            >
              <div class="product-card">
                <div class="product-image">
                  <img
                    v-if="product.image"
                    :src="product.image"
                    :alt="product.name"
                    @error="handleImageError"
                  />
                  <div v-else class="image-placeholder">
                    <i class="bi bi-box-seam"></i>
                  </div>

                  <span class="stock-badge" :class="stockClass(product)">
                    {{ stockLabel(product) }}
                  </span>

                  <span v-if="product.variants.length" class="variant-badge">
                    {{ product.variants.length }} Variants
                  </span>
                </div>

                <div class="product-info">
                  <div class="d-flex justify-content-between align-items-start gap-2">
                    <div class="flex-grow-1">
                      <span class="product-category">{{ product.category }}</span>
                      <h6 class="product-name">{{ product.name }}</h6>
                      <small class="text-muted">{{ product.brand }}</small>
                    </div>
                    <span class="active-dot" :class="{ inactive: !product.is_active }"></span>
                  </div>

                  <div class="product-meta mt-3">
                    <div>
                      <small>SKU</small>
                      <strong>{{ product.sku || '—' }}</strong>
                    </div>
                    <div>
                      <small>Stock</small>
                      <strong>{{ formatNumber(product.stock) }} {{ product.unit }}</strong>
                    </div>
                  </div>

                  <div class="price-area">
                    <div>
                      <small>Purchase Price</small>
                      <strong>৳{{ formatNumber(product.purchase_price) }}</strong>
                    </div>
                    <div>
                      <small>Sale Price</small>
                      <strong class="sale-price">৳{{ formatNumber(product.sale_price) }}</strong>
                    </div>
                  </div>

                  <div class="product-actions">
                    <button class="btn-view" @click="viewProduct(product)">
                      <i class="bi bi-eye"></i> View
                    </button>
                    <button class="btn-edit" @click="editProduct(product)">
                      <i class="bi bi-pencil"></i> Edit
                    </button>
                    <button class="btn-delete" @click="confirmDelete(product)">
                      <i class="bi bi-trash"></i>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div v-if="!filteredProducts.length" class="empty-state">
              <i class="bi bi-inbox"></i>
              <h5>No Products Found</h5>
              <p>Try changing your search or filter.</p>
            </div>
          </div>

          <!-- List View -->
          <div v-else class="table-responsive product-table-wrapper">
            <table class="table product-table align-middle">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>SKU / Barcode</th>
                  <th>Category</th>
                  <th>Variants</th>
                  <th>Purchase</th>
                  <th>Sale Price</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th class="text-end">Action</th>
                </tr>
              </thead>

              <tbody>
                <tr v-for="product in paginatedProducts" :key="product.id">
                  <td>
                    <div class="d-flex align-items-center gap-3">
                      <img
                        v-if="product.image"
                        :src="product.image"
                        class="table-product-image"
                        @error="handleImageError"
                      />
                      <div v-else class="table-placeholder">
                        <i class="bi bi-box"></i>
                      </div>
                      <div>
                        <strong>{{ product.name }}</strong>
                        <small class="d-block text-muted">{{ product.brand }}</small>
                      </div>
                    </div>
                  </td>

                  <td>
                    <strong>{{ product.sku || '—' }}</strong>
                    <small class="d-block text-muted">{{ product.barcode || '—' }}</small>
                  </td>

                  <td>
                    <span class="category-pill">{{ product.category }}</span>
                    <small class="d-block text-muted">{{ product.subcategory }}</small>
                  </td>

                  <td>{{ product.variants.length }}</td>
                  <td>৳{{ formatNumber(product.purchase_price) }}</td>
                  <td class="fw-bold text-success">৳{{ formatNumber(product.sale_price) }}</td>
                  <td>{{ formatNumber(product.stock) }} {{ product.unit }}</td>

                  <td>
                    <span class="stock-badge" :class="stockClass(product)">
                      {{ stockLabel(product) }}
                    </span>
                  </td>

                  <td>
                    <div class="table-actions">
                      <button @click="viewProduct(product)" title="View">
                        <i class="bi bi-eye"></i>
                      </button>
                      <button @click="editProduct(product)" title="Edit">
                        <i class="bi bi-pencil"></i>
                      </button>
                      <button class="delete-action" @click="confirmDelete(product)" title="Delete">
                        <i class="bi bi-trash"></i>
                      </button>
                    </div>
                  </td>
                </tr>

                <tr v-if="!filteredProducts.length">
                  <td colspan="9" class="text-center py-5 text-muted">
                    No products found.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Pagination -->
          <div v-if="filteredProducts.length" class="pagination-area">
            <span>
              Showing {{ paginationStart }}–{{ paginationEnd }}
              of {{ filteredProducts.length }} products
            </span>

            <div class="pagination-buttons">
              <button :disabled="currentPage === 1" @click="currentPage--">
                <i class="bi bi-chevron-left"></i>
              </button>

              <button
                v-for="page in pageNumbers"
                :key="page"
                :class="{ active: currentPage === page }"
                @click="currentPage = page"
              >
                {{ page }}
              </button>

              <button :disabled="currentPage >= totalPages" @click="currentPage++">
                <i class="bi bi-chevron-right"></i>
              </button>
            </div>
          </div>
        </template>
      </div>
    </div>

    <!-- Product Modal -->
    <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
      <div class="product-modal" :class="{ 'edit-mode': modalMode === 'edit' }">

        <div class="modal-header">
          <div>
            <h5>{{ modalMode === 'edit' ? 'Edit Product' : 'Product Details' }}</h5>
            <small>{{ selectedProduct?.name }}</small>
          </div>
          <button class="close-btn" @click="closeModal">
            <i class="bi bi-x-lg"></i>
          </button>
        </div>

        <!-- VIEW MODAL -->
        <div v-if="modalMode === 'view' && selectedProduct" class="modal-body">

          <div class="detail-product-header">
            <img
              v-if="selectedProduct.image"
              :src="selectedProduct.image"
              @error="handleImageError"
            />
            <div v-else class="detail-placeholder">
              <i class="bi bi-box-seam"></i>
            </div>

            <div>
              <h5>{{ selectedProduct.name }}</h5>
              <p>{{ selectedProduct.brand }} · {{ selectedProduct.category }}</p>
              <span class="stock-badge" :class="stockClass(selectedProduct)">
                {{ stockLabel(selectedProduct) }}
              </span>
            </div>
          </div>

          <div class="detail-grid">
            <div><small>SKU</small><strong>{{ selectedProduct.sku || '—' }}</strong></div>
            <div><small>Barcode</small><strong>{{ selectedProduct.barcode || '—' }}</strong></div>
            <div><small>Subcategory</small><strong>{{ selectedProduct.subcategory || '—' }}</strong></div>
            <div><small>Unit</small><strong>{{ selectedProduct.unit || '—' }}</strong></div>
            <div><small>Purchase Price</small><strong>৳{{ formatNumber(selectedProduct.purchase_price) }}</strong></div>
            <div><small>Sale Price</small><strong>৳{{ formatNumber(selectedProduct.sale_price) }}</strong></div>
            <div><small>Stock</small><strong>{{ formatNumber(selectedProduct.stock) }}</strong></div>
            <div><small>Reorder Level</small><strong>{{ formatNumber(selectedProduct.reorder_level) }}</strong></div>
          </div>

          <div v-if="selectedProduct.variants.length" class="variant-section">
            <h6>Product Variants ({{ selectedProduct.variants.length }})</h6>

            <div class="table-responsive">
              <table class="table table-sm variant-table">
                <thead>
                  <tr>
                    <th>Size</th>
                    <th>Color</th>
                    <th>SKU</th>
                    <th>Purchase</th>
                    <th>Sale</th>
                    <th>Stock</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="variant in selectedProduct.variants" :key="variant.id">
                    <td>{{ variant.size || '—' }}</td>
                    <td>{{ variant.color || '—' }}</td>
                    <td>{{ variant.sku }}</td>
                    <td>৳{{ formatNumber(variant.purchase_price) }}</td>
                    <td>৳{{ formatNumber(variant.sale_price) }}</td>
                    <td>{{ formatNumber(variant.stock) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <p v-if="selectedProduct.description" class="description-text">
            {{ selectedProduct.description }}
          </p>
        </div>

        <!-- EDIT MODAL -->
        <form v-else-if="modalMode === 'edit' && editForm" @submit.prevent="saveEdit">
          <div class="modal-body">

            <div v-if="editError" class="alert alert-danger">
              {{ editError }}
            </div>

            <!-- IMAGE FIRST -->
            <div class="edit-image-section mb-4">
              <h6 class="fw-bold mb-3">Product Image</h6>

              <div class="edit-image-preview mb-3">
                <img
                  v-if="editImagePreview"
                  :src="editImagePreview"
                  alt="Product image"
                />
                <div v-else class="text-muted text-center">
                  <i class="bi bi-image display-5"></i>
                  <p class="mb-0">No image available</p>
                </div>
              </div>

              <input
                ref="editImageInput"
                type="file"
                class="form-control"
                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                @change="handleEditImageChange"
              />

              <small class="text-muted d-block mt-2">
                JPG, JPEG, PNG or WebP. Maximum 5 MB. Leave empty to keep the existing image.
              </small>

              <div v-if="editImageError" class="text-danger small mt-2">
                {{ editImageError }}
              </div>

              <div
                v-if="editSelectedImage"
                class="d-flex justify-content-between align-items-center mt-2"
              >
                <small class="text-muted">{{ editSelectedImage.name }}</small>
                <button
                  type="button"
                  class="btn btn-sm btn-outline-danger"
                  @click="clearEditImage"
                >
                  Cancel New Image
                </button>
              </div>
            </div>

            <hr class="my-4" />

            <!-- BASIC INFORMATION -->
            <h6 class="fw-bold mb-3">Basic Information</h6>

            <div class="row g-3">
              <div class="col-md-8">
                <label>Product Name *</label>
                <input v-model.trim="editForm.name" class="form-control" required maxlength="255" />
              </div>

              <div class="col-md-4">
                <label>Product Type *</label>
                <select v-model="editForm.product_type" class="form-select" required>
                  <option value="clothing">Clothing</option>
                  <option value="cosmetics">Cosmetics</option>
                  <option value="fabric">Fabric / Goj Kapor</option>
                </select>
              </div>

              <div class="col-md-6">
                <label>Category *</label>
                <select v-model="editForm.category_id" class="form-select" required>
                  <option value="">Select category</option>
                  <option v-for="item in editCategories" :key="item.id" :value="String(item.id)">
                    {{ item.name }}
                  </option>
                </select>
              </div>

              <div class="col-md-6">
                <label>Subcategory</label>
                <select
                  v-model="editForm.subcategory_id"
                  class="form-select"
                  :disabled="!editForm.category_id"
                >
                  <option value="">No subcategory</option>
                  <option
                    v-for="item in editFilteredSubcategories"
                    :key="item.id"
                    :value="String(item.id)"
                  >
                    {{ item.name }}
                  </option>
                </select>
              </div>

              <div class="col-md-4">
                <label>Brand</label>
                <select v-model="editForm.brand_id" class="form-select">
                  <option value="">No brand</option>
                  <option v-for="item in editBrands" :key="item.id" :value="String(item.id)">
                    {{ item.name }}
                  </option>
                </select>
              </div>

              <div class="col-md-4">
                <label>Unit *</label>
                <select v-model="editForm.unit_id" class="form-select" required>
                  <option value="">Select unit</option>
                  <option v-for="item in editUnits" :key="item.id" :value="String(item.id)">
                    {{ item.name }}
                  </option>
                </select>
              </div>

              <div class="col-md-4">
                <label>SKU *</label>
                <input v-model.trim="editForm.sku" class="form-control" required maxlength="100" />
              </div>

              <div class="col-md-6">
                <label>Barcode</label>
                <input v-model.trim="editForm.barcode" class="form-control" maxlength="100" />
              </div>

              <div class="col-md-6">
                <label>Rack / Shelf</label>
                <input v-model.trim="editForm.rack" class="form-control" maxlength="100" />
              </div>

              <div class="col-12">
                <label>Description</label>
                <textarea v-model.trim="editForm.description" class="form-control" rows="3"></textarea>
              </div>
            </div>

            <hr class="my-4" />

            <!-- PRICING AND STOCK -->
            <h6 class="fw-bold mb-3">Pricing & Inventory</h6>

            <div class="row g-3">
              <div class="col-md-6">
                <label>Purchase Price (৳) *</label>
                <input
                  v-model="editForm.purchase_price"
                  type="number" min="0" step="0.01"
                  class="form-control" required
                  :disabled="editForm.variants.length > 0"
                />
              </div>

              <div class="col-md-6">
                <label>Sale Price (৳) *</label>
                <input
                  v-model="editForm.sale_price"
                  type="number" min="0" step="0.01"
                  class="form-control" required
                  :disabled="editForm.variants.length > 0"
                />
              </div>

              <div class="col-md-4">
                <label>Wholesale Price (৳)</label>
                <input
                  v-model="editForm.wholesale_price"
                  type="number" min="0" step="0.01"
                  class="form-control"
                  :disabled="editForm.variants.length > 0"
                />
              </div>

              <div class="col-md-4">
                <label>Discount (৳)</label>
                <input
                  v-model="editForm.discount"
                  type="number" min="0" step="0.01"
                  class="form-control"
                  :disabled="editForm.variants.length > 0"
                />
              </div>

              <div class="col-md-4">
                <label>Stock *</label>
                <input
                  v-model="editForm.stock"
                  type="number" min="0" step="0.001"
                  class="form-control" required
                  :disabled="editForm.variants.length > 0"
                />
                <small v-if="editForm.variants.length" class="text-muted">
                  Variant stock is managed separately.
                </small>
              </div>

              <div class="col-md-6">
                <label>Reorder Level</label>
                <input v-model="editForm.reorder_level" type="number" min="0" step="0.001" class="form-control" />
              </div>

              <div class="col-md-6">
                <label>Color</label>
                <input v-model.trim="editForm.color" class="form-control" maxlength="100" />
              </div>
            </div>

            <hr class="my-4" />

            <!-- VARIANTS -->
            <div class="d-flex justify-content-between align-items-center mb-3">
              <h6 class="fw-bold mb-0">Product Variants</h6>
              <button type="button" class="btn btn-sm btn-primary" @click="addEditVariant">
                <i class="bi bi-plus-lg me-1"></i> Add Variant
              </button>
            </div>

            <div v-if="!editForm.variants.length" class="alert alert-light border">
              No variants added. Base product price and stock will be used.
            </div>

            <div
              v-for="(variant, index) in editForm.variants"
              :key="variant.localId"
              class="variant-edit-card mb-3"
            >
              <div class="d-flex justify-content-between align-items-center mb-3">
                <strong>Variant {{ index + 1 }}</strong>
                <button
                  type="button"
                  class="btn btn-sm btn-outline-danger"
                  @click="removeEditVariant(index)"
                >
                  <i class="bi bi-trash"></i>
                </button>
              </div>

              <div class="row g-2">
                <div class="col-md-6">
                  <label>Size</label>
                  <input v-model.trim="variant.size" class="form-control" maxlength="100" />
                </div>

                <div class="col-md-6">
                  <label>Color</label>
                  <input v-model.trim="variant.color" class="form-control" maxlength="100" />
                </div>

                <div class="col-md-6">
                  <label>Variant SKU *</label>
                  <input v-model.trim="variant.sku" class="form-control" required maxlength="100" />
                </div>

                <div class="col-md-6">
                  <label>Variant Barcode</label>
                  <input v-model.trim="variant.barcode" class="form-control" maxlength="100" />
                </div>

                <div class="col-md-6">
                  <label>Purchase Price *</label>
                  <input v-model="variant.purchase_price" type="number" min="0" step="0.01" class="form-control" required />
                </div>

                <div class="col-md-6">
                  <label>Sale Price *</label>
                  <input v-model="variant.sale_price" type="number" min="0" step="0.01" class="form-control" required />
                </div>

                <div class="col-md-4">
                  <label>Wholesale Price</label>
                  <input v-model="variant.wholesale_price" type="number" min="0" step="0.01" class="form-control" />
                </div>

                <div class="col-md-4">
                  <label>Discount</label>
                  <input v-model="variant.discount" type="number" min="0" step="0.01" class="form-control" />
                </div>

                <div class="col-md-4">
                  <label>Stock *</label>
                  <input v-model="variant.stock" type="number" min="0" step="0.001" class="form-control" required />
                </div>

                <div class="col-md-6">
                  <label>Reorder Level</label>
                  <input v-model="variant.reorder_level" type="number" min="0" step="0.001" class="form-control" />
                </div>

                <div class="col-md-6 d-flex align-items-end">
                  <div class="form-check form-switch mb-2">
                    <input
                      :id="`edit-variant-active-${index}`"
                      v-model="variant.is_active"
                      class="form-check-input"
                      type="checkbox"
                      role="switch"
                    />
                    <label class="form-check-label" :for="`edit-variant-active-${index}`">
                      Active Variant
                    </label>
                  </div>
                </div>
              </div>
            </div>

            <hr class="my-4" />

            <!-- CLOTHING / FABRIC -->
            <template v-if="editForm.product_type === 'clothing' || editForm.product_type === 'fabric'">
              <h6 class="fw-bold mb-3">Clothing & Fabric Details</h6>

              <div class="row g-3">
                <div class="col-md-6">
                  <label>Design / Model</label>
                  <input v-model.trim="editForm.design" class="form-control" maxlength="255" />
                </div>

                <div class="col-md-6">
                  <label>Gender</label>
                  <select v-model="editForm.gender" class="form-select">
                    <option value="">Not specified</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="unisex">Unisex</option>
                    <option value="kids">Kids</option>
                  </select>
                </div>

                <div class="col-md-6">
                  <label>Material</label>
                  <input v-model.trim="editForm.material" class="form-control" maxlength="255" />
                </div>

                <div class="col-md-6">
                  <label>Season</label>
                  <input v-model.trim="editForm.season" class="form-control" maxlength="100" />
                </div>

                <div class="col-md-6">
                  <label>Fabric Type</label>
                  <input v-model.trim="editForm.fabric_type" class="form-control" maxlength="100" />
                </div>

                <div class="col-md-6">
                  <label>Fabric Width</label>
                  <input v-model="editForm.width" type="number" min="0" step="0.01" class="form-control" />
                </div>

                <div class="col-md-6">
                  <label>GSM</label>
                  <input v-model="editForm.gsm" type="number" min="0" step="0.01" class="form-control" />
                </div>
              </div>

              <hr class="my-4" />
            </template>

            <!-- COSMETICS -->
            <template v-if="editForm.product_type === 'cosmetics'">
              <h6 class="fw-bold mb-3">Cosmetics Details</h6>

              <div class="row g-3">
                <div class="col-md-6">
                  <label>Volume / Size</label>
                  <input v-model.trim="editForm.volume" class="form-control" maxlength="100" />
                </div>

                <div class="col-md-6">
                  <label>Batch Number</label>
                  <input v-model.trim="editForm.batch_number" class="form-control" maxlength="100" />
                </div>

                <div class="col-md-6">
                  <label>Expiry Date</label>
                  <input v-model="editForm.expiry_date" type="date" class="form-control" />
                </div>
              </div>

              <hr class="my-4" />
            </template>

            <!-- STATUS -->
            <div class="form-check form-switch">
              <input
                id="edit-product-active"
                v-model="editForm.is_active"
                class="form-check-input"
                type="checkbox"
                role="switch"
              />
              <label class="form-check-label fw-semibold" for="edit-product-active">
                Active Product
              </label>
            </div>

          </div>

          <div class="modal-footer">
            <button type="button" class="btn btn-light" @click="closeModal">
              Cancel
            </button>

            <button type="submit" class="btn btn-primary" :disabled="saving || editLoadingOptions">
              <span v-if="saving" class="spinner-border spinner-border-sm me-2"></span>
              {{ saving ? 'Saving...' : 'Save Changes' }}
            </button>
          </div>
        </form>

        <div v-if="modalMode === 'view'" class="modal-footer">
          <button class="btn btn-light" @click="closeModal">Close</button>
          <button class="btn btn-primary" @click="editProduct(selectedProduct)">
            <i class="bi bi-pencil me-1"></i> Edit Product
          </button>
        </div>

      </div>
    </div>

    <!-- Toast -->
    <div v-if="toast.show" class="custom-toast" :class="toast.type">
      <i
        class="bi"
        :class="toast.type === 'success' ? 'bi-check-circle-fill' : 'bi-exclamation-circle-fill'"
      ></i>
      {{ toast.message }}
    </div>

  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import SidebarMenuView from './SidebarMenuView.vue'
import api from '../services/api'

const router = useRouter()

const products = ref([])
const subcategories = ref([])

const loading = ref(false)
const saving = ref(false)
const errorMessage = ref('')

const search = ref('')
const activeCategory = ref('all')
const subcategoryFilter = ref('')
const stockFilter = ref('')
const viewMode = ref('grid')

const currentPage = ref(1)
const perPage = ref(12)

const showModal = ref(false)
const modalMode = ref('view')
const selectedProduct = ref(null)
const editForm = ref(null)

const editCategories = ref([])
const editSubcategories = ref([])
const editBrands = ref([])
const editUnits = ref([])

const editLoadingOptions = ref(false)
const editError = ref('')
const editImageInput = ref(null)
const editSelectedImage = ref(null)
const editImagePreview = ref('')
const editImageError = ref('')

let editVariantCounter = 0
let toastTimer = null

const toast = ref({
  show: false,
  message: '',
  type: 'success'
})

const categories = [
  { label: 'All Products', value: 'all' },
  { label: 'Clothing', value: 'clothing' },
  { label: 'Cosmetics', value: 'cosmetics' },
  { label: 'Fabric', value: 'fabric' }
]

const categoryCount = value => {
  if (value === 'all') return products.value.length

  return products.value.filter(
    product => product.product_type === value
  ).length
}

const toNumber = value => {
  const number = Number(value)
  return Number.isFinite(number) ? number : 0
}

const toBoolean = value => {
  return value === true || value === 1 || value === '1'
}

const formatNumber = value => {
  return toNumber(value).toLocaleString('en-BD', {
    maximumFractionDigits: 2
  })
}

const getImageUrl = product => {
  if (product.image_url) return product.image_url

  if (!product.image_path) return ''

  if (/^https?:\/\//i.test(product.image_path)) {
    return product.image_path
  }

  const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api'
  const storageBase = apiBase.replace(/\/api\/?$/, '')

  return `${storageBase}/storage/${product.image_path.replace(/^\/+/, '')}`
}

const normalizeVariant = variant => ({
  ...variant,
  id: variant.id,
  size: variant.size || '',
  color: variant.color || '',
  sku: variant.sku || '',
  barcode: variant.barcode || '',
  purchase_price: toNumber(variant.purchase_price),
  sale_price: toNumber(variant.sale_price),
  wholesale_price: toNumber(variant.wholesale_price),
  discount: toNumber(variant.discount),
  stock: toNumber(variant.stock),
  reorder_level: toNumber(variant.reorder_level),
  is_active: variant.is_active === undefined ? true : toBoolean(variant.is_active)
})

const normalizeProduct = product => {
  const variants = Array.isArray(product.variants)
    ? product.variants.map(normalizeVariant)
    : []

  const hasVariants = variants.length > 0
  const rawStock = toNumber(product.stock)

  const totalStock = hasVariants
    ? variants.reduce((sum, variant) => sum + variant.stock, 0)
    : rawStock

  const purchaseValue = hasVariants
    ? variants.reduce(
        (sum, variant) => sum + variant.stock * variant.purchase_price,
        0
      )
    : totalStock * toNumber(product.purchase_price)

  const saleValue = hasVariants
    ? variants.reduce(
        (sum, variant) => sum + variant.stock * variant.sale_price,
        0
      )
    : totalStock * toNumber(product.sale_price)

  return {
    ...product,
    raw_stock: rawStock,
    name: product.name || '',
    sku: product.sku || '',
    barcode: product.barcode || '',
    product_type: product.product_type || '',
    category: product.category?.name || product.product_type || 'Uncategorized',
    subcategory: product.subcategory?.name || '',
    brand: product.brand?.name || 'No Brand',
    unit: product.unit?.symbol || product.unit?.name || '',
    stock: totalStock,
    purchase_price: toNumber(product.purchase_price),
    sale_price: toNumber(product.sale_price),
    wholesale_price: toNumber(product.wholesale_price),
    discount: toNumber(product.discount),
    reorder_level: toNumber(product.reorder_level),
    variants,
    image: getImageUrl(product),
    purchase_value: purchaseValue,
    sale_value: saleValue,
    is_active: product.is_active === undefined ? true : toBoolean(product.is_active)
  }
}

const loadProducts = async () => {
  loading.value = true
  errorMessage.value = ''

  try {
    let page = 1
    let lastPage = 1
    const allProducts = []

    do {
      const response = await api.get('/products', {
        params: {
          per_page: 100,
          page
        }
      })

      const payload = response.data?.data
      const pageData = Array.isArray(payload)
        ? payload
        : payload?.data || []

      allProducts.push(...pageData.map(normalizeProduct))

      lastPage = Number(payload?.last_page || 1)
      page++
    } while (page <= lastPage)

    products.value = allProducts
  } catch (error) {
    console.error('Product loading error:', error)

    errorMessage.value =
      error.response?.data?.message ||
      'Products could not be loaded. Please check your API connection.'
  } finally {
    loading.value = false
  }
}

const extractList = response => {
  const body = response?.data

  if (Array.isArray(body)) return body
  if (Array.isArray(body?.data)) return body.data
  if (Array.isArray(body?.data?.data)) return body.data.data

  return []
}

const isActiveOption = item => {
  if (item.is_active !== undefined) return toBoolean(item.is_active)
  if (item.status !== undefined) {
    return item.status === 'Active' ||
      item.status === 'active' ||
      item.status === 1 ||
      item.status === '1' ||
      item.status === true
  }

  return true
}

const loadEditOptions = async () => {
  editLoadingOptions.value = true

  try {
    const results = await Promise.allSettled([
      api.get('/product-categories'),
      api.get('/product-subcategories'),
      api.get('/brands'),
      api.get('/units')
    ])

    if (results[0].status === 'fulfilled') {
      editCategories.value = extractList(results[0].value)
        .filter(isActiveOption)
    }

    if (results[1].status === 'fulfilled') {
      editSubcategories.value = extractList(results[1].value)
        .filter(isActiveOption)

      subcategories.value = editSubcategories.value
    }

    if (results[2].status === 'fulfilled') {
      editBrands.value = extractList(results[2].value)
        .filter(isActiveOption)
    }

    if (results[3].status === 'fulfilled') {
      editUnits.value = extractList(results[3].value)
        .filter(isActiveOption)
    }

    results.forEach((result, index) => {
      if (result.status === 'rejected') {
        console.error(`Edit option loading failed at index ${index}:`, result.reason)
      }
    })
  } finally {
    editLoadingOptions.value = false
  }
}

const loadSubcategories = async () => {
  try {
    const response = await api.get('/product-subcategories')
    subcategories.value = extractList(response).filter(isActiveOption)
  } catch (error) {
    console.error('Subcategory loading error:', error)
  }
}

const editFilteredSubcategories = computed(() => {
  if (!editForm.value?.category_id) return []

  return editSubcategories.value.filter(item => {
    const parentId = item.category_id ?? item.product_category_id

    return parentId != null &&
      String(parentId) === String(editForm.value.category_id)
  })
})

const stats = computed(() => {
  const list = filteredProducts.value

  return {
    totalProducts: list.length,
    totalStock: list.reduce((sum, product) => sum + product.stock, 0),
    purchaseValue: list.reduce((sum, product) => sum + product.purchase_value, 0),
    saleValue: list.reduce((sum, product) => sum + product.sale_value, 0)
  }
})

const filteredProducts = computed(() => {
  let result = [...products.value]

  if (activeCategory.value !== 'all') {
    result = result.filter(
      product => product.product_type === activeCategory.value
    )
  }

  if (subcategoryFilter.value) {
    result = result.filter(
      product => String(product.subcategory_id) === subcategoryFilter.value
    )
  }

  if (search.value.trim()) {
    const keyword = search.value.toLowerCase().trim()

    result = result.filter(product => {
      const productFields = [
        product.name,
        product.sku,
        product.barcode,
        product.brand,
        product.category,
        product.subcategory
      ]

      const productMatches = productFields.some(field =>
        String(field || '').toLowerCase().includes(keyword)
      )

      const variantMatches = product.variants.some(variant =>
        [
          variant.sku,
          variant.barcode,
          variant.size,
          variant.color
        ].some(field =>
          String(field || '').toLowerCase().includes(keyword)
        )
      )

      return productMatches || variantMatches
    })
  }

  if (stockFilter.value) {
    result = result.filter(product => {
      const status = stockStatus(product)
      return status === stockFilter.value
    })
  }

  return result
})

const totalPages = computed(() =>
  Math.max(1, Math.ceil(filteredProducts.value.length / perPage.value))
)

const paginatedProducts = computed(() => {
  const start = (currentPage.value - 1) * perPage.value

  return filteredProducts.value.slice(start, start + perPage.value)
})

const paginationStart = computed(() => {
  if (!filteredProducts.value.length) return 0
  return (currentPage.value - 1) * perPage.value + 1
})

const paginationEnd = computed(() =>
  Math.min(
    currentPage.value * perPage.value,
    filteredProducts.value.length
  )
)

const pageNumbers = computed(() => {
  const pages = []
  const start = Math.max(1, currentPage.value - 2)
  const end = Math.min(totalPages.value, currentPage.value + 2)

  for (let page = start; page <= end; page++) {
    pages.push(page)
  }

  return pages
})

const stockStatus = product => {
  if (product.stock <= 0) return 'out_of_stock'

  const reorderLevel = product.variants.length
    ? product.variants.reduce(
        (sum, variant) => sum + variant.reorder_level,
        0
      )
    : product.reorder_level

  if (reorderLevel > 0 && product.stock <= reorderLevel) {
    return 'low_stock'
  }

  return 'in_stock'
}

const stockClass = product => {
  const status = stockStatus(product)

  return {
    'stock-in': status === 'in_stock',
    'stock-low': status === 'low_stock',
    'stock-out': status === 'out_of_stock'
  }
}

const stockLabel = product => {
  const status = stockStatus(product)

  if (status === 'out_of_stock') return 'Out of Stock'
  if (status === 'low_stock') return 'Low Stock'

  return 'In Stock'
}

const goToAddProduct = () => {
  router.push('/productAdd')
}

const viewProduct = product => {
  selectedProduct.value = product
  modalMode.value = 'view'
  showModal.value = true
}

const editDateValue = value => {
  if (!value) return ''
  return String(value).slice(0, 10)
}

const editEmptyVariant = () => {
  editVariantCounter++

  return {
    localId: `new-${editVariantCounter}`,
    id: null,
    size: '',
    color: '',
    sku: '',
    barcode: '',
    purchase_price: '0',
    sale_price: '0',
    wholesale_price: '',
    discount: '0',
    stock: '0',
    reorder_level: '0',
    is_active: true
  }
}

const addEditVariant = () => {
  if (!editForm.value) return
  editForm.value.variants.push(editEmptyVariant())
}

const removeEditVariant = index => {
  if (!editForm.value) return
  editForm.value.variants.splice(index, 1)
}

const editProduct = async product => {
  if (!product) return

  selectedProduct.value = product
  editError.value = ''
  editImageError.value = ''
  editSelectedImage.value = null

  if (editImagePreview.value.startsWith('blob:')) {
    URL.revokeObjectURL(editImagePreview.value)
  }

  editImagePreview.value = product.image || ''

  editForm.value = {
    id: product.id,
    name: product.name || '',
    product_type: product.product_type || 'clothing',
    category_id: product.category_id != null ? String(product.category_id) : '',
    subcategory_id: product.subcategory_id != null ? String(product.subcategory_id) : '',
    brand_id: product.brand_id != null ? String(product.brand_id) : '',
    unit_id: product.unit_id != null ? String(product.unit_id) : '',
    sku: product.sku || '',
    barcode: product.barcode || '',
    description: product.description || '',
    purchase_price: String(product.purchase_price ?? 0),
    sale_price: String(product.sale_price ?? 0),
    wholesale_price: String(product.wholesale_price ?? ''),
    discount: String(product.discount ?? 0),
    stock: String(product.raw_stock ?? product.stock ?? 0),
    reorder_level: String(product.reorder_level ?? 0),
    rack: product.rack || '',
    design: product.design || '',
    gender: product.gender || '',
    season: product.season || '',
    material: product.material || '',
    volume: product.volume || '',
    color: product.color || '',
    batch_number: product.batch_number || '',
    expiry_date: editDateValue(product.expiry_date),
    fabric_type: product.fabric_type || '',
    width: String(product.width ?? ''),
    gsm: String(product.gsm ?? ''),
    is_active: product.is_active === undefined ? true : toBoolean(product.is_active),
    variants: product.variants.map((variant, index) => ({
      ...variant,
      localId: variant.id || `existing-${index}`,
      purchase_price: String(variant.purchase_price ?? 0),
      sale_price: String(variant.sale_price ?? 0),
      wholesale_price: String(variant.wholesale_price ?? ''),
      discount: String(variant.discount ?? 0),
      stock: String(variant.stock ?? 0),
      reorder_level: String(variant.reorder_level ?? 0),
      is_active: variant.is_active === undefined ? true : toBoolean(variant.is_active)
    }))
  }

  modalMode.value = 'edit'
  showModal.value = true

  await loadEditOptions()
}

const handleEditImageChange = event => {
  const file = event.target.files?.[0]

  editImageError.value = ''

  if (!file) return

  const extension = file.name.split('.').pop()?.toLowerCase()
  const allowedExtensions = ['jpg', 'jpeg', 'png', 'webp']
  const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp']

  if (
    !allowedExtensions.includes(extension) ||
    !allowedMimeTypes.includes(file.type)
  ) {
    editImageError.value = 'Select a valid JPG, JPEG, PNG or WebP image.'
    event.target.value = ''
    return
  }

  if (file.size > 5 * 1024 * 1024) {
    editImageError.value = 'Image size cannot exceed 5 MB.'
    event.target.value = ''
    return
  }

  editSelectedImage.value = file

  if (editImagePreview.value.startsWith('blob:')) {
    URL.revokeObjectURL(editImagePreview.value)
  }

  editImagePreview.value = URL.createObjectURL(file)
}

const clearEditImage = () => {
  editSelectedImage.value = null
  editImageError.value = ''

  if (editImageInput.value) {
    editImageInput.value.value = ''
  }

  if (editImagePreview.value.startsWith('blob:')) {
    URL.revokeObjectURL(editImagePreview.value)
  }

  editImagePreview.value = selectedProduct.value?.image || ''
}

const saveEdit = async () => {
  if (!editForm.value) return

  const form = editForm.value
  editError.value = ''

  if (!form.name.trim() || !form.sku.trim()) {
    editError.value = 'Product name and SKU are required.'
    return
  }

  if (!form.category_id || !form.unit_id) {
    editError.value = 'Please select a category and unit.'
    return
  }

  if (!['clothing', 'cosmetics', 'fabric'].includes(form.product_type)) {
    editError.value = 'Please select a valid product type.'
    return
  }

  if (Number(form.discount || 0) > Number(form.sale_price || 0)) {
    editError.value = 'Product discount cannot exceed sale price.'
    return
  }

  for (let index = 0; index < form.variants.length; index++) {
    const variant = form.variants[index]

    if (!variant.size?.trim() && !variant.color?.trim()) {
      editError.value = `Variant ${index + 1}: Enter at least a Size or Color.`
      return
    }

    if (!variant.sku?.trim()) {
      editError.value = `Variant ${index + 1}: SKU is required.`
      return
    }

    for (const field of ['purchase_price', 'sale_price', 'stock']) {
      if (
        variant[field] === '' ||
        !Number.isFinite(Number(variant[field])) ||
        Number(variant[field]) < 0
      ) {
        editError.value = `Variant ${index + 1}: Enter valid prices and stock.`
        return
      }
    }

    if (Number(variant.discount || 0) > Number(variant.sale_price || 0)) {
      editError.value = `Variant ${index + 1}: Discount cannot exceed sale price.`
      return
    }
  }

  if (form.subcategory_id) {
    const valid = editFilteredSubcategories.value.some(
      item => String(item.id) === String(form.subcategory_id)
    )

    if (!valid) {
      editError.value = 'Selected subcategory does not belong to this category.'
      return
    }
  }

  saving.value = true

  try {
    const payload = new FormData()

    const fields = [
      'name',
      'product_type',
      'category_id',
      'subcategory_id',
      'brand_id',
      'unit_id',
      'sku',
      'barcode',
      'description',
      'purchase_price',
      'sale_price',
      'wholesale_price',
      'discount',
      'stock',
      'reorder_level',
      'rack',
      'design',
      'gender',
      'season',
      'material',
      'volume',
      'color',
      'batch_number',
      'expiry_date',
      'fabric_type',
      'width',
      'gsm'
    ]

    fields.forEach(key => {
      const value = form[key]

      payload.append(
        key,
        value === null || value === undefined ? '' : String(value)
      )
    })

    payload.append('is_active', form.is_active ? '1' : '0')
    payload.append('_method', 'PUT')

    if (editSelectedImage.value) {
      payload.append('image', editSelectedImage.value, editSelectedImage.value.name)
    }

    form.variants.forEach((variant, index) => {
      const variantFields = [
        'id',
        'size',
        'color',
        'sku',
        'barcode',
        'purchase_price',
        'sale_price',
        'wholesale_price',
        'discount',
        'stock',
        'reorder_level'
      ]

      variantFields.forEach(key => {
        const value = variant[key]

        if (value !== null && value !== undefined) {
          payload.append(`variants[${index}][${key}]`, String(value))
        }
      })

      payload.append(
        `variants[${index}][is_active]`,
        variant.is_active ? '1' : '0'
      )
    })

    await api.post(`/products/${form.id}`, payload)

    await loadProducts()

    showToast('Product updated successfully.', 'success')
    closeModal()

  } catch (error) {
    console.error('Product update error:', error.response?.data || error)

    const errors = error.response?.data?.errors
    const firstError = errors ? Object.values(errors).flat()[0] : null

    editError.value =
      firstError ||
      error.response?.data?.message ||
      'Product update failed. Please try again.'

    showToast(editError.value, 'error')

  } finally {
    saving.value = false
  }
}

const confirmDelete = async product => {
  if (!product) return

  const confirmed = window.confirm(
    `Are you sure you want to delete "${product.name}"?`
  )

  if (!confirmed) return

  try {
    await api.delete(`/products/${product.id}`)

    products.value = products.value.filter(
      item => item.id !== product.id
    )

    showToast('Product deleted successfully.', 'success')
  } catch (error) {
    console.error('Product delete error:', error)

    showToast(
      error.response?.data?.message || 'Product could not be deleted.',
      'error'
    )
  }
}

const closeModal = () => {
  showModal.value = false
  selectedProduct.value = null
  editForm.value = null
  editError.value = ''
  editImageError.value = ''
  editSelectedImage.value = null

  if (editImagePreview.value.startsWith('blob:')) {
    URL.revokeObjectURL(editImagePreview.value)
  }

  editImagePreview.value = ''

  if (editImageInput.value) {
    editImageInput.value.value = ''
  }
}

const showToast = (message, type = 'success') => {
  toast.value = {
    show: true,
    message,
    type
  }

  if (toastTimer) clearTimeout(toastTimer)

  toastTimer = setTimeout(() => {
    toast.value.show = false
  }, 3500)
}

const handleImageError = event => {
  event.target.style.display = 'none'
}

watch(
  [search, activeCategory, subcategoryFilter, stockFilter],
  () => {
    currentPage.value = 1
  }
)

watch(totalPages, value => {
  if (currentPage.value > value) {
    currentPage.value = value
  }
})

onMounted(() => {
  loadProducts()
  loadSubcategories()
})

onBeforeUnmount(() => {
  if (toastTimer) clearTimeout(toastTimer)

  if (editImagePreview.value.startsWith('blob:')) {
    URL.revokeObjectURL(editImagePreview.value)
  }
})
</script>

<style scoped>
.page-with-sidebar-layout {
  display: flex;
  width: 100%;
  min-height: 100vh;
  background: #f7f8fc;
}

.layout {
  flex: 1;
  min-width: 0;
}

.product-page {
  width: 100%;
  min-width: 0;
  color: #202938;
}

.topbar {
  border-bottom: 1px solid #e9edf3;
  padding-bottom: 18px;
}

.connection-status {
  font-size: 13px;
  color: #16a36a;
  background: #e8f8f0;
  border-radius: 20px;
  padding: 7px 12px;
}

.admin-profile {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 600;
}

.admin-profile i {
  font-size: 24px;
  color: #64748b;
}

.add-btn {
  border-radius: 9px;
  padding: 11px 18px;
  font-weight: 600;
  box-shadow: 0 4px 10px rgba(37, 99, 235, .15);
}

.summary-card {
  background: #fff;
  border: 1px solid #edf0f5;
  border-radius: 13px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 15px;
  height: 100%;
  box-shadow: 0 3px 12px rgba(15, 23, 42, .025);
}

.summary-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 22px;
}

.summary-icon.blue {
  color: #2563eb;
  background: #eaf1ff;
}

.summary-icon.green {
  color: #059669;
  background: #e5f8f0;
}

.summary-icon.orange {
  color: #ea8a18;
  background: #fff3df;
}

.summary-icon.purple {
  color: #805ad5;
  background: #f1eaff;
}

.summary-card p {
  font-size: 13px;
  color: #718096;
  margin-bottom: 5px;
}

.summary-card h4 {
  margin: 0;
  font-size: 22px;
  font-weight: 750;
}

.category-tabs {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  border-bottom: 1px solid #e9edf3;
}

.category-tabs button {
  border: 0;
  background: transparent;
  padding: 12px 15px;
  color: #718096;
  font-weight: 600;
  white-space: nowrap;
  border-bottom: 2px solid transparent;
}

.category-tabs button.active {
  color: #2563eb;
  border-bottom-color: #2563eb;
}

.category-tabs button span {
  background: #edf1f7;
  padding: 2px 7px;
  border-radius: 12px;
  margin-left: 5px;
  font-size: 11px;
}

.category-tabs button.active span {
  background: #e7efff;
  color: #2563eb;
}

.filter-card {
  background: #fff;
  border: 1px solid #edf0f5;
  border-radius: 13px;
  padding: 17px;
}

.search-box {
  display: flex;
  align-items: center;
  gap: 10px;
  background: #f8fafc;
  border: 1px solid #e7ebf1;
  border-radius: 8px;
  padding: 0 12px;
  height: 42px;
}

.search-box i {
  color: #94a3b8;
}

.search-box input {
  border: 0;
  outline: 0;
  background: transparent;
  width: 100%;
  font-size: 13px;
}

.search-box button {
  border: 0;
  background: transparent;
  color: #64748b;
}

.filter-card .form-select {
  height: 42px;
  font-size: 13px;
  border-color: #e7ebf1;
  background-color: #f8fafc;
}

.view-toggle {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 7px;
}

.view-toggle button {
  border: 1px solid #e5eaf1;
  background: #fff;
  color: #64748b;
  border-radius: 7px;
  height: 38px;
  min-width: 38px;
}

.view-toggle button.active {
  background: #eaf1ff;
  color: #2563eb;
  border-color: #cddcff;
}

.view-toggle .refresh-btn {
  padding: 0 12px;
  font-size: 12px;
}

.spinning {
  display: inline-block;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.product-card {
  background: #fff;
  border: 1px solid #edf0f5;
  border-radius: 13px;
  overflow: hidden;
  height: 100%;
  transition: .2s ease;
}

.product-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 9px 24px rgba(15, 23, 42, .07);
}

.product-image {
  height: 190px;
  background: #f7f9fc;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.image-placeholder {
  font-size: 48px;
  color: #cbd5e1;
}

.stock-badge {
  display: inline-block;
  padding: 5px 9px;
  border-radius: 20px;
  font-size: 10px;
  font-weight: 700;
  white-space: nowrap;
}

.product-image .stock-badge {
  position: absolute;
  top: 12px;
  right: 12px;
}

.stock-in {
  color: #07865b;
  background: #e4f8ef;
}

.stock-low {
  color: #c47a08;
  background: #fff4dc;
}

.stock-out {
  color: #d14343;
  background: #ffe9e9;
}

.variant-badge {
  position: absolute;
  bottom: 10px;
  left: 10px;
  background: #27364d;
  color: #fff;
  padding: 5px 9px;
  font-size: 10px;
  border-radius: 20px;
}

.product-info {
  padding: 16px;
}

.product-category {
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  color: #2563eb;
  letter-spacing: .5px;
}

.product-name {
  font-size: 15px;
  font-weight: 700;
  margin: 5px 0 3px;
  color: #27364d;
}

.active-dot {
  width: 9px;
  height: 9px;
  background: #16a36a;
  border-radius: 50%;
  flex-shrink: 0;
  margin-top: 5px;
}

.active-dot.inactive {
  background: #cbd5e1;
}

.product-meta {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  padding: 11px 0;
  border-top: 1px solid #f0f2f6;
  border-bottom: 1px solid #f0f2f6;
}

.product-meta div,
.price-area div {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.product-meta small,
.price-area small {
  color: #94a3b8;
  font-size: 10px;
}

.product-meta strong {
  font-size: 12px;
  overflow-wrap: anywhere;
}

.price-area {
  display: flex;
  justify-content: space-between;
  padding: 12px 0;
}

.price-area strong {
  font-size: 13px;
}

.sale-price {
  color: #059669;
}

.product-actions {
  display: flex;
  gap: 7px;
  margin-top: 8px;
}

.product-actions button {
  border: 1px solid #e7ebf1;
  background: #fff;
  padding: 7px;
  border-radius: 7px;
  font-size: 12px;
  flex: 1;
  font-weight: 600;
}

.product-actions .btn-view {
  color: #2563eb;
}

.product-actions .btn-edit {
  color: #d18a17;
}

.product-actions .btn-delete {
  color: #dc4545;
  flex: 0 0 38px;
}

.product-table-wrapper {
  background: #fff;
  border: 1px solid #edf0f5;
  border-radius: 12px;
  padding: 10px 15px;
}

.product-table {
  margin: 0;
  min-width: 950px;
}

.product-table thead th {
  color: #8290a5;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  background: #fafbfd;
  padding: 15px 12px;
  white-space: nowrap;
}

.product-table tbody td {
  font-size: 12px;
  padding: 13px 12px;
  border-color: #f0f2f6;
}

.table-product-image,
.table-placeholder {
  width: 43px;
  height: 43px;
  border-radius: 8px;
  object-fit: cover;
  background: #f1f5f9;
}

.table-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  color: #94a3b8;
  font-size: 19px;
}

.category-pill {
  display: inline-block;
  background: #edf3ff;
  color: #3568c8;
  padding: 4px 8px;
  border-radius: 20px;
  font-size: 10px;
}

.table-actions {
  display: flex;
  justify-content: flex-end;
  gap: 6px;
}

.table-actions button {
  width: 30px;
  height: 30px;
  border: 1px solid #e9edf3;
  background: #fff;
  border-radius: 6px;
  color: #2563eb;
}

.table-actions .delete-action {
  color: #dc4545;
}

.pagination-area {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
  margin-top: 22px;
  font-size: 12px;
  color: #8290a5;
}

.pagination-buttons {
  display: flex;
  gap: 5px;
}

.pagination-buttons button {
  width: 32px;
  height: 32px;
  border: 1px solid #e5eaf1;
  background: #fff;
  border-radius: 6px;
  color: #64748b;
}

.pagination-buttons button.active {
  background: #2563eb;
  color: #fff;
  border-color: #2563eb;
}

.pagination-buttons button:disabled {
  opacity: .4;
  cursor: not-allowed;
}

.empty-state,
.loading-state {
  width: 100%;
  text-align: center;
  padding: 55px 15px;
  color: #94a3b8;
}

.empty-state i {
  font-size: 45px;
}

.empty-state h5 {
  color: #475569;
  margin-top: 12px;
}

.loading-state p {
  margin-top: 12px;
}

.modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 1050;
  background: rgba(15, 23, 42, .55);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  overflow-y: auto;
}

.product-modal {
  background: #fff;
  width: 100%;
  max-width: 850px;
  max-height: 92vh;
  overflow-y: auto;
  border-radius: 14px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, .2);
}

.product-modal.edit-mode {
  max-width: 1100px;
}

.modal-header {
  padding: 19px 22px;
  border-bottom: 1px solid #edf0f5;
  display: flex;
  justify-content: space-between;
  align-items: center;
  position: sticky;
  top: 0;
  z-index: 5;
  background: #fff;
}

.modal-header h5 {
  margin: 0;
  font-weight: 700;
}

.modal-header small {
  color: #94a3b8;
}

.close-btn {
  width: 35px;
  height: 35px;
  border: 0;
  background: #f1f5f9;
  border-radius: 8px;
}

.modal-body {
  padding: 22px;
}

.modal-body label {
  font-size: 12px;
  font-weight: 600;
  margin-bottom: 6px;
  color: #475569;
}

.modal-body .form-control {
  font-size: 13px;
  min-height: 40px;
}

.modal-footer {
  border-top: 1px solid #edf0f5;
  padding: 15px 22px;
  display: flex;
  justify-content: flex-end;
  gap: 9px;
}

.edit-image-preview {
  min-height: 190px;
  max-height: 260px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  background: #f8fafc;
  border: 2px dashed #d6dce7;
  border-radius: 10px;
}

.edit-image-preview img {
  width: 100%;
  height: 240px;
  object-fit: contain;
}

.edit-image-section {
  padding: 17px;
  background: #fafbfd;
  border: 1px solid #edf0f5;
  border-radius: 11px;
}

.detail-product-header {
  display: flex;
  align-items: center;
  gap: 17px;
  margin-bottom: 22px;
}

.detail-product-header img,
.detail-placeholder {
  width: 90px;
  height: 90px;
  border-radius: 10px;
  object-fit: cover;
  background: #f1f5f9;
}

.detail-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  color: #94a3b8;
  font-size: 32px;
}

.detail-product-header h5 {
  font-weight: 700;
  margin-bottom: 5px;
}

.detail-product-header p {
  color: #94a3b8;
  font-size: 13px;
  margin-bottom: 8px;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  margin-bottom: 24px;
}

.detail-grid div {
  background: #f8fafc;
  border: 1px solid #edf0f5;
  border-radius: 8px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
}

.detail-grid small {
  color: #94a3b8;
  font-size: 11px;
}

.detail-grid strong {
  font-size: 12px;
  overflow-wrap: anywhere;
}

.variant-section {
  margin-top: 20px;
}

.variant-section h6 {
  font-weight: 700;
  margin-bottom: 12px;
}

.variant-table {
  min-width: 600px;
}

.variant-table th {
  font-size: 11px;
  color: #8290a5;
  background: #f8fafc;
}

.variant-table td {
  font-size: 12px;
}

.description-text {
  color: #64748b;
  font-size: 13px;
  margin-top: 18px;
}

.variant-edit-card {
  border: 1px solid #e8edf4;
  border-radius: 10px;
  padding: 15px;
  margin-bottom: 12px;
  background: #fafbfd;
}

.variant-edit-card label {
  font-size: 11px;
}

.custom-toast {
  position: fixed;
  bottom: 25px;
  right: 25px;
  z-index: 2000;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 13px 18px;
  background: #fff;
  border-radius: 9px;
  box-shadow: 0 8px 30px rgba(15, 23, 42, .16);
  font-size: 13px;
  font-weight: 600;
  max-width: calc(100vw - 30px);
}

.custom-toast.success {
  color: #07865b;
}

.custom-toast.error {
  color: #dc4545;
}

@media (max-width: 768px) {
  .product-page {
    padding: 15px !important;
  }

  .topbar {
    align-items: flex-start !important;
  }

  .connection-status {
    display: none;
  }

  .summary-card {
    padding: 15px;
  }

  .detail-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .pagination-area {
    flex-direction: column;
    align-items: flex-start;
  }

  .product-modal {
    max-height: 95vh;
  }

  .product-modal.edit-mode {
    max-width: 100%;
  }
}

@media (max-width: 480px) {
  .detail-grid {
    grid-template-columns: 1fr 1fr;
  }

  .product-image {
    height: 160px;
  }
}
</style>
