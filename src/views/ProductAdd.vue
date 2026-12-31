
<template>
  <div class="product-layout">
    <SidebarMenuView />

    <main class="product-main">
      <div class="container-fluid px-3 px-lg-4 py-4">

        <div class="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
          <div>
            <h3 class="fw-bold mb-1">Add New Product</h3>
            <p class="text-muted mb-0">Manage your shop products and inventory.</p>
          </div>

          <button class="btn btn-light border" type="button" @click="resetForm">
            <i class="bi bi-arrow-counterclockwise me-1"></i>
            Reset Form
          </button>
        </div>

        <div v-if="successMessage" class="alert alert-success alert-dismissible">
          <i class="bi bi-check-circle me-2"></i>
          {{ successMessage }}
          <button class="btn-close" @click="successMessage = ''"></button>
        </div>

        <div v-if="errorMessage" class="alert alert-danger">
          <i class="bi bi-exclamation-circle me-2"></i>
          {{ errorMessage }}
        </div>

        <div v-if="loadingOptions" class="alert alert-info">
          <span class="spinner-border spinner-border-sm me-2"></span>
          Loading categories, brands and units...
        </div>

        <form @submit.prevent="saveProduct" novalidate>
          <div class="row g-4">

            <div class="col-lg-8">

              <!-- BASIC INFORMATION -->
              <section class="card border-0 shadow-sm rounded-4 mb-4">
                <div class="card-header bg-white border-0 px-4 pt-4">
                  <h5 class="fw-bold mb-1">Basic Information</h5>
                  <p class="text-muted small mb-0">Product identity and classification</p>
                </div>

                <div class="card-body p-4">
                  <div class="row g-3">

                    <div class="col-md-8">
                      <label class="form-label">Product Name <span class="text-danger">*</span></label>
                      <input v-model.trim="form.name" class="form-control"
                        :class="{ 'is-invalid': fieldErrors.name }"
                        placeholder="Enter product name" maxlength="255" required />
                      <div class="invalid-feedback">{{ fieldErrors.name }}</div>
                    </div>

                    <div class="col-md-4">
                      <label class="form-label">Product Type <span class="text-danger">*</span></label>
                      <select v-model="form.product_type" class="form-select"
                        :class="{ 'is-invalid': fieldErrors.product_type }" required>
                        <option value="clothing">Clothing</option>
                        <option value="cosmetics">Cosmetics</option>
                        <option value="fabric">Fabric / Goj Kapor</option>
                      </select>
                      <div class="invalid-feedback">{{ fieldErrors.product_type }}</div>
                    </div>

                    <div class="col-md-6">
                      <label class="form-label">Category <span class="text-danger">*</span></label>
                      <select v-model="form.category_id" class="form-select"
                        :class="{ 'is-invalid': fieldErrors.category_id }" required>
                        <option value="">Select category</option>
                        <option v-for="item in categories" :key="item.id" :value="String(item.id)">
                          {{ item.name }}
                        </option>
                      </select>
                      <div class="invalid-feedback">{{ fieldErrors.category_id }}</div>
                      <small v-if="!categories.length && !loadingOptions" class="text-danger">
                        No categories found. Create a category first.
                      </small>
                    </div>

                    <div class="col-md-6">
                      <label class="form-label">Subcategory</label>
                      <select v-model="form.subcategory_id" class="form-select"
                        :class="{ 'is-invalid': fieldErrors.subcategory_id }"
                        :disabled="!form.category_id">
                        <option value="">No subcategory</option>
                        <option v-for="item in filteredSubcategories" :key="item.id" :value="String(item.id)">
                          {{ item.name }}
                        </option>
                      </select>
                      <div class="invalid-feedback">{{ fieldErrors.subcategory_id }}</div>
                    </div>

                    <div class="col-md-4">
                      <label class="form-label">Brand</label>
                      <select v-model="form.brand_id" class="form-select"
                        :class="{ 'is-invalid': fieldErrors.brand_id }">
                        <option value="">No brand</option>
                        <option v-for="item in brands" :key="item.id" :value="String(item.id)">
                          {{ item.name }}
                        </option>
                      </select>
                      <div class="invalid-feedback">{{ fieldErrors.brand_id }}</div>
                    </div>

                    <div class="col-md-4">
                      <label class="form-label">Unit <span class="text-danger">*</span></label>
                      <select v-model="form.unit_id" class="form-select"
                        :class="{ 'is-invalid': fieldErrors.unit_id }" required>
                        <option value="">Select unit</option>
                        <option v-for="item in units" :key="item.id" :value="String(item.id)">
                          {{ item.name }}
                        </option>
                      </select>
                      <div class="invalid-feedback">{{ fieldErrors.unit_id }}</div>
                      <small v-if="!units.length && !loadingOptions" class="text-danger">
                        No units found. Create a unit first.
                      </small>
                    </div>

                    <div class="col-md-4">
                      <label class="form-label">SKU <span class="text-danger">*</span></label>
                      <div class="input-group">
                        <input v-model.trim="form.sku" class="form-control"
                          :class="{ 'is-invalid': fieldErrors.sku }"
                          placeholder="Unique SKU" maxlength="100" required />
                        <button class="btn btn-outline-secondary" type="button" @click="generateSku">
                          <i class="bi bi-arrow-repeat"></i>
                        </button>
                      </div>
                      <div v-if="fieldErrors.sku" class="text-danger small mt-1">{{ fieldErrors.sku }}</div>
                    </div>

                    <div class="col-md-6">
                      <label class="form-label">Barcode</label>
                      <div class="input-group">
                        <input v-model.trim="form.barcode" class="form-control"
                          :class="{ 'is-invalid': fieldErrors.barcode }"
                          placeholder="Barcode number" maxlength="100" />
                        <button class="btn btn-outline-secondary" type="button" @click="generateBarcode">
                          <i class="bi bi-upc"></i>
                        </button>
                      </div>
                      <div v-if="fieldErrors.barcode" class="text-danger small mt-1">{{ fieldErrors.barcode }}</div>
                    </div>

                    <div class="col-md-6">
                      <label class="form-label">Rack / Shelf</label>
                      <input v-model.trim="form.rack" class="form-control"
                        :class="{ 'is-invalid': fieldErrors.rack }"
                        placeholder="e.g. Rack A-01" maxlength="100" />
                      <div class="invalid-feedback">{{ fieldErrors.rack }}</div>
                    </div>

                    <!-- COSMETICS BASIC DETAILS -->
                    <template v-if="form.product_type === 'cosmetics'">
                      <div class="col-12">
                        <hr class="my-1" />
                        <h6 class="fw-bold mb-0">Cosmetics Details</h6>
                        <small class="text-muted">
                          These details will automatically be copied to new variants. You can edit each variant separately.
                        </small>
                      </div>

                      <div class="col-md-4">
                        <label class="form-label">Volume / Size</label>
                        <input v-model.trim="form.volume" class="form-control"
                          :class="{ 'is-invalid': fieldErrors.volume }"
                          placeholder="e.g. 100ml, 200g" maxlength="100" />
                        <div class="invalid-feedback">{{ fieldErrors.volume }}</div>
                      </div>

                      <div class="col-md-4">
                        <label class="form-label">Batch Number</label>
                        <input v-model.trim="form.batch_number" class="form-control"
                          :class="{ 'is-invalid': fieldErrors.batch_number }"
                          placeholder="Batch number" maxlength="100" />
                        <div class="invalid-feedback">{{ fieldErrors.batch_number }}</div>
                      </div>

                      <div class="col-md-4">
                        <label class="form-label">Expiry Date</label>
                        <input v-model="form.expiry_date" type="date" class="form-control"
                          :class="{ 'is-invalid': fieldErrors.expiry_date }" />
                        <div class="invalid-feedback">{{ fieldErrors.expiry_date }}</div>
                      </div>
                    </template>

                    <div class="col-12">
                      <label class="form-label">Description</label>
                      <textarea v-model.trim="form.description" class="form-control"
                        :class="{ 'is-invalid': fieldErrors.description }"
                        rows="3" maxlength="1000" placeholder="Enter product description"></textarea>
                      <div class="invalid-feedback">{{ fieldErrors.description }}</div>
                    </div>

                  </div>
                </div>
              </section>

              <!-- PRICING AND STOCK -->
              <section class="card border-0 shadow-sm rounded-4 mb-4">
                <div class="card-header bg-white border-0 px-4 pt-4">
                  <h5 class="fw-bold mb-1">Pricing & Inventory</h5>
                  <p class="text-muted small mb-0">Base product price and stock</p>
                </div>

                <div class="card-body p-4">
                  <div class="row g-3">

                    <div class="col-md-6">
                      <label class="form-label">Purchase Price (৳) <span class="text-danger">*</span></label>
                      <input v-model="form.purchase_price" type="number" min="0" step="0.01"
                        class="form-control" :class="{ 'is-invalid': fieldErrors.purchase_price }" required />
                      <div class="invalid-feedback">{{ fieldErrors.purchase_price }}</div>
                    </div>

                    <div class="col-md-6">
                      <label class="form-label">Sale Price (৳) <span class="text-danger">*</span></label>
                      <input v-model="form.sale_price" type="number" min="0" step="0.01"
                        class="form-control" :class="{ 'is-invalid': fieldErrors.sale_price }" required />
                      <div class="invalid-feedback">{{ fieldErrors.sale_price }}</div>
                    </div>

                    <div class="col-md-4">
                      <label class="form-label">Wholesale Price (৳)</label>
                      <input v-model="form.wholesale_price" type="number" min="0" step="0.01"
                        class="form-control" :class="{ 'is-invalid': fieldErrors.wholesale_price }" />
                      <div class="invalid-feedback">{{ fieldErrors.wholesale_price }}</div>
                    </div>

                    <div class="col-md-4">
                      <label class="form-label">Discount (৳)</label>
                      <input v-model="form.discount" type="number" min="0" step="0.01"
                        class="form-control" :class="{ 'is-invalid': fieldErrors.discount }" />
                      <div class="invalid-feedback">{{ fieldErrors.discount }}</div>
                    </div>

                    <div class="col-md-4">
                      <label class="form-label">Opening Stock <span class="text-danger">*</span></label>
                      <input v-model="form.stock" type="number" min="0" step="0.001"
                        class="form-control" :class="{ 'is-invalid': fieldErrors.stock }" required />
                      <div class="invalid-feedback">{{ fieldErrors.stock }}</div>
                    </div>

                    <div class="col-md-6">
                      <label class="form-label">Reorder Level</label>
                      <input v-model="form.reorder_level" type="number" min="0" step="0.001"
                        class="form-control" :class="{ 'is-invalid': fieldErrors.reorder_level }" />
                      <div class="invalid-feedback">{{ fieldErrors.reorder_level }}</div>
                    </div>

                    <div class="col-md-6">
                      <label class="form-label">Color</label>
                      <input v-model.trim="form.color" class="form-control"
                        :class="{ 'is-invalid': fieldErrors.color }"
                        placeholder="e.g. Red, Black" maxlength="100" />
                      <div class="invalid-feedback">{{ fieldErrors.color }}</div>
                    </div>

                  </div>
                </div>
              </section>

              <!-- PRODUCT VARIANTS -->
              <section class="card border-0 shadow-sm rounded-4 mb-4">
                <div class="card-header bg-white border-0 px-4 pt-4">
                  <div class="d-flex flex-wrap justify-content-between align-items-center gap-2">
                    <div>
                      <h5 class="fw-bold mb-1">
                        <i class="bi bi-grid-3x3-gap me-2 text-primary"></i>
                        Product Variants
                      </h5>
                      <p class="text-muted small mb-0">
                        Optional. Add variants only when the product needs them.
                      </p>
                    </div>

                    <button type="button" class="btn btn-primary btn-sm" @click="addVariant">
                      <i class="bi bi-plus-lg me-1"></i>
                      Add Variant
                    </button>
                  </div>
                </div>

                <div class="card-body p-4">

                  <div class="alert alert-light border small mb-3">
                    <i class="bi bi-info-circle text-primary me-2"></i>
                    New variants are copied from Basic Information. You can edit every field separately.
                    Removing all variants will save the product using Basic Information only.
                  </div>

                  <div v-if="!variants.length" class="text-center text-muted border rounded-3 p-4">
                    <i class="bi bi-box display-5 d-block mb-2"></i>
                    <strong>No variants added</strong>
                    <p class="small mb-0">This product will use Basic Information for its price and stock.</p>
                  </div>

                  <div v-for="(variant, index) in variants" :key="variant.localId"
                    class="variant-item border rounded-3 p-3 mb-3">

                    <div class="d-flex justify-content-between align-items-center mb-3">
                      <div>
                        <span class="badge bg-primary-subtle text-primary">
                          Variant {{ index + 1 }}
                        </span>
                        <span class="text-muted small ms-2">
                          {{ variant.size || variant.volume || 'No size' }} / {{ variant.color || 'No color' }}
                        </span>
                      </div>

                      <button type="button" class="btn btn-sm btn-outline-danger"
                        @click="removeVariant(index)" title="Remove variant">
                        <i class="bi bi-trash"></i>
                      </button>
                    </div>

                    <div class="row g-3">

                      <div v-if="form.product_type !== 'cosmetics'" class="col-md-6">
                        <label class="form-label">Size</label>
                        <input v-model.trim="variant.size" @input="markVariantManual(variant, 'size')"
                          class="form-control"
                          :class="{ 'is-invalid': fieldErrors[`variants.${index}.size`] }"
                          placeholder="e.g. M, L, XL, 40, 42" maxlength="100" />
                        <div class="invalid-feedback">{{ fieldErrors[`variants.${index}.size`] }}</div>
                      </div>

                      <div class="col-md-6">
                        <label class="form-label">Variant Color</label>
                        <input v-model.trim="variant.color" @input="markVariantManual(variant, 'color')"
                          class="form-control"
                          :class="{ 'is-invalid': fieldErrors[`variants.${index}.color`] }"
                          placeholder="e.g. Black, Red, Blue" maxlength="100" />
                        <div class="invalid-feedback">{{ fieldErrors[`variants.${index}.color`] }}</div>
                      </div>

                      <template v-if="form.product_type === 'cosmetics'">
                        <div class="col-md-4">
                          <label class="form-label">Volume / Size</label>
                          <input v-model.trim="variant.volume"
                            @input="markVariantManual(variant, 'volume')"
                            class="form-control"
                            :class="{ 'is-invalid': fieldErrors[`variants.${index}.volume`] }"
                            placeholder="e.g. 100ml" maxlength="100" />
                          <div class="invalid-feedback">{{ fieldErrors[`variants.${index}.volume`] }}</div>
                        </div>

                        <div class="col-md-4">
                          <label class="form-label">Batch Number</label>
                          <input v-model.trim="variant.batch_number"
                            @input="markVariantManual(variant, 'batch_number')"
                            class="form-control"
                            :class="{ 'is-invalid': fieldErrors[`variants.${index}.batch_number`] }"
                            placeholder="Batch number" maxlength="100" />
                          <div class="invalid-feedback">{{ fieldErrors[`variants.${index}.batch_number`] }}</div>
                        </div>

                        <div class="col-md-4">
                          <label class="form-label">Expiry Date</label>
                          <input v-model="variant.expiry_date"
                            @input="markVariantManual(variant, 'expiry_date')"
                            type="date" class="form-control"
                            :class="{ 'is-invalid': fieldErrors[`variants.${index}.expiry_date`] }" />
                          <div class="invalid-feedback">{{ fieldErrors[`variants.${index}.expiry_date`] }}</div>
                        </div>
                      </template>

                      <div class="col-md-6">
                        <label class="form-label">Variant SKU <span class="text-danger">*</span></label>
                        <div class="input-group">
                          <input v-model.trim="variant.sku" @input="markVariantManual(variant, 'sku')"
                            class="form-control"
                            :class="{ 'is-invalid': fieldErrors[`variants.${index}.sku`] }"
                            placeholder="Unique variant SKU" maxlength="100" required />
                          <button type="button" class="btn btn-outline-secondary"
                            @click="generateVariantSku(variant)">
                            <i class="bi bi-arrow-repeat"></i>
                          </button>
                        </div>
                        <div v-if="fieldErrors[`variants.${index}.sku`]" class="text-danger small mt-1">
                          {{ fieldErrors[`variants.${index}.sku`] }}
                        </div>
                      </div>

                      <div class="col-md-6">
                        <label class="form-label">Variant Barcode</label>
                        <div class="input-group">
                          <input v-model.trim="variant.barcode" @input="markVariantManual(variant, 'barcode')"
                            class="form-control"
                            :class="{ 'is-invalid': fieldErrors[`variants.${index}.barcode`] }"
                            placeholder="Barcode number" maxlength="100" />
                          <button type="button" class="btn btn-outline-secondary"
                            @click="generateVariantBarcode(variant)">
                            <i class="bi bi-upc"></i>
                          </button>
                        </div>
                        <div v-if="fieldErrors[`variants.${index}.barcode`]" class="text-danger small mt-1">
                          {{ fieldErrors[`variants.${index}.barcode`] }}
                        </div>
                      </div>

                      <div class="col-md-6">
                        <label class="form-label">Purchase Price (৳) <span class="text-danger">*</span></label>
                        <input v-model="variant.purchase_price"
                          @input="markVariantManual(variant, 'purchase_price')"
                          type="number" min="0" step="0.01" class="form-control"
                          :class="{ 'is-invalid': fieldErrors[`variants.${index}.purchase_price`] }" required />
                        <div class="invalid-feedback">{{ fieldErrors[`variants.${index}.purchase_price`] }}</div>
                      </div>

                      <div class="col-md-6">
                        <label class="form-label">Sale Price (৳) <span class="text-danger">*</span></label>
                        <input v-model="variant.sale_price" @input="markVariantManual(variant, 'sale_price')"
                          type="number" min="0" step="0.01" class="form-control"
                          :class="{ 'is-invalid': fieldErrors[`variants.${index}.sale_price`] }" required />
                        <div class="invalid-feedback">{{ fieldErrors[`variants.${index}.sale_price`] }}</div>
                      </div>

                      <div class="col-md-4">
                        <label class="form-label">Wholesale Price (৳)</label>
                        <input v-model="variant.wholesale_price"
                          @input="markVariantManual(variant, 'wholesale_price')"
                          type="number" min="0" step="0.01" class="form-control"
                          :class="{ 'is-invalid': fieldErrors[`variants.${index}.wholesale_price`] }" />
                        <div class="invalid-feedback">{{ fieldErrors[`variants.${index}.wholesale_price`] }}</div>
                      </div>

                      <div class="col-md-4">
                        <label class="form-label">Discount (৳)</label>
                        <input v-model="variant.discount" @input="markVariantManual(variant, 'discount')"
                          type="number" min="0" step="0.01" class="form-control"
                          :class="{ 'is-invalid': fieldErrors[`variants.${index}.discount`] }" />
                        <div class="invalid-feedback">{{ fieldErrors[`variants.${index}.discount`] }}</div>
                      </div>

                      <div class="col-md-4">
                        <label class="form-label">Opening Stock <span class="text-danger">*</span></label>
                        <input v-model="variant.stock" @input="markVariantManual(variant, 'stock')"
                          type="number" min="0" step="0.001" class="form-control"
                          :class="{ 'is-invalid': fieldErrors[`variants.${index}.stock`] }" required />
                        <div class="invalid-feedback">{{ fieldErrors[`variants.${index}.stock`] }}</div>
                      </div>

                      <div class="col-md-6">
                        <label class="form-label">Reorder Level</label>
                        <input v-model="variant.reorder_level"
                          @input="markVariantManual(variant, 'reorder_level')"
                          type="number" min="0" step="0.001" class="form-control"
                          :class="{ 'is-invalid': fieldErrors[`variants.${index}.reorder_level`] }" />
                        <div class="invalid-feedback">{{ fieldErrors[`variants.${index}.reorder_level`] }}</div>
                      </div>

                      <div class="col-md-6 d-flex align-items-end">
                        <div class="form-check form-switch mb-2">
                          <input :id="`variant-active-${variant.localId}`" v-model="variant.is_active"
                            class="form-check-input" type="checkbox" role="switch" />
                          <label class="form-check-label" :for="`variant-active-${variant.localId}`">
                            Active Variant
                          </label>
                        </div>
                      </div>

                    </div>
                  </div>

                  <div v-if="variants.length" class="variant-summary p-3 rounded-3">
                    <div class="row g-2">
                      <div class="col-6">
                        <small class="text-muted d-block">Total Variants</small>
                        <strong>{{ variants.length }}</strong>
                      </div>
                      <div class="col-6 text-end">
                        <small class="text-muted d-block">Total Variant Stock</small>
                        <strong>{{ money(totalVariantStock) }}</strong>
                      </div>
                    </div>
                  </div>

                </div>
              </section>

              <!-- CLOTHING AND FABRIC -->
              <section v-if="form.product_type === 'clothing' || form.product_type === 'fabric'"
                class="card border-0 shadow-sm rounded-4 mb-4">
                <div class="card-header bg-white border-0 px-4 pt-4">
                  <h5 class="fw-bold mb-1">Clothing & Fabric Details</h5>
                </div>

                <div class="card-body p-4">
                  <div class="row g-3">

                    <div class="col-md-6">
                      <label class="form-label">Design / Model</label>
                      <input v-model.trim="form.design" class="form-control"
                        :class="{ 'is-invalid': fieldErrors.design }" maxlength="255" placeholder="Design name" />
                      <div class="invalid-feedback">{{ fieldErrors.design }}</div>
                    </div>

                    <div class="col-md-6">
                      <label class="form-label">Gender</label>
                      <select v-model="form.gender" class="form-select"
                        :class="{ 'is-invalid': fieldErrors.gender }">
                        <option value="">Not specified</option>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="unisex">Unisex</option>
                        <option value="kids">Kids</option>
                      </select>
                      <div class="invalid-feedback">{{ fieldErrors.gender }}</div>
                    </div>

                    <div class="col-md-6">
                      <label class="form-label">Material</label>
                      <input v-model.trim="form.material" class="form-control"
                        :class="{ 'is-invalid': fieldErrors.material }"
                        maxlength="255" placeholder="e.g. Cotton, Silk" />
                      <div class="invalid-feedback">{{ fieldErrors.material }}</div>
                    </div>

                    <div class="col-md-6">
                      <label class="form-label">Season</label>
                      <input v-model.trim="form.season" class="form-control"
                        :class="{ 'is-invalid': fieldErrors.season }"
                        maxlength="100" placeholder="e.g. Summer" />
                      <div class="invalid-feedback">{{ fieldErrors.season }}</div>
                    </div>

                    <div class="col-md-6">
                      <label class="form-label">Fabric Type</label>
                      <input v-model.trim="form.fabric_type" class="form-control"
                        :class="{ 'is-invalid': fieldErrors.fabric_type }"
                        maxlength="100" placeholder="e.g. Cotton, Silk" />
                      <div class="invalid-feedback">{{ fieldErrors.fabric_type }}</div>
                    </div>

                    <div class="col-md-6">
                      <label class="form-label">Fabric Width</label>
                      <input v-model="form.width" type="number" min="0" step="0.01"
                        class="form-control" :class="{ 'is-invalid': fieldErrors.width }"
                        placeholder="Width in inches" />
                      <div class="invalid-feedback">{{ fieldErrors.width }}</div>
                    </div>

                    <div class="col-md-6">
                      <label class="form-label">GSM</label>
                      <input v-model="form.gsm" type="number" min="0" step="0.01"
                        class="form-control" :class="{ 'is-invalid': fieldErrors.gsm }"
                        placeholder="Fabric GSM" />
                      <div class="invalid-feedback">{{ fieldErrors.gsm }}</div>
                    </div>

                  </div>
                </div>
              </section>

            </div>

            <!-- RIGHT COLUMN -->
            <div class="col-lg-4">

              <!-- IMAGE -->
              <section class="card border-0 shadow-sm rounded-4 mb-4">
                <div class="card-header bg-white border-0 px-4 pt-4">
                  <h5 class="fw-bold mb-1">Product Image</h5>
                  <p class="text-muted small mb-0">PNG, JPG, JPEG, WebP · Max 5 MB</p>
                </div>

                <div class="card-body p-4">
                  <div class="image-preview mb-3">
                    <img v-if="imagePreview" :src="imagePreview" alt="Selected product" />
                    <div v-else class="text-center text-muted">
                      <i class="bi bi-image display-3"></i>
                      <p class="mb-0 mt-2">No image selected</p>
                    </div>
                  </div>

                  <input ref="imageInput" type="file" class="form-control"
                    accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                    :class="{ 'is-invalid': fieldErrors.image || imageError }"
                    @change="handleImageChange" />

                  <div v-if="fieldErrors.image || imageError" class="text-danger small mt-2">
                    {{ fieldErrors.image || imageError }}
                  </div>

                  <div v-if="selectedImage" class="d-flex align-items-center justify-content-between mt-3 gap-2">
                    <small class="text-muted text-break">{{ selectedImage.name }}</small>
                    <button type="button" class="btn btn-sm btn-outline-danger" @click="removeImage">
                      <i class="bi bi-trash"></i>
                    </button>
                  </div>
                </div>
              </section>

              <!-- LIVE SUMMARY -->
              <section class="card border-0 shadow-sm rounded-4 mb-4">
                <div class="card-header bg-white border-0 px-4 pt-4">
                  <h5 class="fw-bold mb-1">Live Summary</h5>
                  <p class="text-muted small mb-0">Calculated from your current entries</p>
                </div>

                <div class="card-body p-4">
                  <div class="d-flex justify-content-between mb-3 gap-3">
                    <span class="text-muted">Purchase price</span>
                    <strong>৳{{ money(form.purchase_price) }}</strong>
                  </div>

                  <div class="d-flex justify-content-between mb-3 gap-3">
                    <span class="text-muted">Sale price</span>
                    <strong>৳{{ money(form.sale_price) }}</strong>
                  </div>

                  <div class="d-flex justify-content-between mb-3 gap-3">
                    <span class="text-muted">Discount</span>
                    <strong>৳{{ money(form.discount) }}</strong>
                  </div>

                  <hr />

                  <div class="d-flex justify-content-between mb-3 gap-3">
                    <span class="text-muted">Profit / unit after discount</span>
                    <strong :class="profitPerUnit >= 0 ? 'text-success' : 'text-danger'">
                      ৳{{ money(profitPerUnit) }}
                    </strong>
                  </div>

                  <div class="d-flex justify-content-between gap-3">
                    <span class="text-muted">Stock purchase value</span>
                    <strong>৳{{ money(stockValue) }}</strong>
                  </div>

                  <template v-if="variants.length">
                    <hr />
                    <div class="d-flex justify-content-between mb-2">
                      <span class="text-muted">Variant count</span>
                      <strong>{{ variants.length }}</strong>
                    </div>
                    <div class="d-flex justify-content-between">
                      <span class="text-muted">Variant stock</span>
                      <strong>{{ money(totalVariantStock) }}</strong>
                    </div>
                  </template>
                </div>
              </section>

              <!-- STATUS AND ACTION -->
              <section class="card border-0 shadow-sm rounded-4">
                <div class="card-body p-4">
                  <div class="form-check form-switch mb-4">
                    <input id="product-active" v-model="form.is_active"
                      class="form-check-input" type="checkbox" role="switch" />
                    <label class="form-check-label fw-semibold" for="product-active">
                      Active Product
                    </label>
                  </div>

                  <button type="submit" class="btn btn-primary w-100 py-2"
                    :disabled="saving || loadingOptions">
                    <span v-if="saving" class="spinner-border spinner-border-sm me-2"></span>
                    <i v-else class="bi bi-check-circle me-1"></i>
                    {{ saving ? 'Saving Product...' : 'Save Product' }}
                  </button>

                  <button type="button" class="btn btn-outline-secondary w-100 mt-2 py-2"
                    :disabled="saving" @click="resetForm">
                    Reset Form
                  </button>
                </div>
              </section>

            </div>
          </div>
        </form>

      </div>
    </main>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import SidebarMenuView from './SidebarMenuView.vue'
import api from '../services/api'

const categories = ref([])
const subcategories = ref([])
const brands = ref([])
const units = ref([])

const loadingOptions = ref(false)
const saving = ref(false)
const successMessage = ref('')
const errorMessage = ref('')
const imageError = ref('')
const selectedImage = ref(null)
const imagePreview = ref('')
const imageInput = ref(null)
const fieldErrors = reactive({})
const variants = ref([])

let variantCounter = 0

const emptyForm = () => ({
  name: '',
  product_type: 'clothing',
  category_id: '',
  subcategory_id: '',
  brand_id: '',
  unit_id: '',
  sku: '',
  barcode: '',
  description: '',
  purchase_price: '0',
  sale_price: '0',
  wholesale_price: '',
  discount: '0',
  stock: '0',
  reorder_level: '0',
  rack: '',
  design: '',
  gender: '',
  season: '',
  material: '',
  color: '',
  fabric_type: '',
  width: '',
  gsm: '',
  volume: '',
  batch_number: '',
  expiry_date: '',
  is_active: true,
  image: null,
})

const form = reactive(emptyForm())

const filteredSubcategories = computed(() => {
  if (!form.category_id) return []

  return subcategories.value.filter(item => {
    const parentId = item.category_id ?? item.product_category_id
    return parentId != null && String(parentId) === String(form.category_id)
  })
})

const profitPerUnit = computed(() => {
  return numberValue(form.sale_price) -
    numberValue(form.purchase_price) -
    numberValue(form.discount)
})

const stockValue = computed(() => {
  return numberValue(form.purchase_price) * numberValue(form.stock)
})

const totalVariantStock = computed(() => {
  return variants.value.reduce(
    (total, variant) => total + numberValue(variant.stock),
    0
  )
})

function numberValue(value) {
  const number = Number(value)
  return Number.isFinite(number) ? number : 0
}

function money(value) {
  return numberValue(value).toLocaleString('en-BD', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

function normalizeList(response) {
  const body = response?.data

  if (Array.isArray(body)) return body
  if (Array.isArray(body?.data)) return body.data
  if (Array.isArray(body?.data?.data)) return body.data.data
  if (Array.isArray(body?.items)) return body.items

  return []
}

async function loadOptions() {
  loadingOptions.value = true
  errorMessage.value = ''

  const endpoints = [
    { key: 'categories', url: '/product-categories' },
    { key: 'subcategories', url: '/product-subcategories' },
    { key: 'brands', url: '/brands' },
    { key: 'units', url: '/units' },
  ]

  const results = await Promise.allSettled(
    endpoints.map(item => api.get(item.url))
  )

  const failed = []

  results.forEach((result, index) => {
    const endpoint = endpoints[index]

    if (result.status === 'rejected') {
      failed.push(endpoint.key)
      console.error(
        `Unable to load ${endpoint.key}:`,
        result.reason?.response?.data || result.reason
      )
      return
    }

    let list = normalizeList(result.value)

    if (endpoint.key === 'categories' || endpoint.key === 'subcategories') {
      list = list.filter(item =>
        item.status === undefined ||
        item.status === true ||
        item.status === 1 ||
        item.status === '1'
      )
    }

    if (endpoint.key === 'brands' || endpoint.key === 'units') {
      list = list.filter(item =>
        item.status === undefined || item.status === 'Active'
      )
    }

    if (endpoint.key === 'categories') categories.value = list
    if (endpoint.key === 'subcategories') subcategories.value = list
    if (endpoint.key === 'brands') brands.value = list
    if (endpoint.key === 'units') units.value = list
  })

  if (failed.length) {
    errorMessage.value =
      `Could not load: ${failed.join(', ')}. Check that these API routes exist and your account has permission.`
  }

  loadingOptions.value = false
}

watch(() => form.category_id, (newCategoryId, oldCategoryId) => {
  if (newCategoryId !== oldCategoryId) {
    form.subcategory_id = ''
  }
})

function generateSku() {
  const suffix = `${Date.now()}-${Math.floor(Math.random() * 1000)}`
  form.sku = `SKU-${suffix}`.slice(0, 100)
  delete fieldErrors.sku
}

function generateBarcode() {
  form.barcode = `${Date.now()}${Math.floor(Math.random() * 1000)}`.slice(0, 100)
  delete fieldErrors.barcode
}

function generateUniqueBarcode() {
  return `89${Date.now()}${String(variantCounter).padStart(5, '0')}`
}

function createEmptyVariant() {
  variantCounter += 1

  const localId = variantCounter

  return {
    localId,
    id: null,
    size: '',
    volume: form.product_type === 'cosmetics' ? form.volume : '',
    batch_number: form.product_type === 'cosmetics' ? form.batch_number : '',
    expiry_date: form.product_type === 'cosmetics' ? form.expiry_date : '',
    color: form.color || '',
    sku: form.sku
      ? `${form.sku}-V${localId}`.slice(0, 100)
      : `VAR-${Date.now()}-${localId}`.slice(0, 100),
    // Each variant gets its own barcode.
    barcode: generateUniqueBarcode(),
    purchase_price: form.purchase_price,
    sale_price: form.sale_price,
    wholesale_price: form.wholesale_price,
    discount: form.discount,
    stock: form.stock,
    reorder_level: form.reorder_level,
    is_active: true,
    manualFields: {},
  }
}

function markVariantManual(variant, field) {
  variant.manualFields[field] = true
}

function addVariant() {
  variants.value.push(createEmptyVariant())
}

function removeVariant(index) {
  variants.value.splice(index, 1)
  clearVariantErrors()
}

// Update the first auto-created variant from Basic Information,
// but never overwrite fields the user has manually edited.
watch(
  () => [
    form.color,
    form.sku,
    form.purchase_price,
    form.sale_price,
    form.wholesale_price,
    form.discount,
    form.stock,
    form.reorder_level,
    form.volume,
    form.batch_number,
    form.expiry_date,
  ],
  () => {
    const firstVariant = variants.value[0]
    if (!firstVariant) return

    const autoValues = {
      color: form.color || '',
      sku: form.sku
        ? `${form.sku}-V${firstVariant.localId}`.slice(0, 100)
        : `VAR-${firstVariant.localId}`,
      purchase_price: form.purchase_price,
      sale_price: form.sale_price,
      wholesale_price: form.wholesale_price,
      discount: form.discount,
      stock: form.stock,
      reorder_level: form.reorder_level,
      volume: form.volume || '',
      batch_number: form.batch_number || '',
      expiry_date: form.expiry_date || '',
    }

    Object.entries(autoValues).forEach(([field, value]) => {
      if (!firstVariant.manualFields[field]) {
        firstVariant[field] = value
      }
    })
  }
)

function generateVariantSku(variant) {
  const suffix = `${Date.now()}-${Math.floor(Math.random() * 10000)}`
  variant.sku = `VAR-${suffix}`.slice(0, 100)

  markVariantManual(variant, 'sku')

  delete fieldErrors[`variants.${variants.value.indexOf(variant)}.sku`]
}

function generateVariantBarcode(variant) {
  variant.barcode = generateUniqueBarcode()

  markVariantManual(variant, 'barcode')

  delete fieldErrors[`variants.${variants.value.indexOf(variant)}.barcode`]
}

function clearVariantErrors() {
  Object.keys(fieldErrors).forEach(key => {
    if (key.startsWith('variants.')) {
      delete fieldErrors[key]
    }
  })
}

function clearPreview() {
  if (imagePreview.value && imagePreview.value.startsWith('blob:')) {
    URL.revokeObjectURL(imagePreview.value)
  }

  imagePreview.value = ''
}

function handleImageChange(event) {
  const file = event.target.files?.[0] || null

  imageError.value = ''
  delete fieldErrors.image

  if (!file) {
    selectedImage.value = null
    form.image = null
    clearPreview()
    return
  }

  const extension = file.name.split('.').pop()?.toLowerCase()
  const allowedExtensions = ['jpg', 'jpeg', 'png', 'webp']
  const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp']

  if (
    !allowedExtensions.includes(extension) ||
    !allowedMimeTypes.includes(file.type)
  ) {
    imageError.value = 'Select a valid JPG, JPEG, PNG or WebP image.'
    event.target.value = ''
    selectedImage.value = null
    form.image = null
    clearPreview()
    return
  }

  if (file.size > 5 * 1024 * 1024) {
    imageError.value = 'Image size cannot exceed 5 MB.'
    event.target.value = ''
    selectedImage.value = null
    form.image = null
    clearPreview()
    return
  }

  selectedImage.value = file
  form.image = file

  clearPreview()
  imagePreview.value = URL.createObjectURL(file)
}

function removeImage() {
  selectedImage.value = null
  form.image = null
  imageError.value = ''
  delete fieldErrors.image

  if (imageInput.value) {
    imageInput.value.value = ''
  }

  clearPreview()
}

function clearFieldErrors() {
  Object.keys(fieldErrors).forEach(key => delete fieldErrors[key])
}

function resetForm() {
  clearPreview()
  Object.assign(form, emptyForm())

  variants.value = []
  variantCounter = 0

  selectedImage.value = null
  imageError.value = ''
  errorMessage.value = ''
  successMessage.value = ''

  clearFieldErrors()

  if (imageInput.value) {
    imageInput.value.value = ''
  }
}

function validateBeforeSubmit() {
  clearFieldErrors()

  if (!form.name.trim()) {
    fieldErrors.name = 'Product name is required.'
  }

  if (!form.sku.trim()) {
    fieldErrors.sku = 'SKU is required.'
  }

  if (!form.category_id) {
    fieldErrors.category_id = 'Please select a category.'
  }

  if (!form.unit_id) {
    fieldErrors.unit_id = 'Please select a unit.'
  }

  if (!['clothing', 'cosmetics', 'fabric'].includes(form.product_type)) {
    fieldErrors.product_type = 'Please select a valid product type.'
  }

  for (const field of ['purchase_price', 'sale_price', 'stock']) {
    if (
      form[field] === '' ||
      form[field] === null ||
      !Number.isFinite(Number(form[field]))
    ) {
      fieldErrors[field] = 'Please enter a valid number.'
    } else if (Number(form[field]) < 0) {
      fieldErrors[field] = 'Value cannot be negative.'
    }
  }

  if (form.discount !== '' && Number(form.discount) > Number(form.sale_price)) {
    fieldErrors.discount = 'Discount cannot exceed sale price.'
  }

  // Variant validation only runs when variants exist.
  const usedSkus = new Set()
  const usedBarcodes = new Set()
  const usedCombinations = new Set()

  variants.value.forEach((variant, index) => {
    if (form.product_type === 'cosmetics') {
      if (!variant.volume?.trim()) {
        fieldErrors[`variants.${index}.volume`] =
          'Volume / Size is required for cosmetics variants.'
      }
    } else if (!variant.size?.trim() && !variant.color?.trim()) {
      fieldErrors[`variants.${index}.size`] =
        'Enter at least a Size or Color.'
    }

    if (!variant.sku?.trim()) {
      fieldErrors[`variants.${index}.sku`] = 'Variant SKU is required.'
    } else {
      const sku = variant.sku.trim().toLowerCase()

      if (usedSkus.has(sku)) {
        fieldErrors[`variants.${index}.sku`] = 'Duplicate variant SKU.'
      }

      usedSkus.add(sku)
    }

    if (variant.barcode?.trim()) {
      const barcode = variant.barcode.trim().toLowerCase()

      if (usedBarcodes.has(barcode)) {
        fieldErrors[`variants.${index}.barcode`] = 'Duplicate variant barcode.'
      }

      usedBarcodes.add(barcode)
    }

    const combination = form.product_type === 'cosmetics'
      ? [
          variant.volume,
          variant.batch_number,
          variant.expiry_date,
        ].map(value => String(value || '').trim().toLowerCase()).join('|')
      : `${variant.size.trim().toLowerCase()}|${variant.color.trim().toLowerCase()}`

    if (usedCombinations.has(combination)) {
      const errorField = form.product_type === 'cosmetics' ? 'volume' : 'size'
      fieldErrors[`variants.${index}.${errorField}`] =
        'Duplicate variant details.'
    }

    usedCombinations.add(combination)

    for (const field of ['purchase_price', 'sale_price', 'stock']) {
      if (
        variant[field] === '' ||
        !Number.isFinite(Number(variant[field])) ||
        Number(variant[field]) < 0
      ) {
        fieldErrors[`variants.${index}.${field}`] =
          'Enter a valid non-negative number.'
      }
    }

    if (
      variant.discount !== '' &&
      Number(variant.discount) > Number(variant.sale_price)
    ) {
      fieldErrors[`variants.${index}.discount`] =
        'Discount cannot exceed sale price.'
    }
  })

  return Object.keys(fieldErrors).length === 0
}

function buildPayload() {
  const payload = new FormData()

  const stringFields = [
    'name',
    'sku',
    'product_type',
    'category_id',
    'unit_id',
    'purchase_price',
    'sale_price',
    'stock',
  ]

  const optionalFields = [
    'barcode',
    'subcategory_id',
    'brand_id',
    'description',
    'wholesale_price',
    'discount',
    'reorder_level',
    'rack',
    'design',
    'gender',
    'season',
    'material',
    'color',
    'fabric_type',
    'width',
    'gsm',
    'volume',
    'batch_number',
    'expiry_date',
  ]

  stringFields.forEach(key => {
    payload.append(key, String(form[key]))
  })

  optionalFields.forEach(key => {
    const value = form[key]

    if (value !== '' && value !== null && value !== undefined) {
      payload.append(key, String(value))
    }
  })

  payload.append('is_active', form.is_active ? '1' : '0')

  if (form.image instanceof File) {
    payload.append('image', form.image, form.image.name)
  }

  variants.value.forEach((variant, index) => {
    const fields = [
      'size',
      'volume',
      'batch_number',
      'expiry_date',
      'color',
      'sku',
      'barcode',
      'purchase_price',
      'sale_price',
      'wholesale_price',
      'discount',
      'stock',
      'reorder_level',
    ]

    fields.forEach(key => {
      const value = variant[key]

      if (value !== '' && value !== null && value !== undefined) {
        payload.append(`variants[${index}][${key}]`, String(value))
      }
    })

    payload.append(
      `variants[${index}][is_active]`,
      variant.is_active ? '1' : '0'
    )
  })

  return payload
}

async function saveProduct() {
  errorMessage.value = ''
  successMessage.value = ''
  imageError.value = ''

  if (!validateBeforeSubmit()) {
    errorMessage.value = 'Please correct the highlighted fields.'
    return
  }

  if (form.subcategory_id) {
    const validSubcategory = filteredSubcategories.value.some(
      item => String(item.id) === String(form.subcategory_id)
    )

    if (!validSubcategory) {
      fieldErrors.subcategory_id =
        'This subcategory does not belong to the selected category.'
      errorMessage.value = 'Please select a valid subcategory.'
      return
    }
  }

  saving.value = true

  try {
    const response = await api.post('/products', buildPayload())

    const message =
      response.data?.message || 'Product created successfully.'

    resetForm()
    successMessage.value = message

  } catch (error) {
    const response = error.response
    const data = response?.data

    if (response?.status === 422 && data?.errors) {
      Object.entries(data.errors).forEach(([key, messages]) => {
        fieldErrors[key] = Array.isArray(messages)
          ? messages.join(' ')
          : String(messages)
      })

      if (fieldErrors.image) {
        imageError.value = fieldErrors.image
      }

      errorMessage.value =
        data.message || 'Validation failed. Check the highlighted fields.'
    } else {
      errorMessage.value =
        data?.message ||
        error.message ||
        'Unable to save product. Please try again.'
    }

    console.error('Product creation failed:', data || error)

  } finally {
    saving.value = false
  }
}

onMounted(() => {
  loadOptions()
})

onBeforeUnmount(() => {
  clearPreview()
})
</script>

<style scoped>
.product-layout {
  display: flex;
  min-height: 100vh;
  background: #f5f7fb;
}

.product-main {
  flex: 1;
  min-width: 0;
  overflow-x: hidden;
}

.card {
  border-radius: 16px;
}

.card-header {
  border-radius: 16px 16px 0 0 !important;
}

.form-label {
  font-size: 0.9rem;
  font-weight: 600;
  color: #374151;
  margin-bottom: 0.45rem;
}

.form-control,
.form-select {
  min-height: 43px;
  border-color: #dfe3eb;
  border-radius: 8px;
}

textarea.form-control {
  min-height: auto;
}

.form-control:focus,
.form-select:focus {
  border-color: #86a9ff;
  box-shadow: 0 0 0 0.2rem rgba(37, 99, 235, 0.1);
}

.input-group .form-control {
  border-radius: 8px 0 0 8px;
}

.input-group .btn {
  border-radius: 0 8px 8px 0;
}

.btn {
  border-radius: 8px;
  font-weight: 600;
}

.image-preview {
  min-height: 230px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  background: #f9fafc;
  border: 2px dashed #d6dce7;
  border-radius: 12px;
}

.image-preview img {
  width: 100%;
  height: 260px;
  object-fit: contain;
}

.variant-item {
  background: #fff;
  transition: border-color 0.2s ease;
}

.variant-item:focus-within {
  border-color: #86a9ff !important;
}

.variant-summary {
  background: #f5f7fb;
  border: 1px solid #e5eaf2;
}

@media (max-width: 767px) {
  .product-main > .container-fluid {
    padding-left: 12px !important;
    padding-right: 12px !important;
  }
}
</style>
