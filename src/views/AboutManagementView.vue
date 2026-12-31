
<template>
    <div class="about-management-layout">
        <SidebarMenuView />

        <main class="main-content">
            <!-- PAGE HEADER -->
            <div class="page-header">
                <div>
                    <h2>About Page Management</h2>
                    <p>Manage all content displayed on your website's About page.</p>
                </div>

                <button class="add-main-btn" @click="openAddModal">
                    <i class="fas fa-plus"></i> Add New Content
                </button>
            </div>

            <!-- SECTION TABS -->
            <div class="section-tabs">
                <button
                    v-for="section in sections"
                    :key="section.key"
                    :class="{ active: activeSection === section.key }"
                    @click="changeSection(section.key)"
                >
                    <i :class="section.icon"></i>
                    {{ section.title }}
                    <span>{{ sectionCounts[section.key] || 0 }}</span>
                </button>
            </div>

            <!-- SECTION DESCRIPTION -->
            <div class="section-heading">
                <div>
                    <h3>{{ currentSection.title }}</h3>
                    <p>{{ currentSection.description }}</p>
                </div>

                <button class="add-btn" @click="openAddModal">
                    <i class="fas fa-plus"></i> Add Content
                </button>
            </div>

            <!-- LOADING -->
            <div v-if="loading" class="loading-box">
                <i class="fas fa-spinner fa-spin"></i>
                Loading contents...
            </div>

            <!-- ERROR -->
            <div v-else-if="errorMessage" class="error-box">
                {{ errorMessage }}
                <button @click="fetchContents">Retry</button>
            </div>

            <!-- CONTENT LIST -->
            <div v-else-if="contents.length" class="content-grid">
                <div
                    v-for="item in contents"
                    :key="item.id"
                    class="content-card"
                >
                    <div class="card-image">
                        <img
                            v-if="item.image"
                            :src="getImageUrl(item.image)"
                            alt="About content image"
                        />

                        <div v-else class="no-image">
                            <i :class="item.icon || 'fas fa-image'"></i>
                        </div>

                        <span
                            class="status-badge"
                            :class="item.is_active ? 'status-active' : 'status-inactive'"
                        >
                            {{ item.is_active ? 'Active' : 'Inactive' }}
                        </span>
                    </div>

                    <div class="card-body">
                        <div class="card-meta">
                            <span>Order: {{ item.sort_order }}</span>
                            <span v-if="item.item_key">{{ item.item_key }}</span>
                        </div>

                        <h4>{{ item.title || 'Untitled Content' }}</h4>

                        <p class="card-subtitle" v-if="item.subtitle">
                            {{ item.subtitle }}
                        </p>

                        <p class="card-description">
                            {{ item.description || item.content || 'No description available.' }}
                        </p>

                        <div class="card-actions">
                            <button class="edit-btn" @click="openEditModal(item)">
                                <i class="fas fa-edit"></i> Edit
                            </button>

                            <button
                                class="toggle-btn"
                                @click="toggleStatus(item)"
                                :disabled="savingId === item.id"
                            >
                                <i class="fas fa-power-off"></i>
                                {{ item.is_active ? 'Deactivate' : 'Activate' }}
                            </button>

                            <button class="delete-btn" @click="deleteContent(item)">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- EMPTY STATE -->
            <div v-else class="empty-state">
                <div class="empty-icon">
                    <i class="fas fa-folder-open"></i>
                </div>
                <h3>No Content Found</h3>
                <p>There is no content in {{ currentSection.title }} yet.</p>
                <button class="add-btn" @click="openAddModal">
                    <i class="fas fa-plus"></i> Add First Content
                </button>
            </div>
        </main>

        <!-- ADD / EDIT MODAL -->
        <div
            v-if="showModal"
            class="modal-overlay"
            @click.self="closeModal"
        >
            <div class="content-modal">
                <div class="modal-header">
                    <div>
                        <h3>{{ isEditing ? 'Edit Content' : 'Add New Content' }}</h3>
                        <p>{{ currentSection.title }}</p>
                    </div>

                    <button class="close-btn" @click="closeModal">
                        <i class="fas fa-times"></i>
                    </button>
                </div>

                <form @submit.prevent="saveContent">
                    <div class="form-body">
                        <div class="form-group">
                            <label>Section</label>
                            <select v-model="form.section_key" required>
                                <option
                                    v-for="section in sections"
                                    :key="section.key"
                                    :value="section.key"
                                >
                                    {{ section.title }}
                                </option>
                            </select>
                        </div>

                        <div class="form-row">
                            <div class="form-group">
                                <label>Item Key</label>
                                <input
                                    v-model="form.item_key"
                                    type="text"
                                    placeholder="Example: mission"
                                />
                            </div>

                            <div class="form-group">
                                <label>Subtitle</label>
                                <input
                                    v-model="form.subtitle"
                                    type="text"
                                    placeholder="Enter subtitle"
                                />
                            </div>
                        </div>

                        <div class="form-group">
                            <label>Title</label>
                            <input
                                v-model="form.title"
                                type="text"
                                placeholder="Enter title"
                            />
                        </div>

                        <div class="form-group">
                            <label>Description</label>
                            <textarea
                                v-model="form.description"
                                rows="3"
                                placeholder="Enter description"
                            ></textarea>
                        </div>

                        <div class="form-group">
                            <label>Content</label>
                            <textarea
                                v-model="form.content"
                                rows="4"
                                placeholder="Enter detailed content"
                            ></textarea>
                        </div>

                        <div class="form-row">
                            <div class="form-group">
                                <label>Icon Class</label>
                                <input
                                    v-model="form.icon"
                                    type="text"
                                    placeholder="Example: fas fa-heart"
                                />
                            </div>

                            <div class="form-group">
                                <label>Sort Order</label>
                                <input
                                    v-model.number="form.sort_order"
                                    type="number"
                                    min="0"
                                />
                            </div>
                        </div>

                        <div class="form-row">
                            <div class="form-group">
                                <label>Button Text</label>
                                <input
                                    v-model="form.button_text"
                                    type="text"
                                    placeholder="Example: Learn More"
                                />
                            </div>

                            <div class="form-group">
                                <label>Button Link</label>
                                <input
                                    v-model="form.button_link"
                                    type="text"
                                    placeholder="/shop"
                                />
                            </div>
                        </div>

                        <!-- IMAGE UPLOAD -->
                        <div class="form-group">
                            <label>Image</label>
                            <input
                                type="file"
                                accept="image/*"
                                @change="handleImage"
                            />

                            <div v-if="imagePreview" class="image-preview">
                                <img :src="imagePreview" alt="Image preview" />

                                <button type="button" @click="removeImage">
                                    <i class="fas fa-times"></i> Remove Image
                                </button>
                            </div>
                        </div>

                        <div class="form-group status-field">
                            <label>Content Status</label>

                            <label class="switch">
                                <input
                                    type="checkbox"
                                    v-model="form.is_active"
                                />
                                <span class="slider"></span>
                            </label>

                            <span>{{ form.is_active ? 'Active' : 'Inactive' }}</span>
                        </div>

                        <div v-if="validationMessage" class="validation-error">
                            {{ validationMessage }}
                        </div>
                    </div>

                    <div class="modal-footer">
                        <button
                            type="button"
                            class="cancel-btn"
                            @click="closeModal"
                            :disabled="saving"
                        >
                            Cancel
                        </button>

                        <button type="submit" class="save-btn" :disabled="saving">
                            <i v-if="saving" class="fas fa-spinner fa-spin"></i>
                            <i v-else class="fas fa-save"></i>
                            {{ saving ? 'Saving...' : 'Save Content' }}
                        </button>
                    </div>
                </form>
            </div>
        </div>

        <!-- SUCCESS / ERROR MESSAGE -->
        <div v-if="toast.message" class="toast" :class="toast.type">
            <i :class="toast.type === 'success' ? 'fas fa-check-circle' : 'fas fa-exclamation-circle'"></i>
            {{ toast.message }}
        </div>
    </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import SidebarMenuView from './SidebarMenuView.vue'
import api from '@/services/api'

// --------------------------------------------------
// SECTIONS
// --------------------------------------------------

const sections = ref([
    {
        key: 'brand_intro',
        title: 'Brand Introduction',
        description: 'Manage your brand introduction, title, description and image.',
        icon: 'fas fa-store'
    },
    {
        key: 'our_values',
        title: 'Our Values',
        description: 'Manage your company values and descriptions.',
        icon: 'fas fa-heart'
    },
    {
        key: 'mission_vision',
        title: 'Mission & Vision',
        description: 'Manage your company mission and vision.',
        icon: 'fas fa-bullseye'
    },
    {
        key: 'collections',
        title: 'Collections',
        description: 'Manage featured collections displayed on your About page.',
        icon: 'fas fa-layer-group'
    },
    {
        key: 'why_choose_us',
        title: 'Why Choose Us',
        description: 'Manage the features and reasons customers should choose you.',
        icon: 'fas fa-star'
    }
])

const activeSection = ref('brand_intro')
const contents = ref([])
const sectionCounts = ref({})

const currentSection = computed(() => {
    return sections.value.find(
        section => section.key === activeSection.value
    ) || sections.value[0]
})

// --------------------------------------------------
// STATES
// --------------------------------------------------

const loading = ref(false)
const saving = ref(false)
const savingId = ref(null)
const showModal = ref(false)
const isEditing = ref(false)
const editingId = ref(null)

const errorMessage = ref('')
const validationMessage = ref('')

const toast = ref({
    message: '',
    type: 'success'
})

let toastTimer = null

// --------------------------------------------------
// FORM
// --------------------------------------------------

const defaultForm = () => ({
    section_key: activeSection.value,
    item_key: '',
    subtitle: '',
    title: '',
    description: '',
    content: '',
    icon: '',
    button_text: '',
    button_link: '',
    sort_order: 0,
    is_active: true
})

const form = ref(defaultForm())

const selectedImage = ref(null)
const imagePreview = ref('')
const removeExistingImage = ref(false)

// --------------------------------------------------
// NOTIFICATION
// --------------------------------------------------

const showToast = (message, type = 'success') => {
    toast.value = { message, type }

    clearTimeout(toastTimer)

    toastTimer = setTimeout(() => {
        toast.value.message = ''
    }, 3500)
}

// --------------------------------------------------
// IMAGE URL
// --------------------------------------------------

const getImageUrl = (image) => {
    if (!image) return ''

    if (
        image.startsWith('http://') ||
        image.startsWith('https://') ||
        image.startsWith('blob:')
    ) {
        return image
    }

    const apiBaseUrl = api.defaults.baseURL || ''
    const backendUrl = apiBaseUrl.replace(/\/api\/?$/, '')

    return `${backendUrl}/storage/${image.replace(/^\/+/, '').replace(/^storage\//, '')}`
}

// --------------------------------------------------
// FETCH CONTENTS
// --------------------------------------------------

const fetchContents = async () => {
    loading.value = true
    errorMessage.value = ''

    try {
        const response = await api.get('/about-contents', {
            params: {
                section_key: activeSection.value
            }
        })

        contents.value = response.data.data || []

        await fetchSectionCounts()

    } catch (error) {
        console.error('About contents loading error:', error)

        contents.value = []

        errorMessage.value =
            error.response?.data?.message ||
            'Unable to load About contents. Please check your API and login.'
    } finally {
        loading.value = false
    }
}

// --------------------------------------------------
// FETCH SECTION COUNTS
// --------------------------------------------------

const fetchSectionCounts = async () => {
    const results = await Promise.all(
        sections.value.map(async (section) => {
            try {
                const response = await api.get('/about-contents', {
                    params: {
                        section_key: section.key
                    }
                })

                return {
                    key: section.key,
                    count: (response.data.data || []).length
                }
            } catch (error) {
                console.error(`Count loading failed for ${section.key}`, error)

                return {
                    key: section.key,
                    count: 0
                }
            }
        })
    )

    const counts = {}

    results.forEach(item => {
        counts[item.key] = item.count
    })

    sectionCounts.value = counts
}

// --------------------------------------------------
// CHANGE SECTION
// --------------------------------------------------

const changeSection = async (sectionKey) => {
    if (activeSection.value === sectionKey) return

    activeSection.value = sectionKey
    await fetchContents()
}

// --------------------------------------------------
// IMAGE HANDLING
// --------------------------------------------------

const handleImage = (event) => {
    const file = event.target.files?.[0]

    if (!file) return

    if (!file.type.startsWith('image/')) {
        showToast('Please select a valid image.', 'error')
        event.target.value = ''
        return
    }

    selectedImage.value = file
    removeExistingImage.value = false

    if (imagePreview.value.startsWith('blob:')) {
        URL.revokeObjectURL(imagePreview.value)
    }

    imagePreview.value = URL.createObjectURL(file)
}

const removeImage = () => {
    if (imagePreview.value.startsWith('blob:')) {
        URL.revokeObjectURL(imagePreview.value)
    }

    selectedImage.value = null
    imagePreview.value = ''
    removeExistingImage.value = true
}

// --------------------------------------------------
// OPEN ADD MODAL
// --------------------------------------------------

const openAddModal = () => {
    isEditing.value = false
    editingId.value = null

    form.value = defaultForm()

    selectedImage.value = null
    imagePreview.value = ''
    removeExistingImage.value = false

    validationMessage.value = ''
    showModal.value = true
}

// --------------------------------------------------
// OPEN EDIT MODAL
// --------------------------------------------------

const openEditModal = (item) => {
    isEditing.value = true
    editingId.value = item.id

    form.value = {
        section_key: item.section_key || activeSection.value,
        item_key: item.item_key || '',
        subtitle: item.subtitle || '',
        title: item.title || '',
        description: item.description || '',
        content: item.content || '',
        icon: item.icon || '',
        button_text: item.button_text || '',
        button_link: item.button_link || '',
        sort_order: Number(item.sort_order || 0),
        is_active: Boolean(item.is_active)
    }

    selectedImage.value = null
    imagePreview.value = item.image
        ? getImageUrl(item.image)
        : ''

    removeExistingImage.value = false
    validationMessage.value = ''

    showModal.value = true
}

// --------------------------------------------------
// CLOSE MODAL
// --------------------------------------------------

const closeModal = () => {
    if (saving.value) return

    if (imagePreview.value.startsWith('blob:')) {
        URL.revokeObjectURL(imagePreview.value)
    }

    showModal.value = false
    selectedImage.value = null
    imagePreview.value = ''
    validationMessage.value = ''
    removeExistingImage.value = false
}

// --------------------------------------------------
// SAVE CONTENT
// --------------------------------------------------

const saveContent = async () => {
    saving.value = true
    validationMessage.value = ''

    try {
        const formData = new FormData()

        formData.append('section_key', form.value.section_key)
        formData.append('item_key', form.value.item_key || '')
        formData.append('subtitle', form.value.subtitle || '')
        formData.append('title', form.value.title || '')
        formData.append('description', form.value.description || '')
        formData.append('content', form.value.content || '')
        formData.append('icon', form.value.icon || '')
        formData.append('button_text', form.value.button_text || '')
        formData.append('button_link', form.value.button_link || '')
        formData.append('sort_order', String(form.value.sort_order ?? 0))
        formData.append('is_active', form.value.is_active ? '1' : '0')

        if (selectedImage.value) {
            formData.append('image', selectedImage.value)
        }

        if (isEditing.value && removeExistingImage.value) {
            formData.append('remove_image', '1')
        }

        if (isEditing.value) {
            // Route is POST, so do not append _method=PUT.
            await api.post(
                `/about-contents/${editingId.value}`,
                formData
            )

            showToast('Content updated successfully.')
        } else {
            await api.post('/about-contents', formData)

            showToast('Content added successfully.')
        }

        const savedSection = form.value.section_key

        closeModal()

        activeSection.value = savedSection
        await fetchContents()

    } catch (error) {
        console.error('About content save error:', error)

        const errors = error.response?.data?.errors

        if (errors) {
            validationMessage.value = Object.values(errors)
                .flat()
                .join(' ')
        } else {
            validationMessage.value =
                error.response?.data?.message ||
                'Unable to save content. Please try again.'
        }
    } finally {
        saving.value = false
    }
}

// --------------------------------------------------
// TOGGLE ACTIVE STATUS
// --------------------------------------------------

const toggleStatus = async (item) => {
    savingId.value = item.id

    try {
        const formData = new FormData()

        // Route is POST, so do not append _method=PUT.
        formData.append('is_active', item.is_active ? '0' : '1')

        await api.post(`/about-contents/${item.id}`, formData)

        showToast(
            item.is_active
                ? 'Content deactivated successfully.'
                : 'Content activated successfully.'
        )

        await fetchContents()

    } catch (error) {
        console.error('Status update error:', error)

        showToast(
            error.response?.data?.message || 'Unable to update status.',
            'error'
        )
    } finally {
        savingId.value = null
    }
}

// --------------------------------------------------
// DELETE CONTENT
// --------------------------------------------------

const deleteContent = async (item) => {
    const confirmed = window.confirm(
        `Are you sure you want to delete "${item.title || 'this content'}"?`
    )

    if (!confirmed) return

    try {
        await api.delete(`/about-contents/${item.id}`)

        showToast('Content deleted successfully.')

        await fetchContents()

    } catch (error) {
        console.error('Content delete error:', error)

        showToast(
            error.response?.data?.message || 'Unable to delete content.',
            'error'
        )
    }
}

// --------------------------------------------------
// INITIAL LOAD
// --------------------------------------------------

onMounted(() => {
    fetchContents()
})

onBeforeUnmount(() => {
    if (toastTimer) {
        clearTimeout(toastTimer)
    }

    if (imagePreview.value.startsWith('blob:')) {
        URL.revokeObjectURL(imagePreview.value)
    }
})
</script>

<style scoped>
.about-management-layout {
    display: flex;
    min-height: 100vh;
    background: #f5f7fb;
}

.main-content {
    flex: 1;
    min-width: 0;
    padding: 28px;
}

.page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 20px;
    margin-bottom: 25px;

    h2 {
        color: #1e293b;
        font-size: 25px;
        font-weight: 700;
        margin: 0 0 7px;
    }

    p {
        color: #64748b;
        font-size: 14px;
        margin: 0;
    }
}

.add-main-btn,
.add-btn {
    background: #2563eb;
    color: #fff;
    border: none;
    padding: 11px 17px;
    border-radius: 8px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;

    i {
        margin-right: 6px;
    }

    &:hover {
        background: #1d4ed8;
    }
}

.section-tabs {
    display: flex;
    gap: 10px;
    overflow-x: auto;
    padding-bottom: 12px;
    margin-bottom: 28px;

    button {
        display: flex;
        align-items: center;
        gap: 9px;
        white-space: nowrap;
        padding: 12px 15px;
        border: 1px solid #e2e8f0;
        border-radius: 8px;
        background: #fff;
        color: #475569;
        cursor: pointer;
        font-size: 13px;
        font-weight: 600;

        span {
            background: #f1f5f9;
            color: #475569;
            padding: 2px 7px;
            border-radius: 20px;
            font-size: 11px;
        }

        &.active {
            background: #eff6ff;
            color: #2563eb;
            border-color: #2563eb;

            span {
                background: #dbeafe;
                color: #2563eb;
            }
        }
    }
}

.section-heading {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 15px;
    margin-bottom: 20px;

    h3 {
        font-size: 19px;
        font-weight: 700;
        color: #1e293b;
        margin: 0 0 5px;
    }

    p {
        font-size: 13px;
        color: #64748b;
        margin: 0;
    }
}

.content-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 20px;
}

.content-card {
    background: #fff;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    overflow: hidden;
    transition: 0.25s;

    &:hover {
        transform: translateY(-3px);
        box-shadow: 0 8px 25px rgba(15, 23, 42, 0.07);
    }
}

.card-image {
    height: 175px;
    position: relative;
    background: #eff6ff;

    img {
        width: 100%;
        height: 100%;
        object-fit: cover;
    }
}

.no-image {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #93c5fd;
    font-size: 42px;
}

.status-badge {
    position: absolute;
    top: 12px;
    right: 12px;
    padding: 5px 10px;
    border-radius: 20px;
    font-size: 11px;
    font-weight: 700;
}

.status-active {
    background: #dcfce7;
    color: #15803d;
}

.status-inactive {
    background: #fee2e2;
    color: #b91c1c;
}

.card-body {
    padding: 18px;
}

.card-meta {
    display: flex;
    justify-content: space-between;
    gap: 10px;
    color: #94a3b8;
    font-size: 11px;
    margin-bottom: 10px;
}

.card-body h4 {
    color: #1e293b;
    font-size: 17px;
    font-weight: 700;
    margin: 0 0 7px;
}

.card-subtitle {
    color: #2563eb;
    font-size: 12px;
    margin: 0 0 8px;
}

.card-description {
    color: #64748b;
    font-size: 13px;
    line-height: 1.6;
    min-height: 60px;
    margin: 0 0 18px;
    overflow-wrap: anywhere;
}

.card-actions {
    display: flex;
    gap: 7px;
    border-top: 1px solid #f1f5f9;
    padding-top: 14px;

    button {
        border: none;
        border-radius: 6px;
        padding: 8px 10px;
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;

        i {
            margin-right: 4px;
        }
    }
}

.edit-btn {
    background: #eff6ff;
    color: #2563eb;
}

.toggle-btn {
    background: #f1f5f9;
    color: #475569;
    flex: 1;
}

.delete-btn {
    background: #fef2f2;
    color: #dc2626;
}

.loading-box,
.empty-state,
.error-box {
    background: #fff;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    padding: 50px 20px;
    text-align: center;
    color: #64748b;
}

.loading-box i {
    margin-right: 8px;
    color: #2563eb;
}

.error-box {
    color: #dc2626;

    button {
        display: block;
        margin: 15px auto 0;
        padding: 8px 15px;
        background: #2563eb;
        color: #fff;
        border: none;
        border-radius: 6px;
        cursor: pointer;
    }
}

.empty-icon {
    font-size: 42px;
    color: #cbd5e1;
    margin-bottom: 15px;
}

.empty-state {
    h3 {
        color: #1e293b;
        margin: 0 0 8px;
    }

    p {
        font-size: 13px;
        margin-bottom: 20px;
    }
}

/* MODAL */

.modal-overlay {
    position: fixed;
    inset: 0;
    z-index: 9999;
    background: rgba(15, 23, 42, 0.55);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
}

.content-modal {
    width: 100%;
    max-width: 700px;
    max-height: 92vh;
    overflow-y: auto;
    background: #fff;
    border-radius: 13px;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
}

.modal-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 20px 24px;
    border-bottom: 1px solid #e2e8f0;

    h3 {
        margin: 0 0 5px;
        color: #1e293b;
        font-size: 19px;
    }

    p {
        margin: 0;
        color: #64748b;
        font-size: 12px;
    }
}

.close-btn {
    border: none;
    background: #f1f5f9;
    color: #64748b;
    width: 34px;
    height: 34px;
    border-radius: 50%;
    cursor: pointer;
}

.form-body {
    padding: 22px 24px;
}

.form-group {
    margin-bottom: 17px;

    > label {
        display: block;
        font-size: 13px;
        font-weight: 600;
        color: #334155;
        margin-bottom: 7px;
    }

    input:not([type="checkbox"]),
    select,
    textarea {
        width: 100%;
        box-sizing: border-box;
        border: 1px solid #cbd5e1;
        border-radius: 7px;
        padding: 11px 12px;
        font-family: inherit;
        font-size: 13px;
        color: #334155;
        outline: none;
        background: #fff;

        &:focus {
            border-color: #2563eb;
            box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.08);
        }
    }

    textarea {
        resize: vertical;
    }

    input[type="file"] {
        width: 100%;
        font-size: 13px;
    }
}

.form-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 15px;
}

.image-preview {
    margin-top: 12px;

    img {
        display: block;
        width: 160px;
        height: 110px;
        object-fit: cover;
        border-radius: 8px;
        border: 1px solid #e2e8f0;
    }

    button {
        margin-top: 8px;
        border: none;
        background: #fee2e2;
        color: #b91c1c;
        padding: 7px 10px;
        border-radius: 6px;
        font-size: 12px;
        cursor: pointer;
    }
}

.status-field {
    display: flex;
    align-items: center;
    gap: 12px;

    > label:first-child {
        margin: 0;
    }

    > span {
        font-size: 12px;
        color: #64748b;
    }
}

.switch {
    position: relative;
    display: inline-block;
    width: 42px;
    height: 23px;
    margin: 0 !important;

    input {
        opacity: 0;
        width: 0;
        height: 0;
    }

    .slider {
        position: absolute;
        inset: 0;
        background: #cbd5e1;
        border-radius: 20px;
        cursor: pointer;
        transition: 0.3s;

        &::before {
            content: '';
            position: absolute;
            width: 17px;
            height: 17px;
            left: 3px;
            bottom: 3px;
            background: #fff;
            border-radius: 50%;
            transition: 0.3s;
        }
    }

    input:checked + .slider {
        background: #2563eb;
    }

    input:checked + .slider::before {
        transform: translateX(19px);
    }
}

.validation-error {
    color: #dc2626;
    background: #fef2f2;
    border-radius: 7px;
    padding: 11px;
    font-size: 12px;
    line-height: 1.5;
}

.modal-footer {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
    padding: 17px 24px;
    border-top: 1px solid #e2e8f0;

    button {
        border: none;
        border-radius: 7px;
        padding: 10px 17px;
        font-size: 13px;
        font-weight: 600;
        cursor: pointer;

        &:disabled {
            opacity: 0.6;
            cursor: not-allowed;
        }
    }
}

.cancel-btn {
    background: #f1f5f9;
    color: #475569;
}

.save-btn {
    background: #2563eb;
    color: #fff;
}

/* TOAST */

.toast {
    position: fixed;
    right: 25px;
    bottom: 25px;
    z-index: 10000;
    padding: 14px 20px;
    border-radius: 8px;
    color: #fff;
    font-size: 13px;
    box-shadow: 0 5px 20px rgba(0, 0, 0, 0.15);

    i {
        margin-right: 7px;
    }

    &.success {
        background: #15803d;
    }

    &.error {
        background: #dc2626;
    }
}

@media (max-width: 768px) {
    .main-content {
        padding: 16px;
    }

    .page-header,
    .section-heading {
        align-items: flex-start;
        flex-direction: column;
    }

    .form-row {
        grid-template-columns: 1fr;
        gap: 0;
    }

    .content-grid {
        grid-template-columns: 1fr;
    }

    .modal-overlay {
        padding: 8px;
    }

    .form-body {
        padding: 16px;
    }

    .modal-header,
    .modal-footer {
        padding: 15px 16px;
    }
}
</style>
