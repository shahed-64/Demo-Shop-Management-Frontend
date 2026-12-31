
<template>
  <div class="banner-layout">
    <SidebarMenuView />

    <main class="main-content">
      <div class="banner-page">

        <!-- Header -->
        <div class="page-header">
          <div>
            <h2>Banner Management</h2>
            <p>Manage your website banners page by page.</p>
          </div>

          <button class="add-banner-btn" @click="showAddOptions = true">
            <i class="bi bi-plus-lg"></i>
            Add Banner
          </button>
        </div>

        <!-- Page Selector -->
        <div class="page-selector-card">
          <div>
            <label for="bannerPage">Select Website Page</label>
            <p>Choose a page to manage its header and footer banners.</p>
          </div>

          <select id="bannerPage" v-model="selectedPage">
            <option
              v-for="page in pageOptions"
              :key="page.value"
              :value="page.value"
            >
              {{ page.label }}
            </option>
          </select>
        </div>

        <!-- Statistics -->
        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-icon purple">
              <i class="bi bi-images"></i>
            </div>
            <div>
              <span>{{ currentPageLabel }} Banners</span>
              <h3>{{ pageBanners.length }} / 2</h3>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon blue">
              <i class="bi bi-layout-text-window"></i>
            </div>
            <div>
              <span>Header Banner</span>
              <h3>{{ headerBanner ? '1 / 1' : '0 / 1' }}</h3>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon orange">
              <i class="bi bi-layout-text-sidebar"></i>
            </div>
            <div>
              <span>Footer Banner</span>
              <h3>{{ footerBanner ? '1 / 1' : '0 / 1' }}</h3>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon green">
              <i class="bi bi-check-circle"></i>
            </div>
            <div>
              <span>Active Banners</span>
              <h3>{{ pageBanners.filter(b => b.status).length }}</h3>
            </div>
          </div>
        </div>

        <!-- Header Banner -->
        <section class="banner-section">
          <div class="section-heading">
            <div class="section-title">
              <div class="section-icon header-icon">
                <i class="bi bi-layout-text-window"></i>
              </div>
              <div>
                <h4>Header Banner</h4>
                <p>Banner displayed in the {{ currentPageLabel }} page header area</p>
              </div>
            </div>

            <span class="slot-badge">
              {{ headerBanner ? 'Slot Occupied' : '1 Slot Available' }}
            </span>
          </div>

          <div v-if="headerBanner" class="banner-card">
            <div class="banner-preview">
              <img :src="headerBanner.image" alt="Header banner">
              <span class="preview-label">HEADER PREVIEW</span>
            </div>

            <div class="banner-details">
              <div class="banner-info">
                <span class="type-label header-label">Header Banner</span>
                <span class="status-label" :class="headerBanner.status ? 'active' : 'inactive'">
                  {{ headerBanner.status ? 'Active' : 'Inactive' }}
                </span>
              </div>

              <h3>{{ headerBanner.title }}</h3>
              <p>{{ headerBanner.description || 'No description added' }}</p>

              <div class="banner-link">
                <i class="bi bi-cursor"></i>
                {{ headerBanner.buttonText || 'No button text added' }}
              </div>

              <div class="banner-link">
                <i class="bi bi-link-45deg"></i>
                {{ headerBanner.link || 'No link added' }}
              </div>

              <div class="banner-actions">
                <button class="action-btn edit-btn" @click="editBanner(headerBanner)">
                  <i class="bi bi-pencil"></i> Edit
                </button>

                <button class="action-btn toggle-btn" @click="toggleStatus(headerBanner)">
                  <i :class="headerBanner.status ? 'bi bi-eye-slash' : 'bi bi-eye'"></i>
                  {{ headerBanner.status ? 'Deactivate' : 'Activate' }}
                </button>

                <button class="action-btn delete-btn" @click="deleteBanner(headerBanner.id)">
                  <i class="bi bi-trash"></i> Delete
                </button>
              </div>
            </div>
          </div>

          <div v-else class="empty-slot">
            <div class="empty-icon">
              <i class="bi bi-card-image"></i>
            </div>
            <h3>No Header Banner Added</h3>
            <p>Add a banner to display in the {{ currentPageLabel }} page header.</p>
            <button class="empty-add-btn" @click="openAddModal('header')">
              <i class="bi bi-plus-lg"></i> Add Header Banner
            </button>
          </div>
        </section>

        <!-- Footer Banner -->
        <section class="banner-section">
          <div class="section-heading">
            <div class="section-title">
              <div class="section-icon footer-icon">
                <i class="bi bi-layout-text-sidebar"></i>
              </div>
              <div>
                <h4>Footer Banner</h4>
                <p>Banner displayed in the {{ currentPageLabel }} page footer area</p>
              </div>
            </div>

            <span class="slot-badge">
              {{ footerBanner ? 'Slot Occupied' : '1 Slot Available' }}
            </span>
          </div>

          <div v-if="footerBanner" class="banner-card">
            <div class="banner-preview">
              <img :src="footerBanner.image" alt="Footer banner">
              <span class="preview-label">FOOTER PREVIEW</span>
            </div>

            <div class="banner-details">
              <div class="banner-info">
                <span class="type-label footer-label">Footer Banner</span>
                <span class="status-label" :class="footerBanner.status ? 'active' : 'inactive'">
                  {{ footerBanner.status ? 'Active' : 'Inactive' }}
                </span>
              </div>

              <h3>{{ footerBanner.title }}</h3>
              <p>{{ footerBanner.description || 'No description added' }}</p>

              <div class="banner-link">
                <i class="bi bi-cursor"></i>
                {{ footerBanner.buttonText || 'No button text added' }}
              </div>

              <div class="banner-link">
                <i class="bi bi-link-45deg"></i>
                {{ footerBanner.link || 'No link added' }}
              </div>

              <div class="banner-actions">
                <button class="action-btn edit-btn" @click="editBanner(footerBanner)">
                  <i class="bi bi-pencil"></i> Edit
                </button>

                <button class="action-btn toggle-btn" @click="toggleStatus(footerBanner)">
                  <i :class="footerBanner.status ? 'bi bi-eye-slash' : 'bi bi-eye'"></i>
                  {{ footerBanner.status ? 'Deactivate' : 'Activate' }}
                </button>

                <button class="action-btn delete-btn" @click="deleteBanner(footerBanner.id)">
                  <i class="bi bi-trash"></i> Delete
                </button>
              </div>
            </div>
          </div>

          <div v-else class="empty-slot">
            <div class="empty-icon">
              <i class="bi bi-card-image"></i>
            </div>
            <h3>No Footer Banner Added</h3>
            <p>Add a banner to display in the {{ currentPageLabel }} page footer.</p>
            <button class="empty-add-btn" @click="openAddModal('footer')">
              <i class="bi bi-plus-lg"></i> Add Footer Banner
            </button>
          </div>
        </section>

      </div>
    </main>

    <!-- Add Options Modal -->
    <div v-if="showAddOptions" class="modal-backdrop" @click.self="showAddOptions = false">
      <div class="option-modal">
        <button class="modal-close" @click="showAddOptions = false">
          <i class="bi bi-x-lg"></i>
        </button>

        <div class="modal-heading">
          <div class="modal-icon"><i class="bi bi-images"></i></div>
          <h3>Add New Banner</h3>
          <p>
            Choose banner position for {{ currentPageLabel }} page.
          </p>
        </div>

        <div class="option-list">
          <button
            class="banner-option"
            :disabled="!!headerBanner"
            @click="openAddModal('header')"
          >
            <div class="option-icon header-icon">
              <i class="bi bi-layout-text-window"></i>
            </div>
            <div class="option-content">
              <h4>Banner for Header</h4>
              <p>{{ headerBanner ? 'Header banner already exists on this page' : 'Display a banner in the header area' }}</p>
              <span>{{ headerBanner ? 'Slot occupied' : '1 Slot Available' }}</span>
            </div>
            <i class="bi bi-chevron-right"></i>
          </button>

          <button
            class="banner-option"
            :disabled="!!footerBanner"
            @click="openAddModal('footer')"
          >
            <div class="option-icon footer-icon">
              <i class="bi bi-layout-text-sidebar"></i>
            </div>
            <div class="option-content">
              <h4>Banner for Footer</h4>
              <p>{{ footerBanner ? 'Footer banner already exists on this page' : 'Display a banner in the footer area' }}</p>
              <span>{{ footerBanner ? 'Slot occupied' : '1 Slot Available' }}</span>
            </div>
            <i class="bi bi-chevron-right"></i>
          </button>
        </div>
      </div>
    </div>

    <!-- Create/Edit Modal -->
    <div v-if="showFormModal" class="modal-backdrop" @click.self="closeForm">
      <div class="form-modal">
        <div class="form-modal-header">
          <div>
            <span class="form-kicker">{{ editingType ? 'UPDATE BANNER' : 'NEW BANNER' }}</span>
            <h3>{{ editingType ? 'Edit Banner' : 'Create Banner' }}</h3>
            <p>
              {{ currentFormPageLabel }} -
              {{ form.type === 'header' ? 'Header Banner' : 'Footer Banner' }}
            </p>
          </div>
          <button class="modal-close" @click="closeForm">
            <i class="bi bi-x-lg"></i>
          </button>
        </div>

        <form @submit.prevent="saveBanner">
          <div class="form-body">

            <div class="form-group">
              <label>Website Page</label>
              <input
                type="text"
                :value="currentFormPageLabel"
                readonly
              >
            </div>

            <div class="form-group">
              <label>Banner Position</label>
              <input
                type="text"
                :value="form.type === 'header' ? 'Header Banner' : 'Footer Banner'"
                readonly
              >
            </div>

            <div class="form-group">
              <label>Banner Image <span>*</span></label>

              <div class="image-upload" @click="imageInput?.click()">
                <input
                  ref="imageInput"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  hidden
                  @change="handleImage"
                >

                <template v-if="imagePreview">
                  <img :src="imagePreview" alt="Banner preview">
                  <div class="change-image">
                    <i class="bi bi-camera"></i> Change Image
                  </div>
                </template>

                <template v-else>
                  <i class="bi bi-cloud-arrow-up upload-icon"></i>
                  <h4>Upload Banner Image</h4>
                  <p>JPG, PNG or WEBP (Maximum 5MB)</p>
                </template>
              </div>
            </div>

            <div class="form-group">
              <label>Banner Title <span>*</span></label>
              <input v-model="form.title" type="text" placeholder="Enter banner title" required>
            </div>

            <div class="form-group">
              <label>Description</label>
              <textarea v-model="form.description" rows="3" placeholder="Enter banner description"></textarea>
            </div>

            <div class="form-group">
              <label>Button Text</label>
              <input v-model="form.buttonText" type="text" placeholder="e.g. Shop Now">
            </div>

            <div class="form-group">
              <label>Button / Banner Link</label>
              <input v-model="form.link" type="text" placeholder="/shop or https://example.com">
            </div>

            <div class="form-group">
              <label>Banner Status</label>
              <div class="status-switch-row">
                <div>
                  <strong>{{ form.status ? 'Active' : 'Inactive' }}</strong>
                  <p>{{ form.status ? 'Banner will be visible on website' : 'Banner will be hidden from website' }}</p>
                </div>
                <button
                  type="button"
                  class="switch"
                  :class="{ checked: form.status }"
                  @click="form.status = !form.status"
                >
                  <span></span>
                </button>
              </div>
            </div>
          </div>

          <div class="form-footer">
            <button type="button" class="cancel-btn" @click="closeForm">Cancel</button>
            <button type="submit" class="save-btn">
              <i class="bi bi-check-lg"></i>
              {{ editingType ? 'Update Banner' : 'Save Banner' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Delete Confirmation -->
    <div v-if="deleteTarget" class="modal-backdrop" @click.self="deleteTarget = null">
      <div class="delete-modal">
        <div class="delete-icon"><i class="bi bi-trash"></i></div>
        <h3>Delete Banner?</h3>
        <p>Are you sure you want to delete this banner? This action cannot be undone.</p>
        <div class="delete-modal-actions">
          <button class="cancel-btn" @click="deleteTarget = null">Cancel</button>
          <button class="confirm-delete-btn" @click="confirmDelete">Yes, Delete</button>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, computed, onBeforeUnmount, onMounted } from 'vue'
import SidebarMenuView from './SidebarMenuView.vue'
import api from '@/services/api'

// ========================================
// PAGE OPTIONS
// Home বাদ: Home Page-এ আলাদা Hero Slider আছে
// ========================================

const pageOptions = [
  { value: 'shop', label: 'Shop Page' },
  { value: 'categories', label: 'Categories Page' },
  { value: 'product-details', label: 'Product Details Page' },
  { value: 'about', label: 'About Page' },
  { value: 'contact', label: 'Contact Page' },
  { value: 'deals', label: 'Deals Page' }
]

// Default selected page
const selectedPage = ref('shop')

// ========================================
// STATE
// ========================================

const showAddOptions = ref(false)
const showFormModal = ref(false)
const deleteTarget = ref(null)
const editingType = ref(null)

const imageInput = ref(null)
const imageFile = ref(null)
const imagePreview = ref('')

const banners = ref([])
const loading = ref(false)

let objectUrl = null

const form = ref({
  page: 'shop',
  type: 'header',
  title: '',
  description: '',
  buttonText: '',
  link: '',
  status: true
})

// ========================================
// IMAGE URL
// ========================================

const apiBaseUrl = (api.defaults.baseURL || '').replace(/\/+$/, '')
const storageBaseUrl = apiBaseUrl.replace(/\/api$/i, '')

function getImageUrl(image) {
  if (!image) return ''

  if (
    image.startsWith('http://') ||
    image.startsWith('https://') ||
    image.startsWith('data:')
  ) {
    return image
  }

  const cleanPath = image.replace(/^\/+/, '')

  return `${storageBaseUrl}/storage/${cleanPath}`
}

// ========================================
// COMPUTED
// ========================================

const currentPageLabel = computed(() => {
  return pageOptions.find(
    page => page.value === selectedPage.value
  )?.label || 'Shop Page'
})

const currentFormPageLabel = computed(() => {
  return pageOptions.find(
    page => page.value === form.value.page
  )?.label || 'Shop Page'
})

const pageBanners = computed(() =>
  banners.value.filter(
    banner => banner.page === selectedPage.value
  )
)

const headerBanner = computed(() =>
  pageBanners.value.find(
    banner => banner.type === 'header'
  ) || null
)

const footerBanner = computed(() =>
  pageBanners.value.find(
    banner => banner.type === 'footer'
  ) || null
)

// ========================================
// API RESPONSE HANDLING
// ========================================

function getBannerList(responseData) {
  if (Array.isArray(responseData)) {
    return responseData
  }

  if (Array.isArray(responseData?.data)) {
    return responseData.data
  }

  if (Array.isArray(responseData?.banners)) {
    return responseData.banners
  }

  if (Array.isArray(responseData?.data?.data)) {
    return responseData.data.data
  }

  return []
}

function formatBanner(item) {
  return {
    id: item.id,
    page: item.page,
    type: item.position,
    title: item.title || '',
    description: item.description || '',
    buttonText: item.button_text || '',
    link: item.button_link || '',
    status: item.status === 'active',
    image: getImageUrl(item.image)
  }
}

function getErrorMessage(error) {
  const data = error.response?.data

  if (data?.errors) {
    const firstError = Object.values(data.errors).flat()[0]

    if (firstError) return firstError
  }

  return data?.message || error.message || 'Something went wrong.'
}

// ========================================
// LOAD BANNERS
// ========================================

async function loadBanners() {
  loading.value = true

  try {
    const response = await api.get('/banners')

    const list = getBannerList(response.data)

    banners.value = list.map(formatBanner)

  } catch (error) {
    console.error('Banner loading error:', error)
    alert(getErrorMessage(error))
  } finally {
    loading.value = false
  }
}

// ========================================
// OPEN ADD MODAL
// ========================================

function openAddModal(type) {
  const alreadyExists = banners.value.some(
    banner =>
      banner.page === selectedPage.value &&
      banner.type === type
  )

  if (alreadyExists) {
    alert('This banner position is already occupied on this page.')
    return
  }

  showAddOptions.value = false
  editingType.value = null

  resetForm()

  // Selected page will be saved with the banner
  form.value.page = selectedPage.value
  form.value.type = type

  showFormModal.value = true
}

// ========================================
// EDIT BANNER
// ========================================

function editBanner(banner) {
  editingType.value = banner.id

  resetForm()

  form.value = {
    page: banner.page,
    type: banner.type,
    title: banner.title,
    description: banner.description,
    buttonText: banner.buttonText,
    link: banner.link,
    status: banner.status
  }

  imagePreview.value = banner.image

  showFormModal.value = true
}

// ========================================
// IMAGE UPLOAD
// ========================================

function handleImage(event) {
  const file = event.target.files?.[0]

  if (!file) return

  const allowedTypes = [
    'image/jpeg',
    'image/png',
    'image/webp'
  ]

  if (!allowedTypes.includes(file.type)) {
    alert('Please select a JPG, PNG or WEBP image.')
    event.target.value = ''
    return
  }

  if (file.size > 5 * 1024 * 1024) {
    alert('Image size must be less than 5MB.')
    event.target.value = ''
    return
  }

  releaseObjectUrl()

  imageFile.value = file

  objectUrl = URL.createObjectURL(file)

  imagePreview.value = objectUrl
}

// ========================================
// CREATE / UPDATE BANNER
// ========================================

async function saveBanner() {
  if (!form.value.title.trim()) {
    alert('Please enter a banner title.')
    return
  }

  if (!editingType.value && !imageFile.value) {
    alert('Please upload a banner image.')
    return
  }

  if (!imagePreview.value) {
    alert('Please upload a banner image.')
    return
  }

  const formData = new FormData()

  // Important: selected page is sent to Laravel
  formData.append('page', form.value.page)

  formData.append('position', form.value.type)
  formData.append('title', form.value.title.trim())
  formData.append('description', form.value.description.trim())
  formData.append('button_text', form.value.buttonText.trim())
  formData.append('button_link', form.value.link.trim())
  formData.append(
    'status',
    form.value.status ? 'active' : 'inactive'
  )

  if (imageFile.value) {
    formData.append('image', imageFile.value)
  }

  try {
    if (editingType.value) {
      await api.post(
        `/banners/${editingType.value}`,
        formData
      )

      alert('Banner updated successfully.')
    } else {
      await api.post('/banners', formData)

      alert('Banner created successfully.')
    }

    closeForm()

    await loadBanners()

  } catch (error) {
    console.error('Banner save error:', error)
    alert(getErrorMessage(error))
  }
}

// ========================================
// ACTIVE / INACTIVE
// ========================================

async function toggleStatus(banner) {
  try {
    await api.patch(
      `/banners/${banner.id}/toggle-status`
    )

    await loadBanners()

  } catch (error) {
    console.error('Banner status update error:', error)
    alert(getErrorMessage(error))
  }
}

// ========================================
// DELETE BANNER
// ========================================

function deleteBanner(id) {
  deleteTarget.value = id
}

async function confirmDelete() {
  if (!deleteTarget.value) return

  try {
    await api.delete(`/banners/${deleteTarget.value}`)

    deleteTarget.value = null

    alert('Banner deleted successfully.')

    await loadBanners()

  } catch (error) {
    console.error('Banner delete error:', error)
    alert(getErrorMessage(error))
  }
}

// ========================================
// CLOSE FORM
// ========================================

function closeForm() {
  showFormModal.value = false
  resetForm()
}

// ========================================
// RESET FORM
// ========================================

function resetForm() {
  releaseObjectUrl()

  form.value = {
    page: selectedPage.value,
    type: 'header',
    title: '',
    description: '',
    buttonText: '',
    link: '',
    status: true
  }

  imageFile.value = null
  imagePreview.value = ''

  if (imageInput.value) {
    imageInput.value.value = ''
  }
}

// ========================================
// RELEASE IMAGE PREVIEW URL
// ========================================

function releaseObjectUrl() {
  if (objectUrl) {
    URL.revokeObjectURL(objectUrl)
    objectUrl = null
  }
}

// ========================================
// LIFECYCLE
// ========================================

onMounted(() => {
  loadBanners()
})

onBeforeUnmount(() => {
  releaseObjectUrl()
})
</script>

<style scoped>
.banner-layout {
  min-height: 100vh;
  background: #f5f7fb;
}

.main-content {
  margin-left: 260px;
  min-height: 100vh;
  padding: 30px;
}

.banner-page {
  max-width: 1450px;
  margin: auto;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  margin-bottom: 28px;
}

.page-header h2 {
  font-size: 27px;
  font-weight: 750;
  color: #172033;
  margin: 0 0 7px;
}

.page-header p {
  color: #8a94a6;
  margin: 0;
  font-size: 14px;
}

.add-banner-btn,
.save-btn,
.empty-add-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  padding: 12px 21px;
  border: 0;
  border-radius: 9px;
  background: #2563eb;
  color: #fff;
  font-weight: 600;
  cursor: pointer;
  transition: .25s;
}

.add-banner-btn:hover,
.save-btn:hover,
.empty-add-btn:hover {
  background: #1d4ed8;
  transform: translateY(-2px);
}

/* Page Selector */
.page-selector-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  padding: 20px 22px;
  margin-bottom: 25px;
  background: #fff;
  border: 1px solid #edf0f5;
  border-radius: 13px;
}

.page-selector-card label {
  display: block;
  margin-bottom: 5px;
  color: #26334a;
  font-size: 14px;
  font-weight: 700;
}

.page-selector-card p {
  margin: 0;
  color: #929bad;
  font-size: 12px;
}

.page-selector-card select {
  width: 260px;
  max-width: 100%;
  padding: 12px 14px;
  border: 1px solid #e1e6ee;
  border-radius: 8px;
  outline: none;
  background: #fff;
  color: #344054;
  font-size: 13px;
  cursor: pointer;
}

.page-selector-card select:focus {
  border-color: #6795f5;
  box-shadow: 0 0 0 3px rgba(37,99,235,.08);
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 18px;
  margin-bottom: 28px;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 21px;
  background: #fff;
  border: 1px solid #edf0f5;
  border-radius: 13px;
}

.stat-icon,
.section-icon,
.option-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  border-radius: 11px;
}

.stat-icon {
  width: 48px;
  height: 48px;
  font-size: 21px;
}

.purple { background: #f0eaff; color: #8055d9; }
.blue { background: #e8f0ff; color: #3475e8; }
.orange { background: #fff1e5; color: #e58b38; }
.green { background: #e4f7ec; color: #2ba56b; }

.stat-card span {
  color: #8992a3;
  font-size: 13px;
}

.stat-card h3 {
  margin: 4px 0 0;
  color: #202b40;
  font-size: 23px;
  font-weight: 750;
}

.banner-section {
  padding: 24px;
  margin-bottom: 25px;
  background: #fff;
  border: 1px solid #edf0f5;
  border-radius: 14px;
}

.section-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
  margin-bottom: 22px;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 13px;
}

.section-icon {
  width: 45px;
  height: 45px;
  font-size: 20px;
}

.header-icon { background: #eaf1ff; color: #3475e8; }
.footer-icon { background: #fff0e5; color: #e58b38; }

.section-title h4 {
  margin: 0 0 5px;
  font-size: 17px;
  font-weight: 700;
  color: #202b40;
}

.section-title p {
  margin: 0;
  color: #929bad;
  font-size: 13px;
}

.slot-badge {
  padding: 7px 12px;
  border-radius: 20px;
  background: #f0f4fa;
  color: #67748a;
  font-size: 12px;
  font-weight: 600;
}

.banner-card {
  overflow: hidden;
  display: grid;
  grid-template-columns: minmax(300px, 1.2fr) 1fr;
  border: 1px solid #edf0f5;
  border-radius: 12px;
}

.banner-preview {
  position: relative;
  min-height: 230px;
  background: #f0f2f6;
}

.banner-preview img {
  width: 100%;
  height: 100%;
  min-height: 230px;
  max-height: 300px;
  object-fit: cover;
  display: block;
}

.preview-label {
  position: absolute;
  top: 13px;
  left: 13px;
  padding: 6px 10px;
  background: rgba(0,0,0,.65);
  color: #fff;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1px;
  border-radius: 5px;
}

.banner-details {
  padding: 22px;
}

.banner-info {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 15px;
}

.type-label,
.status-label {
  padding: 6px 10px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 650;
}

.header-label { background: #eaf1ff; color: #3475e8; }
.footer-label { background: #fff0e5; color: #d47b28; }
.status-label.active { background: #e4f7ec; color: #20965b; }
.status-label.inactive { background: #fff0f0; color: #d34a4a; }

.banner-details h3 {
  color: #202b40;
  font-size: 21px;
  margin: 0 0 9px;
  font-weight: 700;
}

.banner-details > p {
  color: #8992a3;
  font-size: 13px;
  line-height: 1.7;
  margin: 0 0 14px;
}

.banner-link {
  color: #66758d;
  font-size: 12px;
  overflow-wrap: anywhere;
  margin-top: 8px;
}

.banner-link i {
  color: #2563eb;
  margin-right: 5px;
}

.banner-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 23px;
}

.action-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 9px 12px;
  border: 1px solid #e8ecf2;
  border-radius: 7px;
  background: #fff;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: .2s;
}

.edit-btn { color: #3475e8; }
.edit-btn:hover { background: #eaf1ff; }
.toggle-btn { color: #69758a; }
.toggle-btn:hover { background: #f2f4f8; }
.delete-btn { color: #dc5555; }
.delete-btn:hover { background: #fff0f0; }

.empty-slot {
  padding: 42px 20px;
  text-align: center;
  border: 1px dashed #d8deea;
  border-radius: 12px;
  background: #fafbfe;
}

.empty-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 65px;
  height: 65px;
  margin: 0 auto 15px;
  border-radius: 18px;
  background: #edf2fb;
  color: #7e91b1;
  font-size: 28px;
}

.empty-slot h3 {
  margin: 0 0 8px;
  font-size: 17px;
  color: #26334a;
}

.empty-slot p {
  color: #929bad;
  font-size: 13px;
  margin-bottom: 18px;
}

.empty-add-btn {
  padding: 10px 16px;
  font-size: 13px;
}

/* Modals */
.modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 2000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: rgba(16, 24, 40, .55);
  backdrop-filter: blur(3px);
}

.option-modal,
.form-modal,
.delete-modal {
  position: relative;
  width: 100%;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 20px 70px rgba(0,0,0,.18);
}

.option-modal {
  max-width: 480px;
  padding: 30px;
}

.modal-close {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border: 0;
  border-radius: 8px;
  background: #f2f4f8;
  color: #657087;
  cursor: pointer;
}

.option-modal > .modal-close {
  position: absolute;
  top: 17px;
  right: 17px;
}

.modal-heading {
  text-align: center;
  margin-bottom: 25px;
}

.modal-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 55px;
  height: 55px;
  margin: 0 auto 13px;
  border-radius: 15px;
  background: #eaf1ff;
  color: #3475e8;
  font-size: 24px;
}

.modal-heading h3 {
  margin: 0 0 7px;
  font-size: 21px;
  color: #202b40;
}

.modal-heading p {
  color: #929bad;
  font-size: 13px;
  margin: 0;
}

.option-list {
  display: grid;
  gap: 12px;
}

.banner-option {
  display: flex;
  align-items: center;
  gap: 14px;
  width: 100%;
  padding: 16px;
  border: 1px solid #e8ecf2;
  border-radius: 11px;
  background: #fff;
  text-align: left;
  cursor: pointer;
  transition: .2s;
}

.banner-option:hover:not(:disabled) {
  border-color: #9bb9fa;
  background: #f8faff;
}

.banner-option:disabled {
  opacity: .55;
  cursor: not-allowed;
}

.option-icon {
  width: 45px;
  height: 45px;
  font-size: 20px;
}

.option-content { flex: 1; }

.option-content h4 {
  margin: 0 0 5px;
  color: #26334a;
  font-size: 14px;
}

.option-content p {
  margin: 0 0 6px;
  color: #8992a3;
  font-size: 11px;
}

.option-content span {
  color: #2563eb;
  font-size: 11px;
  font-weight: 650;
}

.banner-option > i {
  color: #9aa4b5;
}

/* Form modal */
.form-modal {
  max-width: 580px;
  max-height: 90vh;
  overflow-y: auto;
}

.form-modal-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 24px 27px;
  border-bottom: 1px solid #edf0f5;
}

.form-kicker {
  color: #2563eb;
  font-size: 10px;
  letter-spacing: 1.5px;
  font-weight: 750;
}

.form-modal-header h3 {
  margin: 5px 0;
  font-size: 21px;
  color: #202b40;
}

.form-modal-header p {
  margin: 0;
  color: #8992a3;
  font-size: 12px;
}

.form-body {
  padding: 23px 27px;
}

.form-group {
  margin-bottom: 19px;
}

.form-group > label {
  display: block;
  margin-bottom: 8px;
  color: #364258;
  font-size: 13px;
  font-weight: 650;
}

.form-group > label span {
  color: #e04f4f;
}

.form-group input,
.form-group textarea {
  width: 100%;
  padding: 12px 13px;
  border: 1px solid #e1e6ee;
  border-radius: 8px;
  outline: none;
  color: #344054;
  font-size: 13px;
  transition: .2s;
  background: #fff;
}

.form-group input:focus,
.form-group textarea:focus {
  border-color: #6795f5;
  box-shadow: 0 0 0 3px rgba(37,99,235,.08);
}

.form-group input[readonly] {
  background: #f7f8fb;
  color: #667085;
  cursor: not-allowed;
}

.form-group textarea {
  resize: vertical;
}

.image-upload {
  position: relative;
  min-height: 165px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border: 1px dashed #b9c6db;
  border-radius: 10px;
  background: #fafbfe;
  cursor: pointer;
}

.image-upload > img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
  background: #f3f5f9;
}

.upload-icon {
  color: #6992e7;
  font-size: 32px;
  margin-bottom: 9px;
}

.image-upload h4 {
  margin: 0 0 6px;
  color: #364258;
  font-size: 14px;
}

.image-upload p {
  margin: 0;
  color: #929bad;
  font-size: 11px;
}

.change-image {
  position: absolute;
  bottom: 10px;
  right: 10px;
  padding: 8px 12px;
  background: rgba(32,43,64,.85);
  color: #fff;
  border-radius: 7px;
  font-size: 11px;
}

.status-switch-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px;
  border: 1px solid #e8ecf2;
  border-radius: 9px;
}

.status-switch-row strong {
  color: #344054;
  font-size: 13px;
}

.status-switch-row p {
  color: #929bad;
  font-size: 11px;
  margin: 4px 0 0;
}

.switch {
  width: 43px;
  height: 24px;
  padding: 3px;
  border: 0;
  border-radius: 20px;
  background: #cbd2de;
  cursor: pointer;
  transition: .2s;
}

.switch span {
  display: block;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #fff;
  transition: .2s;
}

.switch.checked { background: #2563eb; }
.switch.checked span { transform: translateX(19px); }

.form-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 17px 27px;
  border-top: 1px solid #edf0f5;
}

.cancel-btn {
  padding: 11px 18px;
  border: 1px solid #e1e6ee;
  border-radius: 8px;
  background: #fff;
  color: #667085;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.save-btn {
  padding: 11px 18px;
  font-size: 13px;
}

/* Delete modal */
.delete-modal {
  max-width: 390px;
  padding: 30px;
  text-align: center;
}

.delete-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 55px;
  height: 55px;
  margin: 0 auto 15px;
  border-radius: 50%;
  background: #fff0f0;
  color: #dc5555;
  font-size: 23px;
}

.delete-modal h3 {
  color: #26334a;
  font-size: 20px;
  margin: 0 0 9px;
}

.delete-modal > p {
  color: #8992a3;
  font-size: 13px;
  line-height: 1.6;
}

.delete-modal-actions {
  display: flex;
  justify-content: center;
  gap: 10px;
  margin-top: 22px;
}

.confirm-delete-btn {
  padding: 11px 17px;
  border: 0;
  border-radius: 8px;
  background: #dc5555;
  color: #fff;
  font-weight: 600;
  cursor: pointer;
}

/* Responsive */
@media (max-width: 1100px) {
  .main-content {
    margin-left: 0;
  }

  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .main-content {
    padding: 20px 14px;
  }

  .page-header {
    align-items: flex-start;
  }

  .page-header h2 {
    font-size: 22px;
  }

  .add-banner-btn {
    padding: 10px 13px;
    font-size: 12px;
  }

  .page-selector-card {
    align-items: flex-start;
    flex-direction: column;
  }

  .page-selector-card select {
    width: 100%;
  }

  .banner-card {
    grid-template-columns: 1fr;
  }

  .banner-preview img {
    max-height: 220px;
  }

  .banner-section {
    padding: 16px;
  }
}

@media (max-width: 480px) {
  .stats-grid {
    grid-template-columns: 1fr 1fr;
    gap: 9px;
  }

  .stat-card {
    padding: 13px 10px;
    gap: 9px;
  }

  .stat-icon {
    width: 37px;
    height: 37px;
    font-size: 17px;
  }

  .stat-card h3 {
    font-size: 18px;
  }

  .stat-card span {
    font-size: 11px;
  }

  .page-header {
    flex-direction: column;
  }

  .section-heading {
    align-items: flex-start;
  }

  .slot-badge {
    font-size: 10px;
  }

  .banner-details {
    padding: 16px;
  }

  .banner-actions {
    gap: 6px;
  }

  .action-btn {
    padding: 8px;
    font-size: 11px;
  }

  .option-modal {
    padding: 24px 17px;
  }
}

.banner-layout {
  display: flex;
  min-height: 100vh;
  width: 100%;
}

.banner-layout > :deep(.sidebar-menu),
.banner-layout > :deep(.sidebar),
.banner-layout > :deep(aside) {
  flex-shrink: 0;
}

.main-content {
  flex: 1;
  width: 100%;
}

@media (max-width: 1100px) {
  .main-content {
    margin-left: 260px;
    width: calc(100% - 260px);
  }
}

@media (max-width: 768px) {
  .main-content {
    margin-left: 0;
    width: 100%;
  }
}

.main-content[data-v-9e08c273] {
  margin-left: 0px;
  min-height: 100vh;
  padding: 30px;
}
</style>
