<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getNote, createNote, updateNote } from '../api/notes'
import { getCategories } from '../api/categories'
import { getTags } from '../api/tags'

const route = useRoute()
const router = useRouter()

const isEdit = ref(!!route.params.id)
const loading = ref(false)
const submitting = ref(false)
const error = ref('')

const form = reactive({
  title: '',
  content: '',
  is_public: false,
  category_id: null,
  tag_ids: []
})

const categories = ref([])
const tags = ref([])

const fetchData = async () => {
  loading.value = true
  try {
    const [categoriesRes, tagsRes] = await Promise.all([
      getCategories(),
      getTags()
    ])
    categories.value = categoriesRes.data
    tags.value = tagsRes.data
    
    if (isEdit.value) {
      const noteRes = await getNote(route.params.id)
      const note = noteRes.data
      form.title = note.title
      form.content = note.content
      form.is_public = note.is_public
      form.category_id = note.category_id
      form.tag_ids = note.tags.map(tag => tag.id)
    }
  } catch (err) {
    error.value = '加载数据失败，请稍后重试'
    console.error('Failed to fetch data:', err)
  } finally {
    loading.value = false
  }
}

const handleSubmit = async () => {
  if (!form.title || !form.content) {
    error.value = '请填写标题和内容'
    return
  }

  submitting.value = true
  error.value = ''

  try {
    const noteData = {
      title: form.title,
      content: form.content,
      is_public: !!form.is_public,
      category_id: form.category_id ? Number(form.category_id) : null,
      tag_ids: form.tag_ids.map(id => Number(id))
    }

    if (isEdit.value) {
      await updateNote(route.params.id, noteData)
    } else {
      await createNote(noteData)
    }
    router.push('/my-notes')
  } catch (err) {
    error.value = isEdit.value ? '更新笔记失败，请稍后重试' : '创建笔记失败，请稍后重试'
    console.error('Failed to save note:', err)
  } finally {
    submitting.value = false
  }
}

const toggleTag = (tagId) => {
  const numericId = Number(tagId)
  const index = form.tag_ids.indexOf(numericId)
  if (index > -1) {
    form.tag_ids.splice(index, 1)
  } else {
    form.tag_ids.push(numericId)
  }
}

const goBack = () => {
  router.back()
}

onMounted(() => {
  fetchData()
})
</script>

<template>
  <div class="note-edit-page">
    <div class="container">
      <div v-if="loading" class="loading-container">
        <div class="spinner"></div>
      </div>
      
      <div v-else class="note-edit-form">
        <button class="back-btn" @click="goBack">
          ← 取消
        </button>
        
        <h1 class="page-title">
          {{ isEdit ? '编辑笔记' : '新建笔记' }}
        </h1>
        
        <form @submit.prevent="handleSubmit">
          <div v-if="error" class="alert alert-error">{{ error }}</div>
          
          <div class="form-group">
            <label class="form-label">标题 *</label>
            <input
              v-model="form.title"
              type="text"
              class="form-input"
              placeholder="请输入笔记标题"
              maxlength="200"
            />
            <p class="form-help">{{ form.title.length }}/200</p>
          </div>
          
          <div class="form-group">
            <label class="form-label">分类</label>
            <select v-model="form.category_id" class="form-input">
              <option :value="null">选择分类（可选）</option>
              <option
                v-for="category in categories"
                :key="category.id"
                :value="category.id"
              >
                {{ category.name }}
              </option>
            </select>
          </div>
          
          <div class="form-group">
            <label class="form-label">标签</label>
            <div class="tags-selector">
              <label
                v-for="tag in tags"
                :key="tag.id"
                class="tag-checkbox"
                :class="{ selected: form.tag_ids.includes(tag.id) }"
              >
                <input
                  type="checkbox"
                  :value="tag.id"
                  :checked="form.tag_ids.includes(tag.id)"
                  @change="toggleTag(tag.id)"
                  hidden
                />
                <span
                  class="tag"
                  :style="{ backgroundColor: form.tag_ids.includes(tag.id) ? tag.color : undefined }"
                >
                  {{ tag.name }}
                </span>
              </label>
              <span v-if="tags.length === 0" class="text-secondary text-sm">
                暂无标签，可在个人中心管理标签
              </span>
            </div>
          </div>
          
          <div class="form-group">
            <label class="form-label">内容 *</label>
            <textarea
              v-model="form.content"
              class="form-input form-textarea"
              placeholder="请输入笔记内容..."
              rows="15"
            ></textarea>
          </div>
          
          <div class="form-group">
            <label class="form-checkbox">
              <input
                type="checkbox"
                v-model="form.is_public"
              />
              <span>公开到广场（其他人可以看到这篇笔记）</span>
            </label>
          </div>
          
          <div class="form-actions">
            <button type="button" class="btn btn-outline" @click="goBack">
              取消
            </button>
            <button
              type="submit"
              class="btn btn-primary"
              :disabled="submitting"
            >
              <span v-if="submitting" class="spinner"></span>
              <span v-else>{{ isEdit ? '更新' : '发布' }}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<style scoped>
.note-edit-page {
  padding: 32px 0;
  min-height: calc(100vh - 64px);
}

.loading-container {
  display: flex;
  justify-content: center;
  padding: 80px 0;
}

.back-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  background: none;
  color: var(--text-secondary);
  font-size: 14px;
  margin-bottom: 24px;
  padding: 8px 12px;
  border-radius: 6px;
  transition: all 0.2s;
}

.back-btn:hover {
  background-color: var(--background-color);
  color: var(--primary-color);
}

.page-title {
  font-size: 28px;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 32px;
}

.note-edit-form {
  max-width: 800px;
  margin: 0 auto;
}

.form-help {
  font-size: 12px;
  color: var(--text-secondary);
  margin-top: 4px;
  text-align: right;
}

.tags-selector {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  min-height: 32px;
  align-items: center;
}

.tag-checkbox {
  cursor: pointer;
}

.tag-checkbox .tag {
  opacity: 0.5;
  transition: all 0.2s;
  background-color: var(--background-color);
  color: var(--text-secondary);
  border: 1px solid var(--border-color);
}

.tag-checkbox.selected .tag {
  opacity: 1;
  color: white;
  border-color: transparent;
}

.form-checkbox {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-size: 14px;
  color: var(--text-primary);
}

.form-checkbox input[type="checkbox"] {
  width: 18px;
  height: 18px;
  accent-color: var(--primary-color);
}

.form-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  margin-top: 32px;
  padding-top: 24px;
  border-top: 1px solid var(--border-color);
}

.text-secondary {
  color: var(--text-secondary);
}

.text-sm {
  font-size: 13px;
}

@media (max-width: 768px) {
  .page-title {
    font-size: 24px;
  }

  .form-actions {
    flex-direction: column;
  }

  .form-actions .btn {
    width: 100%;
  }
}
</style>
