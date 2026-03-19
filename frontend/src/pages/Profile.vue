<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useAuthStore } from '../stores/auth'
import { updateUserInfo } from '../api/auth'
import { getCategories, createCategory, updateCategory, deleteCategory } from '../api/categories'
import { getTags, createTag, updateTag, deleteTag } from '../api/tags'

const authStore = useAuthStore()

const activeTab = ref('profile')
const loading = ref(false)
const submitting = ref(false)
const success = ref('')

const form = reactive({
  username: '',
  email: '',
  avatar: '',
  bio: ''
})

const categories = ref([])
const tags = ref([])

const categoryForm = reactive({
  id: null,
  name: '',
  description: ''
})

const tagForm = reactive({
  id: null,
  name: '',
  color: '#3b82f6'
})

const showCategoryModal = ref(false)
const showTagModal = ref(false)
const isEditingCategory = ref(false)
const isEditingTag = ref(false)

const loadUserInfo = () => {
  if (authStore.user) {
    form.username = authStore.user.username
    form.email = authStore.user.email
    form.avatar = authStore.user.avatar || ''
    form.bio = authStore.user.bio || ''
  }
}

const fetchCategories = async () => {
  try {
    const response = await getCategories()
    categories.value = response.data
  } catch (err) {
    console.error('Failed to fetch categories:', err)
  }
}

const fetchTags = async () => {
  try {
    const response = await getTags()
    tags.value = response.data
  } catch (err) {
    console.error('Failed to fetch tags:', err)
  }
}

const handleUpdateProfile = async () => {
  if (!form.username || !form.email) {
    return
  }

  submitting.value = true
  success.value = ''

  try {
    const response = await updateUserInfo({
      username: form.username,
      email: form.email,
      avatar: form.avatar || undefined,
      bio: form.bio || undefined
    })
    authStore.updateUser(response.data)
    success.value = '个人资料更新成功'
    setTimeout(() => { success.value = '' }, 3000)
  } catch (err) {
    console.error('Failed to update profile:', err)
  } finally {
    submitting.value = false
  }
}

const openCategoryModal = (category = null) => {
  if (category) {
    isEditingCategory.value = true
    categoryForm.id = category.id
    categoryForm.name = category.name
    categoryForm.description = category.description || ''
  } else {
    isEditingCategory.value = false
    categoryForm.id = null
    categoryForm.name = ''
    categoryForm.description = ''
  }
  showCategoryModal.value = true
}

const openTagModal = (tag = null) => {
  if (tag) {
    isEditingTag.value = true
    tagForm.id = tag.id
    tagForm.name = tag.name
    tagForm.color = tag.color
  } else {
    isEditingTag.value = false
    tagForm.id = null
    tagForm.name = ''
    tagForm.color = '#3b82f6'
  }
  showTagModal.value = true
}

const handleSaveCategory = async () => {
  if (!categoryForm.name) return

  try {
    if (isEditingCategory.value) {
      await updateCategory(categoryForm.id, {
        name: categoryForm.name,
        description: categoryForm.description
      })
    } else {
      await createCategory({
        name: categoryForm.name,
        description: categoryForm.description
      })
    }
    showCategoryModal.value = false
    fetchCategories()
  } catch (err) {
    console.error('Failed to save category:', err)
  }
}

const handleSaveTag = async () => {
  if (!tagForm.name) return

  try {
    if (isEditingTag.value) {
      await updateTag(tagForm.id, {
        name: tagForm.name,
        color: tagForm.color
      })
    } else {
      await createTag({
        name: tagForm.name,
        color: tagForm.color
      })
    }
    showTagModal.value = false
    fetchTags()
  } catch (err) {
    console.error('Failed to save tag:', err)
  }
}

const handleDeleteCategory = async (category) => {
  if (!confirm(`确定要删除分类"${category.name}"吗？该分类下的笔记将不受影响。`)) {
    return
  }

  try {
    await deleteCategory(category.id)
    fetchCategories()
  } catch (err) {
    console.error('Failed to delete category:', err)
  }
}

const handleDeleteTag = async (tag) => {
  if (!confirm(`确定要删除标签"${tag.name}"吗？该标签将从所有笔记中移除。`)) {
    return
  }

  try {
    await deleteTag(tag.id)
    fetchTags()
  } catch (err) {
    console.error('Failed to delete tag:', err)
  }
}

onMounted(() => {
  loadUserInfo()
  fetchCategories()
  fetchTags()
})
</script>

<template>
  <div class="profile-page">
    <div class="container">
      <div class="profile-header">
        <div class="profile-avatar">
          <img v-if="form.avatar" :src="form.avatar" alt="avatar" />
          <span v-else class="avatar-placeholder">
            {{ form.username?.charAt(0)?.toUpperCase() || 'U' }}
          </span>
        </div>
        <div class="profile-info">
          <h1 class="profile-name">{{ form.username }}</h1>
          <p class="profile-email">{{ form.email }}</p>
          <p v-if="form.bio" class="profile-bio">{{ form.bio }}</p>
        </div>
      </div>

      <div class="tabs">
        <button
          v-for="tab in [{ key: 'profile', label: '个人资料' }, { key: 'categories', label: '分类管理' }, { key: 'tags', label: '标签管理' }]"
          :key="tab.key"
          class="tab-btn"
          :class="{ active: activeTab === tab.key }"
          @click="activeTab = tab.key"
        >
          {{ tab.label }}
        </button>
      </div>

      <div v-if="activeTab === 'profile'" class="tab-content">
        <div class="card">
          <div class="card-header">个人资料</div>
          <div class="card-body">
            <div v-if="success" class="alert alert-success">{{ success }}</div>

            <form @submit.prevent="handleUpdateProfile">
              <div class="form-row">
                <div class="form-group">
                  <label class="form-label">用户名</label>
                  <input
                    v-model="form.username"
                    type="text"
                    class="form-input"
                    placeholder="请输入用户名"
                  />
                </div>
                <div class="form-group">
                  <label class="form-label">邮箱</label>
                  <input
                    v-model="form.email"
                    type="email"
                    class="form-input"
                    placeholder="请输入邮箱"
                  />
                </div>
              </div>

              <div class="form-group">
                <label class="form-label">头像URL</label>
                <input
                  v-model="form.avatar"
                  type="url"
                  class="form-input"
                  placeholder="请输入头像图片链接（可选）"
                />
              </div>

              <div class="form-group">
                <label class="form-label">个人简介</label>
                <textarea
                  v-model="form.bio"
                  class="form-input form-textarea"
                  placeholder="介绍一下自己吧（可选）"
                  rows="4"
                  maxlength="500"
                ></textarea>
                <p class="form-help">{{ form.bio.length }}/500</p>
              </div>

              <div class="form-actions">
                <button
                  type="submit"
                  class="btn btn-primary"
                  :disabled="submitting"
                >
                  <span v-if="submitting" class="spinner"></span>
                  <span v-else>保存修改</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <div v-if="activeTab === 'categories'" class="tab-content">
        <div class="card">
          <div class="card-header flex justify-between items-center">
            <span>分类管理</span>
            <button class="btn btn-primary btn-sm" @click="openCategoryModal()">
              + 新建分类
            </button>
          </div>
          <div class="card-body">
            <div v-if="categories.length === 0" class="empty-state py-8">
              <div class="empty-state-icon">📁</div>
              <p>还没有分类，点击上方按钮创建第一个分类</p>
            </div>
            <div v-else class="list-group">
              <div
                v-for="category in categories"
                :key="category.id"
                class="list-item"
              >
                <div class="item-content">
                  <div class="item-title">{{ category.name }}</div>
                  <div class="item-meta">
                    <span>{{ category.note_count }} 篇笔记</span>
                    <span v-if="category.description">· {{ category.description }}</span>
                  </div>
                </div>
                <div class="item-actions">
                  <button
                    class="action-btn edit"
                    @click="openCategoryModal(category)"
                  >
                    编辑
                  </button>
                  <button
                    class="action-btn delete"
                    @click="handleDeleteCategory(category)"
                  >
                    删除
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div v-if="activeTab === 'tags'" class="tab-content">
        <div class="card">
          <div class="card-header flex justify-between items-center">
            <span>标签管理</span>
            <button class="btn btn-primary btn-sm" @click="openTagModal()">
              + 新建标签
            </button>
          </div>
          <div class="card-body">
            <div v-if="tags.length === 0" class="empty-state py-8">
              <div class="empty-state-icon">🏷️</div>
              <p>还没有标签，点击上方按钮创建第一个标签</p>
            </div>
            <div v-else class="tags-list">
              <div
                v-for="tag in tags"
                :key="tag.id"
                class="tag-item"
              >
                <div class="tag-info">
                  <span
                    class="tag"
                    :style="{ backgroundColor: tag.color }"
                  >
                    {{ tag.name }}
                  </span>
                  <span class="tag-count">{{ tag.note_count }} 篇笔记</span>
                </div>
                <div class="item-actions">
                  <button
                    class="action-btn edit"
                    @click="openTagModal(tag)"
                  >
                    编辑
                  </button>
                  <button
                    class="action-btn delete"
                    @click="handleDeleteTag(tag)"
                  >
                    删除
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <transition name="modal">
      <div v-if="showCategoryModal" class="modal-overlay" @click.self="showCategoryModal = false">
        <div class="modal">
          <div class="modal-header">
            <span class="modal-title">{{ isEditingCategory ? '编辑分类' : '新建分类' }}</span>
            <button class="modal-close" @click="showCategoryModal = false">×</button>
          </div>
          <div class="modal-body">
            <div class="form-group">
              <label class="form-label">分类名称</label>
              <input
                v-model="categoryForm.name"
                type="text"
                class="form-input"
                placeholder="请输入分类名称"
                maxlength="50"
              />
            </div>
            <div class="form-group">
              <label class="form-label">描述</label>
              <textarea
                v-model="categoryForm.description"
                class="form-input form-textarea"
                placeholder="请输入分类描述（可选）"
                rows="3"
                maxlength="200"
              ></textarea>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-outline" @click="showCategoryModal = false">取消</button>
            <button class="btn btn-primary" @click="handleSaveCategory">保存</button>
          </div>
        </div>
      </div>
    </transition>

    <transition name="modal">
      <div v-if="showTagModal" class="modal-overlay" @click.self="showTagModal = false">
        <div class="modal">
          <div class="modal-header">
            <span class="modal-title">{{ isEditingTag ? '编辑标签' : '新建标签' }}</span>
            <button class="modal-close" @click="showTagModal = false">×</button>
          </div>
          <div class="modal-body">
            <div class="form-group">
              <label class="form-label">标签名称</label>
              <input
                v-model="tagForm.name"
                type="text"
                class="form-input"
                placeholder="请输入标签名称"
                maxlength="30"
              />
            </div>
            <div class="form-group">
              <label class="form-label">标签颜色</label>
              <div class="color-picker">
                <input
                  v-model="tagForm.color"
                  type="color"
                  class="color-input"
                />
                <span class="color-value">{{ tagForm.color }}</span>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">预览</label>
              <span
                class="tag text-base px-4 py-1"
                :style="{ backgroundColor: tagForm.color }"
              >
                {{ tagForm.name || '标签名称' }}
              </span>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-outline" @click="showTagModal = false">取消</button>
            <button class="btn btn-primary" @click="handleSaveTag">保存</button>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<style scoped>
.profile-page {
  padding: 32px 0;
  min-height: calc(100vh - 64px);
}

.profile-header {
  display: flex;
  align-items: center;
  gap: 24px;
  margin-bottom: 32px;
  padding: 24px;
  background-color: white;
  border-radius: 8px;
  border: 1px solid var(--border-color);
}

.profile-avatar {
  width: 96px;
  height: 96px;
  border-radius: 50%;
  overflow: hidden;
  background-color: var(--primary-color);
  flex-shrink: 0;
}

.profile-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 36px;
  font-weight: 600;
}

.profile-info {
  flex: 1;
  min-width: 0;
}

.profile-name {
  font-size: 28px;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 4px;
}

.profile-email {
  font-size: 14px;
  color: var(--text-secondary);
  margin-bottom: 8px;
}

.profile-bio {
  font-size: 14px;
  color: var(--text-secondary);
  line-height: 1.6;
}

.tabs {
  display: flex;
  gap: 4px;
  margin-bottom: 24px;
  background-color: white;
  padding: 4px;
  border-radius: 8px;
  border: 1px solid var(--border-color);
}

.tab-btn {
  flex: 1;
  padding: 12px 24px;
  background: none;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.2s;
}

.tab-btn:hover {
  background-color: var(--background-color);
}

.tab-btn.active {
  background-color: var(--primary-color);
  color: white;
}

.tab-content {
  max-width: 800px;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.form-help {
  font-size: 12px;
  color: var(--text-secondary);
  margin-top: 4px;
  text-align: right;
}

.form-actions {
  margin-top: 24px;
}

.flex {
  display: flex;
}

.justify-between {
  justify-content: space-between;
}

.items-center {
  align-items: center;
}

.btn-sm {
  padding: 6px 12px;
  font-size: 13px;
}

.py-8 {
  padding-top: 32px;
  padding-bottom: 32px;
}

.list-group {
  display: flex;
  flex-direction: column;
  gap: 1px;
  background-color: var(--border-color);
  border-radius: 6px;
  overflow: hidden;
}

.list-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  background-color: white;
  transition: background-color 0.2s;
}

.list-item:hover {
  background-color: var(--background-color);
}

.item-content {
  flex: 1;
  min-width: 0;
}

.item-title {
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 4px;
}

.item-meta {
  font-size: 13px;
  color: var(--text-secondary);
}

.item-actions {
  display: flex;
  gap: 8px;
  margin-left: 16px;
}

.action-btn {
  padding: 6px 12px;
  border-radius: 4px;
  font-size: 13px;
  background: none;
  transition: all 0.2s;
}

.action-btn.edit {
  color: var(--primary-color);
}

.action-btn.edit:hover {
  background-color: rgba(59, 130, 246, 0.1);
}

.action-btn.delete {
  color: var(--danger-color);
}

.action-btn.delete:hover {
  background-color: rgba(239, 68, 68, 0.1);
}

.tags-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.tag-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  background-color: var(--background-color);
  border-radius: 6px;
}

.tag-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.tag-count {
  font-size: 13px;
  color: var(--text-secondary);
}

.text-base {
  font-size: 14px;
}

.px-4 {
  padding-left: 16px;
  padding-right: 16px;
}

.py-1 {
  padding-top: 4px;
  padding-bottom: 4px;
}

.color-picker {
  display: flex;
  align-items: center;
  gap: 12px;
}

.color-input {
  width: 50px;
  height: 40px;
  border: 1px solid var(--border-color);
  border-radius: 6px;
  cursor: pointer;
  padding: 2px;
}

.color-value {
  font-size: 14px;
  color: var(--text-secondary);
  font-family: monospace;
}

.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.2s;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

@media (max-width: 768px) {
  .profile-header {
    flex-direction: column;
    text-align: center;
  }

  .tabs {
    flex-direction: column;
  }

  .form-row {
    grid-template-columns: 1fr;
  }

  .list-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .item-actions {
    margin-left: 0;
    align-self: flex-end;
  }

  .tag-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
}
</style>
