<template>
  <div class="slider-layout">
    <!-- Sidebar -->
    <SidebarMenuView />

    <!-- Main Content -->
    <main class="main-content">
      <div class="slider-page">

        <!-- Page Header -->
        <div class="page-header">
          <div>
            <div class="breadcrumb">
              <span>Dashboard</span>
              <i class="bi bi-chevron-right"></i>
              <span>E-commerce</span>
              <i class="bi bi-chevron-right"></i>
              <span class="active">Slider Management</span>
            </div>

            <h3>Slider Management</h3>
            <p>Manage your e-commerce website banners and promotional sliders.</p>
          </div>

          <button class="btn-primary" @click="openAddModal">
            <i class="bi bi-plus-lg"></i>
            Add New Slider
          </button>
        </div>

        <!-- API Error -->
        <div v-if="errorMessage" class="alert-error">
          <i class="bi bi-exclamation-circle"></i>
          {{ errorMessage }}
          <button type="button" @click="errorMessage = ''">
            <i class="bi bi-x-lg"></i>
          </button>
        </div>

        <!-- Success -->
        <div v-if="successMessage" class="alert-success">
          <i class="bi bi-check-circle"></i>
          {{ successMessage }}
          <button type="button" @click="successMessage = ''">
            <i class="bi bi-x-lg"></i>
          </button>
        </div>

        <!-- Statistics -->
        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-icon purple">
              <i class="bi bi-images"></i>
            </div>
            <div>
              <p>Total Sliders</p>
              <h4>{{ slides.length }}</h4>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon green">
              <i class="bi bi-check-circle"></i>
            </div>
            <div>
              <p>Active Sliders</p>
              <h4>{{ activeCount }}</h4>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon orange">
              <i class="bi bi-eye-slash"></i>
            </div>
            <div>
              <p>Inactive Sliders</p>
              <h4>{{ slides.length - activeCount }}</h4>
            </div>
          </div>
        </div>

        <!-- Slider List -->
        <div class="content-card">
          <div class="section-header">
            <div>
              <h5>Website Sliders</h5>
              <p>Manage your homepage promotional banners.</p>
            </div>

            <div class="search-box">
              <i class="bi bi-search"></i>
              <input
                v-model="searchQuery"
                type="text"
                placeholder="Search slider..."
              />
            </div>
          </div>

          <!-- Loading -->
          <div v-if="loading" class="loading-state">
            <div class="spinner"></div>
            <p>Loading sliders...</p>
          </div>

          <!-- Cards -->
          <div v-else-if="filteredSlides.length" class="slider-grid">
            <div
              v-for="slide in filteredSlides"
              :key="slide.id"
              class="slider-card"
            >
              <!-- Image Preview -->
              <div
                class="slider-image"
                :style="slide.imageUrl
                  ? { backgroundImage: `linear-gradient(90deg, rgba(0,0,0,.65), rgba(0,0,0,.08)), url('${slide.imageUrl}')` }
                  : {}"
              >
                <div v-if="!slide.imageUrl" class="no-image">
                  <i class="bi bi-image"></i>
                  <span>No Image</span>
                </div>

                <div class="image-content">
                  <span class="image-slogan">{{ slide.slogan }}</span>
                  <h3>{{ slide.title }}</h3>
                  <p>{{ slide.description }}</p>

                  <span class="preview-button">
                    {{ slide.buttonText }}
                  </span>
                </div>

                <span
                  class="status-badge"
                  :class="slide.status === 'Active' ? 'active' : 'inactive'"
                >
                  <i class="bi bi-circle-fill"></i>
                  {{ slide.status }}
                </span>
              </div>

              <!-- Details -->
              <div class="slider-info">
                <div class="slider-info-text">
                  <h6>{{ slide.title }}</h6>
                  <p>{{ slide.slogan }}</p>

                  <a
                    v-if="slide.buttonLink"
                    :href="slide.buttonLink"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="link-preview"
                  >
                    <i class="bi bi-link-45deg"></i>
                    {{ slide.buttonLink }}
                  </a>
                </div>

                <div class="action-buttons">
                  <button
                    class="action-btn edit"
                    title="Edit"
                    :disabled="actionLoading === slide.id"
                    @click="openEditModal(slide)"
                  >
                    <i class="bi bi-pencil-square"></i>
                  </button>

                  <button
                    class="action-btn toggle"
                    :title="slide.status === 'Active' ? 'Deactivate' : 'Activate'"
                    :disabled="actionLoading === slide.id"
                    @click="toggleStatus(slide)"
                  >
                    <i
                      :class="slide.status === 'Active'
                        ? 'bi bi-eye-slash'
                        : 'bi bi-eye'"
                    ></i>
                  </button>

                  <button
                    class="action-btn delete"
                    title="Delete"
                    :disabled="actionLoading === slide.id"
                    @click="deleteSlide(slide.id)"
                  >
                    <i class="bi bi-trash3"></i>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Empty State -->
          <div v-else class="empty-state">
            <div class="empty-icon">
              <i class="bi bi-images"></i>
            </div>

            <h5>
              {{ searchQuery ? 'No matching sliders' : 'No sliders added yet' }}
            </h5>

            <p>
              {{
                searchQuery
                  ? 'Try another search keyword.'
                  : 'Create your first promotional slider for your online store.'
              }}
            </p>

            <button
              v-if="!searchQuery"
              class="btn-primary"
              @click="openAddModal"
            >
              <i class="bi bi-plus-lg"></i>
              Create First Slider
            </button>
          </div>
        </div>
      </div>
    </main>

    <!-- Add/Edit Modal -->
    <div
      v-if="showModal"
      class="modal-backdrop-custom"
      @click.self="closeModal"
    >
      <div class="slider-modal">

        <!-- Modal Header -->
        <div class="modal-header">
          <div class="modal-heading">
            <div class="modal-icon">
              <i class="bi bi-images"></i>
            </div>

            <div>
              <h5>{{ isEditing ? 'Edit Slider' : 'Create New Slider' }}</h5>
              <p>
                {{
                  isEditing
                    ? 'Update your promotional slider information.'
                    : 'Add a new banner to your e-commerce website.'
                }}
              </p>
            </div>
          </div>

          <button class="close-btn" type="button" @click="closeModal">
            <i class="bi bi-x-lg"></i>
          </button>
        </div>

        <!-- Form -->
        <form @submit.prevent="saveSlide">
          <div class="modal-body">

            <!-- Image Upload -->
            <div class="form-group">
              <label>Slider Image <span>*</span></label>

              <div
                class="upload-area"
                :class="{ 'has-image': imagePreview }"
                @click="triggerFileInput"
                @dragover.prevent
                @drop.prevent="handleDrop"
              >
                <input
                  ref="fileInput"
                  type="file"
                  accept="image/png,image/jpeg,image/jpg,image/webp"
                  hidden
                  @change="handleImageUpload"
                />

                <template v-if="imagePreview">
                  <img :src="imagePreview" alt="Slider preview" />

                  <div class="image-overlay">
                    <i class="bi bi-camera"></i>
                    <span>Change Image</span>
                  </div>
                </template>

                <template v-else>
                  <div class="upload-icon">
                    <i class="bi bi-cloud-arrow-up"></i>
                  </div>
                  <h6>Upload Slider Image</h6>
                  <p>Click to browse or drag and drop an image</p>
                  <span>PNG, JPG, WEBP (Recommended: 1920 × 700 px)</span>
                </template>
              </div>

              <div v-if="imagePreview" class="image-actions">
                <span>
                  <i class="bi bi-check-circle-fill"></i>
                  Image selected
                </span>

                <button type="button" @click="removeImage">
                  <i class="bi bi-trash"></i>
                  Remove Image
                </button>
              </div>

              <small class="helper-text">
                Use a high-quality landscape image for the best website appearance.
              </small>
            </div>

            <!-- Slogan -->
            <div class="form-group">
              <label for="slogan">Slider Slogan <span>*</span></label>
              <input
                id="slogan"
                v-model="form.slogan"
                type="text"
                placeholder="e.g. New Collection 2026"
                maxlength="100"
                required
              />
              <small class="helper-text">A short promotional message.</small>
            </div>

            <!-- Title -->
            <div class="form-group">
              <label for="title">Slider Title <span>*</span></label>
              <input
                id="title"
                v-model="form.title"
                type="text"
                placeholder="e.g. Discover Your Style"
                maxlength="150"
                required
              />
              <small class="helper-text">The main heading of your slider.</small>
            </div>

            <!-- Description -->
            <div class="form-group">
              <label for="description">Slider Description <span>*</span></label>
              <textarea
                id="description"
                v-model="form.description"
                rows="3"
                placeholder="Write a short description about your promotion..."
                maxlength="500"
                required
              ></textarea>
              <small class="helper-text">Describe your offer or collection.</small>
            </div>

            <!-- Button Settings -->
            <div class="button-settings">
              <div class="settings-heading">
                <div class="settings-icon">
                  <i class="bi bi-cursor"></i>
                </div>

                <div>
                  <h6>Call To Action Button</h6>
                  <p>Configure the button displayed on your slider.</p>
                </div>
              </div>

              <div class="form-group">
                <label for="buttonText">Button Text <span>*</span></label>
                <input
                  id="buttonText"
                  v-model="form.buttonText"
                  type="text"
                  placeholder="e.g. Shop Now"
                  maxlength="40"
                  required
                />
              </div>

              <div class="form-group">
                <label for="buttonLink">Button Link <span>*</span></label>

                <div class="input-with-icon">
                  <i class="bi bi-link-45deg"></i>
                  <input
                    id="buttonLink"
                    v-model="form.buttonLink"
                    type="text"
                    placeholder="e.g. /products or https://example.com"
                    required
                  />
                </div>

                <small class="helper-text">
                  Enter the page URL where visitors should go after clicking the button.
                </small>
              </div>
            </div>

            <!-- Live Preview -->
            <div class="live-preview-section">
              <div class="preview-heading">
                <span><i class="bi bi-eye"></i> Live Preview</span>
                <span>Preview</span>
              </div>

              <div
                class="live-preview"
                :style="imagePreview
                  ? { backgroundImage: `linear-gradient(90deg, rgba(0,0,0,.72), rgba(0,0,0,.12)), url('${imagePreview}')` }
                  : {}"
              >
                <div v-if="!imagePreview" class="preview-placeholder">
                  <i class="bi bi-image"></i>
                  <span>Slider image preview</span>
                </div>

                <div class="live-preview-content">
                  <span>{{ form.slogan || 'Your slider slogan' }}</span>
                  <h3>{{ form.title || 'Your Slider Title' }}</h3>
                  <p>
                    {{ form.description || 'Your slider description will appear here.' }}
                  </p>
                  <span class="live-button">
                    {{ form.buttonText || 'Shop Now' }}
                    <i class="bi bi-arrow-right"></i>
                  </span>
                </div>
              </div>
            </div>

            <!-- Status -->
            <div class="status-field">
              <div>
                <h6>Slider Status</h6>
                <p>Choose whether this slider is visible on your website.</p>
              </div>

              <label class="switch">
                <input type="checkbox" v-model="form.status" />
                <span class="switch-slider"></span>
              </label>
            </div>
          </div>

          <!-- Footer -->
          <div class="modal-footer">
            <button
              type="button"
              class="btn-cancel"
              @click="closeModal"
              :disabled="saving"
            >
              Cancel
            </button>

            <button type="submit" class="btn-primary" :disabled="saving">
              <i
                :class="saving
                  ? 'bi bi-arrow-repeat'
                  : isEditing
                    ? 'bi bi-check-lg'
                    : 'bi bi-plus-lg'"
              ></i>

              {{
                saving
                  ? 'Saving...'
                  : isEditing
                    ? 'Update Slider'
                    : 'Save Slider'
              }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Delete Confirmation -->
    <div
      v-if="deleteTarget !== null"
      class="modal-backdrop-custom"
      @click.self="deleteTarget = null"
    >
      <div class="confirm-modal">
        <div class="delete-icon">
          <i class="bi bi-trash3"></i>
        </div>

        <h5>Delete Slider?</h5>
        <p>Are you sure you want to delete this slider? This action cannot be undone.</p>

        <div class="confirm-actions">
          <button
            class="btn-cancel"
            @click="deleteTarget = null"
            :disabled="deleting"
          >
            Cancel
          </button>

          <button
            class="btn-delete-confirm"
            @click="confirmDelete"
            :disabled="deleting"
          >
            <i class="bi bi-trash3"></i>
            {{ deleting ? 'Deleting...' : 'Delete' }}
          </button>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import api from '@/services/api'
import SidebarMenuView from './SidebarMenuView.vue'

// --------------------------------------------------
// State
// --------------------------------------------------

const showModal = ref(false)
const isEditing = ref(false)
const editingId = ref(null)

const saving = ref(false)
const deleting = ref(false)
const loading = ref(false)
const actionLoading = ref(null)

const deleteTarget = ref(null)

const searchQuery = ref('')

const fileInput = ref(null)
const imageFile = ref(null)
const imagePreview = ref('')
const currentObjectUrl = ref(null)
const existingImageRemoved = ref(false)

const slides = ref([])

const errorMessage = ref('')
const successMessage = ref('')

// --------------------------------------------------
// Form
// --------------------------------------------------

const defaultForm = () => ({
  slogan: '',
  title: '',
  description: '',
  buttonText: 'Shop Now',
  buttonLink: '',
  status: true,
})

const form = ref(defaultForm())

// --------------------------------------------------
// Computed
// --------------------------------------------------

const activeCount = computed(() => {
  return slides.value.filter(slide => slide.status === 'Active').length
})

const filteredSlides = computed(() => {
  const query = searchQuery.value.toLowerCase().trim()

  if (!query) return slides.value

  return slides.value.filter(slide =>
    String(slide.slogan || '').toLowerCase().includes(query) ||
    String(slide.title || '').toLowerCase().includes(query) ||
    String(slide.description || '').toLowerCase().includes(query)
  )
})

// --------------------------------------------------
// API Response Mapping
// --------------------------------------------------
// --------------------------------------------------
// API Response Mapping
// --------------------------------------------------

function getSliderImageUrl(slide) {
  const image = slide.image_url || slide.image || ''

  if (!image) return ''

  // Already full URL
  if (image.startsWith('http://') || image.startsWith('https://')) {
    return image
  }

  // Remove leading slash
  let imagePath = image.replace(/^\/+/, '')

  // Remove storage/ if already included
  imagePath = imagePath.replace(/^storage\//, '')

  // Laravel public storage URL
  return `https://shop.shahedislam.xyz/storage/${imagePath}`
}

function mapSlider(slide) {
  return {
    id: slide.id,
    slogan: slide.slogan || '',
    title: slide.title || '',
    description: slide.description || '',
    buttonText: slide.button_text || '',
    buttonLink: slide.button_link || '',

    status:
      String(slide.status || '').toLowerCase() === 'active'
        ? 'Active'
        : 'Inactive',

    imageUrl: getSliderImageUrl(slide),
  }
}
// --------------------------------------------------
// Load Sliders (GET /api/sliders)
// --------------------------------------------------

async function fetchSlides() {
  loading.value = true
  errorMessage.value = ''

  try {
    const response = await api.get('/sliders')
    const data = response.data

    const sliderList = Array.isArray(data)
      ? data
      : data.sliders || data.data || []

    slides.value = sliderList.map(mapSlider)
  } catch (error) {
    console.error('Slider loading error:', error)
    errorMessage.value =
      error.response?.data?.message ||
      'Unable to load sliders. Please check your connection.'
  } finally {
    loading.value = false
  }
}

// --------------------------------------------------
// Open Add / Edit Modal
// --------------------------------------------------

function openAddModal() {
  isEditing.value = false
  editingId.value = null
  resetForm()
  errorMessage.value = ''
  showModal.value = true
}

function openEditModal(slide) {
  isEditing.value = true
  editingId.value = slide.id
  resetForm()

  form.value = {
    slogan: slide.slogan,
    title: slide.title,
    description: slide.description,
    buttonText: slide.buttonText,
    buttonLink: slide.buttonLink,
    status: slide.status === 'Active',
  }

  imagePreview.value = slide.imageUrl || ''
  showModal.value = true
}

function resetForm() {
  releaseObjectUrl()
  form.value = defaultForm()
  imageFile.value = null
  imagePreview.value = ''
  existingImageRemoved.value = false

  if (fileInput.value) {
    fileInput.value.value = ''
  }
}

function closeModal() {
  if (saving.value) return
  showModal.value = false
  resetForm()
}

// --------------------------------------------------
// Image Upload
// --------------------------------------------------

function triggerFileInput() {
  fileInput.value?.click()
}

function handleImageUpload(event) {
  const file = event.target.files?.[0]
  if (!file) return
  processImage(file)
  event.target.value = ''
}

function handleDrop(event) {
  const file = event.dataTransfer.files?.[0]
  if (!file) return
  processImage(file)
}

function processImage(file) {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']

  if (!allowedTypes.includes(file.type)) {
    alert('Please upload a JPG, PNG or WEBP image.')
    return
  }

  if (file.size > 5 * 1024 * 1024) {
    alert('Image size must be less than 5MB.')
    return
  }

  releaseObjectUrl()
  imageFile.value = file
  existingImageRemoved.value = false
  currentObjectUrl.value = URL.createObjectURL(file)
  imagePreview.value = currentObjectUrl.value
}

function releaseObjectUrl() {
  if (currentObjectUrl.value) {
    URL.revokeObjectURL(currentObjectUrl.value)
    currentObjectUrl.value = null
  }
}

function removeImage() {
  releaseObjectUrl()
  imageFile.value = null
  imagePreview.value = ''

  if (fileInput.value) {
    fileInput.value.value = ''
  }

  existingImageRemoved.value = isEditing.value
}

// --------------------------------------------------
// Validate Form
// --------------------------------------------------

function isValidLink(value) {
  const link = String(value || '').trim()

  if (!link) return false

  // Internal path: /products অথবা products
  if (!link.includes('://')) {
    const path = link.startsWith('/') ? link : `/${link}`

    return /^\/[^\s]*$/.test(path)
  }

  // External HTTP/HTTPS URL
  try {
    const parsed = new URL(link)

    return (
      (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
      !!parsed.hostname
    )
  } catch {
    return false
  }
}
function validateForm() {
  if (
    !form.value.slogan.trim() ||
    !form.value.title.trim() ||
    !form.value.description.trim() ||
    !form.value.buttonText.trim() ||
    !form.value.buttonLink.trim()
  ) {
    errorMessage.value = 'Please fill in all required fields.'
    return false
  }

  if (!isEditing.value && !imageFile.value) {
    errorMessage.value = 'Please upload a slider image.'
    return false
  }

  if (isEditing.value && existingImageRemoved.value && !imageFile.value) {
    errorMessage.value = 'Please upload a replacement image.'
    return false
  }

  if (!isValidLink(form.value.buttonLink)) {
    errorMessage.value =
      'Please enter a valid internal path (e.g. /products) or HTTP/HTTPS URL.'
    return false
  }

  return true
}

// --------------------------------------------------
// Save Slider - Create / Update
// --------------------------------------------------

async function saveSlide() {
  errorMessage.value = ''
  successMessage.value = ''

  if (!validateForm()) return

  saving.value = true

  try {
    const payload = new FormData()

    payload.append('slogan', form.value.slogan.trim())
    payload.append('title', form.value.title.trim())
    payload.append('description', form.value.description.trim())
    payload.append('button_text', form.value.buttonText.trim())
    payload.append('button_link', form.value.buttonLink.trim())
    payload.append('status', form.value.status ? 'active' : 'inactive')

    if (imageFile.value) {
      payload.append('image', imageFile.value)
    }

    if (isEditing.value) {
      await api.post(`/sliders/${editingId.value}`, payload)
      successMessage.value = 'Slider updated successfully.'
    } else {
      await api.post('/sliders', payload)
      successMessage.value = 'Slider created successfully.'
    }

    showModal.value = false
    resetForm()
    isEditing.value = false
    editingId.value = null

    await fetchSlides()
  } catch (error) {
    console.error('Slider save error:', error)

    const validationErrors = Object.values(
      error.response?.data?.errors || {}
    ).flat()

    errorMessage.value =
      validationErrors.join(' ') ||
      error.response?.data?.message ||
      'Failed to save slider. Please try again.'
  } finally {
    saving.value = false
  }
}

// --------------------------------------------------
// Toggle Active / Inactive
// --------------------------------------------------

async function toggleStatus(slide) {
  errorMessage.value = ''
  successMessage.value = ''
  actionLoading.value = slide.id

  try {
    await api.patch(`/sliders/${slide.id}/status`)
    await fetchSlides()
    successMessage.value = 'Slider status updated successfully.'
  } catch (error) {
    console.error('Slider status error:', error)
    errorMessage.value =
      error.response?.data?.message || 'Unable to update slider status.'
  } finally {
    actionLoading.value = null
  }
}

// --------------------------------------------------
// Delete Slider
// --------------------------------------------------

function deleteSlide(id) {
  deleteTarget.value = id
}

async function confirmDelete() {
  if (deleteTarget.value === null) return

  deleting.value = true
  errorMessage.value = ''
  successMessage.value = ''

  try {
    await api.delete(`/sliders/${deleteTarget.value}`)
    slides.value = slides.value.filter(slide => slide.id !== deleteTarget.value)
    deleteTarget.value = null
    successMessage.value = 'Slider deleted successfully.'
  } catch (error) {
    console.error('Slider delete error:', error)
    errorMessage.value =
      error.response?.data?.message || 'Unable to delete slider.'
  } finally {
    deleting.value = false
  }
}

// --------------------------------------------------
// Lifecycle
// --------------------------------------------------

onMounted(() => {
  fetchSlides()
})

onBeforeUnmount(() => {
  releaseObjectUrl()
})
</script>
<style scoped>
* {
  box-sizing: border-box;
}

.slider-layout {
  display: flex;
  align-items: stretch;
  width: 100%;
  min-height: 100vh;
  background: #f5f7fb;
  color: #202938;
}

/* Main content */
.main-content {
  flex: 1;
  min-width: 0;
  min-height: 100vh;
  margin-left: 0;
  transition: none;
}

.slider-page {
  padding: 28px;
  max-width: 1600px;
  margin: 0 auto;
}

/* Header */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  margin-bottom: 26px;
}

.breadcrumb {
  display: flex;
  align-items: center;
  gap: 9px;
  color: #98a1b2;
  font-size: 12px;
  margin-bottom: 11px;
}

.breadcrumb i {
  font-size: 9px;
}

.breadcrumb .active {
  color: #2563eb;
  font-weight: 650;
}

.page-header h3 {
  font-size: 25px;
  font-weight: 750;
  margin: 0 0 7px;
  color: #172033;
}

.page-header p {
  font-size: 13px;
  color: #929aaa;
  margin: 0;
}

/* Buttons */
.btn-primary {
  border: 1px solid #2563eb;
  background: #2563eb;
  color: white;
  padding: 11px 18px;
  border-radius: 9px;
  font-size: 13px;
  font-weight: 650;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  transition: 0.2s;
  white-space: nowrap;
}

.btn-primary:hover {
  background: #1d4ed8;
  border-color: #1d4ed8;
  box-shadow: 0 5px 15px rgba(37, 99, 235, 0.18);
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* API Messages */
.alert-error,
.alert-success {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 15px;
  border-radius: 8px;
  font-size: 12px;
  margin-bottom: 18px;
}

.alert-error {
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #b91c1c;
}

.alert-success {
  background: #ecfdf5;
  border: 1px solid #bbf7d0;
  color: #15803d;
}

.alert-error button,
.alert-success button {
  margin-left: auto;
  border: 0;
  background: transparent;
  color: inherit;
  cursor: pointer;
}

/* Loading */
.loading-state {
  min-height: 220px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  color: #929aaa;
  font-size: 12px;
}

.loading-state p {
  margin: 0;
}

.spinner {
  width: 34px;
  height: 34px;
  border: 3px solid #dbeafe;
  border-top-color: #2563eb;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* Stats */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 17px;
  margin-bottom: 25px;
}

.stat-card {
  background: white;
  border: 1px solid #edf0f5;
  border-radius: 13px;
  padding: 19px;
  display: flex;
  align-items: center;
  gap: 15px;
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 21px;
}

.stat-icon.purple {
  color: #805ad5;
  background: #f0ebff;
}

.stat-icon.green {
  color: #16a36a;
  background: #e8f8ef;
}

.stat-icon.orange {
  color: #e88b24;
  background: #fff3e6;
}

.stat-card p {
  color: #929aaa;
  font-size: 12px;
  margin: 0 0 5px;
}

.stat-card h4 {
  color: #202938;
  font-size: 23px;
  font-weight: 750;
  margin: 0;
}

/* Content */
.content-card {
  background: white;
  border: 1px solid #edf0f5;
  border-radius: 14px;
  padding: 22px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
  margin-bottom: 22px;
}

.section-header h5 {
  font-size: 16px;
  font-weight: 700;
  margin: 0 0 6px;
}

.section-header p {
  color: #929aaa;
  font-size: 12px;
  margin: 0;
}

.search-box {
  display: flex;
  align-items: center;
  gap: 9px;
  border: 1px solid #e6eaf0;
  border-radius: 8px;
  padding: 9px 12px;
  min-width: 230px;
  color: #929aaa;
}

.search-box input {
  border: none;
  outline: none;
  width: 100%;
  font-size: 12px;
  color: #202938;
}

/* Slider cards */
.slider-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 22px;
}

.slider-card {
  border: 1px solid #edf0f5;
  border-radius: 12px;
  overflow: hidden;
  background: white;
  transition: 0.2s;
}

.slider-card:hover {
  border-color: #cbd8f5;
  box-shadow: 0 7px 22px rgba(30, 50, 90, 0.07);
}

.slider-image {
  height: 225px;
  position: relative;
  overflow: hidden;
  background: linear-gradient(120deg, #172554, #2563eb);
  background-size: cover;
  background-position: center;
  display: flex;
  align-items: center;
  padding: 25px;
  color: white;
}

.no-image {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 7px;
  color: rgba(255, 255, 255, 0.6);
}

.no-image i {
  font-size: 35px;
}

.no-image span {
  font-size: 11px;
}

.image-content {
  position: relative;
  z-index: 1;
  max-width: 80%;
}

.image-slogan {
  color: #dbeafe;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 2px;
  text-transform: uppercase;
}

.image-content h3 {
  font-size: 25px;
  font-weight: 800;
  line-height: 1.2;
  margin: 9px 0;
}

.image-content p {
  color: rgba(255, 255, 255, 0.85);
  font-size: 11px;
  line-height: 1.6;
  margin: 0 0 13px;
}

.preview-button {
  display: inline-block;
  background: white;
  color: #1d4ed8;
  padding: 7px 13px;
  border-radius: 5px;
  font-size: 10px;
  font-weight: 700;
}

.status-badge {
  position: absolute;
  top: 13px;
  right: 13px;
  z-index: 2;
  padding: 5px 9px;
  border-radius: 20px;
  font-size: 10px;
  font-weight: 650;
  display: flex;
  align-items: center;
  gap: 6px;
}

.status-badge i {
  font-size: 6px;
}

.status-badge.active {
  background: #dcfce7;
  color: #15803d;
}

.status-badge.inactive {
  background: #f1f2f5;
  color: #6b7280;
}

.slider-info {
  padding: 15px 17px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.slider-info-text {
  min-width: 0;
}

.slider-info h6 {
  font-size: 13px;
  font-weight: 700;
  margin: 0 0 5px;
  color: #202938;
}

.slider-info p {
  font-size: 11px;
  color: #929aaa;
  margin: 0 0 5px;
}

.link-preview {
  color: #2563eb;
  font-size: 10px;
  text-decoration: none;
  overflow-wrap: anywhere;
}

.action-buttons {
  display: flex;
  gap: 7px;
  flex-shrink: 0;
}

.action-btn {
  width: 32px;
  height: 32px;
  border: 1px solid #edf0f5;
  border-radius: 7px;
  background: white;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 13px;
  transition: 0.2s;
}

.action-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.action-btn.edit {
  color: #2563eb;
}

.action-btn.edit:hover {
  background: #eff6ff;
}

.action-btn.toggle {
  color: #0d9488;
}

.action-btn.toggle:hover {
  background: #f0fdfa;
}

.action-btn.delete {
  color: #ef4444;
}

.action-btn.delete:hover {
  background: #fef2f2;
}

/* Empty State */
.empty-state {
  text-align: center;
  padding: 55px 15px;
}

.empty-icon {
  width: 65px;
  height: 65px;
  border-radius: 18px;
  background: #eff6ff;
  color: #2563eb;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 27px;
  margin: 0 auto 15px;
}

.empty-state h5 {
  font-size: 16px;
  font-weight: 700;
  margin-bottom: 7px;
}

.empty-state p {
  color: #929aaa;
  font-size: 12px;
  margin-bottom: 18px;
}

/* Modal */
.modal-backdrop-custom {
  position: fixed;
  inset: 0;
  z-index: 2000;
  background: rgba(15, 23, 42, 0.58);
  backdrop-filter: blur(3px);
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 18px;
  overflow-y: auto;
}

.slider-modal {
  width: 100%;
  max-width: 650px;
  max-height: 94vh;
  background: white;
  border-radius: 15px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  margin: auto;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
}

.modal-header {
  padding: 19px 23px;
  border-bottom: 1px solid #edf0f5;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;
}

.modal-heading {
  display: flex;
  align-items: center;
  gap: 13px;
}

.modal-icon {
  width: 43px;
  height: 43px;
  border-radius: 11px;
  background: #eff6ff;
  color: #2563eb;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 19px;
}

.modal-header h5 {
  font-size: 16px;
  font-weight: 750;
  margin: 0 0 5px;
}

.modal-header p {
  font-size: 11px;
  color: #929aaa;
  margin: 0;
}

.close-btn {
  width: 32px;
  height: 32px;
  border: none;
  border-radius: 7px;
  background: #f4f5f8;
  color: #64748b;
  display: flex;
  justify-content: center;
  align-items: center;
}

.close-btn:hover {
  background: #fee2e2;
  color: #dc2626;
}

.modal-body {
  padding: 22px 23px;
  overflow-y: auto;
}

.form-group {
  margin-bottom: 18px;
}

.form-group label {
  display: block;
  font-size: 12px;
  font-weight: 650;
  color: #344054;
  margin-bottom: 8px;
}

.form-group label span {
  color: #ef4444;
}

.form-group input,
.form-group textarea {
  width: 100%;
  border: 1px solid #e1e5ec;
  border-radius: 8px;
  padding: 11px 13px;
  outline: none;
  font-size: 12px;
  color: #202938;
  background: white;
  transition: 0.2s;
}

.form-group input:focus,
.form-group textarea:focus {
  border-color: #6b9bfa;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.08);
}

.form-group textarea {
  resize: vertical;
  min-height: 90px;
}

.helper-text {
  display: block;
  color: #98a1b2;
  font-size: 10px;
  margin-top: 6px;
}

/* Upload */
.upload-area {
  min-height: 185px;
  border: 2px dashed #cbd5e1;
  border-radius: 11px;
  background: #f8faff;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  cursor: pointer;
  overflow: hidden;
  position: relative;
  transition: 0.2s;
}

.upload-area:hover {
  border-color: #2563eb;
  background: #f1f6ff;
}

.upload-area.has-image {
  height: 230px;
  border-style: solid;
  border-color: #dce5f4;
  background: #f8fafc;
}

.upload-area img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  position: absolute;
  inset: 0;
}

.upload-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  background: #e8f0ff;
  color: #2563eb;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 23px;
  margin-bottom: 10px;
}

.upload-area h6 {
  font-size: 13px;
  font-weight: 700;
  margin: 0 0 6px;
}

.upload-area p {
  font-size: 11px;
  color: #8290a4;
  margin: 0 0 8px;
}

.upload-area > span {
  font-size: 10px;
  color: #a0a8b6;
}

.image-overlay {
  position: absolute;
  inset: 0;
  background: rgba(15, 23, 42, 0.5);
  color: white;
  opacity: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 7px;
  transition: 0.2s;
}

.image-overlay i {
  font-size: 24px;
}

.image-overlay span {
  font-size: 12px;
  font-weight: 650;
}

.upload-area.has-image:hover .image-overlay {
  opacity: 1;
}

.image-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 9px;
}

.image-actions span {
  font-size: 11px;
  color: #16a36a;
}

.image-actions button {
  border: none;
  background: transparent;
  color: #ef4444;
  font-size: 11px;
  font-weight: 600;
}

/* Button settings */
.button-settings {
  padding: 16px;
  border: 1px solid #e8edf5;
  border-radius: 11px;
  background: #fafbff;
  margin-bottom: 20px;
}

.settings-heading {
  display: flex;
  align-items: center;
  gap: 11px;
  margin-bottom: 18px;
}

.settings-icon {
  width: 37px;
  height: 37px;
  border-radius: 9px;
  background: #eaf1ff;
  color: #2563eb;
  display: flex;
  justify-content: center;
  align-items: center;
}

.settings-heading h6 {
  font-size: 12px;
  font-weight: 700;
  margin: 0 0 4px;
}

.settings-heading p {
  font-size: 10px;
  color: #929aaa;
  margin: 0;
}

.button-settings .form-group:last-child {
  margin-bottom: 0;
}

.input-with-icon {
  position: relative;
}

.input-with-icon > i {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: #929aaa;
}

.input-with-icon input {
  padding-left: 35px;
}

/* Live Preview */
.live-preview-section {
  margin-bottom: 20px;
}

.preview-heading {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
  color: #64748b;
  font-size: 11px;
  font-weight: 650;
}

.preview-heading span:first-child {
  display: flex;
  align-items: center;
  gap: 7px;
}

.preview-heading span:last-child {
  color: #2563eb;
}

.live-preview {
  min-height: 190px;
  border-radius: 10px;
  padding: 22px;
  background: linear-gradient(120deg, #172554, #2563eb);
  background-size: cover;
  background-position: center;
  position: relative;
  overflow: hidden;
  display: flex;
  align-items: center;
  color: white;
}

.preview-placeholder {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  color: rgba(255, 255, 255, 0.35);
}

.preview-placeholder i {
  font-size: 30px;
}

.preview-placeholder span {
  font-size: 10px;
}

.live-preview-content {
  position: relative;
  z-index: 1;
  max-width: 85%;
}

.live-preview-content > span:first-child {
  color: #dbeafe;
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 1.5px;
  text-transform: uppercase;
}

.live-preview-content h3 {
  font-size: 22px;
  font-weight: 800;
  margin: 8px 0;
}

.live-preview-content p {
  font-size: 11px;
  line-height: 1.6;
  margin: 0 0 12px;
  color: rgba(255, 255, 255, 0.85);
}

.live-button {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 7px 12px;
  border-radius: 5px;
  background: white;
  color: #1d4ed8;
  font-size: 10px;
  font-weight: 700;
}

/* Status */
.status-field {
  padding: 15px;
  border: 1px solid #e8edf5;
  border-radius: 9px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
}

.status-field h6 {
  font-size: 12px;
  font-weight: 700;
  margin: 0 0 5px;
}

.status-field p {
  font-size: 10px;
  color: #929aaa;
  margin: 0;
}

/* Switch */
.switch {
  position: relative;
  display: inline-block;
  width: 42px;
  height: 23px;
  flex-shrink: 0;
}

.switch input {
  opacity: 0;
  width: 0;
  height: 0;
}

.switch-slider {
  position: absolute;
  inset: 0;
  cursor: pointer;
  background: #cbd5e1;
  border-radius: 30px;
  transition: 0.2s;
}

.switch-slider::before {
  content: '';
  position: absolute;
  height: 17px;
  width: 17px;
  left: 3px;
  bottom: 3px;
  background: white;
  border-radius: 50%;
  transition: 0.2s;
}

.switch input:checked + .switch-slider {
  background: #2563eb;
}

.switch input:checked + .switch-slider::before {
  transform: translateX(19px);
}

/* Modal footer */
.modal-footer {
  padding: 15px 23px;
  border-top: 1px solid #edf0f5;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  flex-shrink: 0;
}

.btn-cancel,
.btn-delete-confirm {
  border-radius: 8px;
  padding: 10px 17px;
  font-size: 12px;
  font-weight: 650;
  display: inline-flex;
  align-items: center;
  gap: 7px;
}

.btn-cancel {
  border: 1px solid #e1e5ec;
  color: #64748b;
  background: white;
}

.btn-cancel:hover {
  background: #f8fafc;
}

.btn-cancel:disabled,
.btn-delete-confirm:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Delete modal */
.confirm-modal {
  width: 100%;
  max-width: 390px;
  padding: 28px;
  background: white;
  border-radius: 14px;
  text-align: center;
}

.delete-icon {
  width: 55px;
  height: 55px;
  border-radius: 15px;
  background: #fef2f2;
  color: #ef4444;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 22px;
  margin: 0 auto 14px;
}

.confirm-modal h5 {
  font-size: 17px;
  font-weight: 750;
  margin-bottom: 8px;
}

.confirm-modal p {
  font-size: 12px;
  line-height: 1.6;
  color: #929aaa;
  margin-bottom: 20px;
}

.confirm-actions {
  display: flex;
  justify-content: center;
  gap: 10px;
}

.btn-delete-confirm {
  border: 1px solid #dc2626;
  background: #dc2626;
  color: white;
}

.btn-delete-confirm:hover {
  background: #b91c1c;
}

/* Responsive */
@media (max-width: 1100px) {
  .slider-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 950px) {
  .main-content {
    width: 100%;
    min-width: 0;
    margin-left: 0;
  }
}

@media (max-width: 768px) {
  .slider-page {
    padding: 18px;
  }

  .page-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .stats-grid {
    grid-template-columns: 1fr;
    gap: 12px;
  }

  .section-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .search-box {
    width: 100%;
  }
}

@media (max-width: 480px) {
  .slider-page {
    padding: 13px;
  }

  .content-card {
    padding: 14px;
  }

  .slider-image {
    height: 190px;
    padding: 18px;
  }

  .image-content h3 {
    font-size: 21px;
  }

  .slider-info {
    align-items: flex-start;
    flex-direction: column;
  }

  .action-buttons {
    align-self: flex-end;
  }

  .modal-backdrop-custom {
    padding: 8px;
  }

  .modal-header,
  .modal-body {
    padding: 16px;
  }

  .modal-footer {
    padding: 13px 16px;
  }

  .upload-area.has-image {
    height: 180px;
  }
}
</style>