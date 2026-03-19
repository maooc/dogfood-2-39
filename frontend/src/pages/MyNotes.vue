<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getNotes, deleteNote } from '../api/notes'
import { addFavorite, removeFavorite } from '../api/favorites'
import NoteCard from '../components/NoteCard.vue'
import Sidebar from '../components/Sidebar.vue'

const router = useRouter()

const notes = ref([])
const loading = ref(false)
const keyword = ref('')
const filters = ref({
  categoryId: null,
  tagId: null
})
const sidebarRef = ref(null)

const fetchNotes = async () => {
  loading.value = true
  try {
    const params = {}
    if (keyword.value) {
      params.keyword = keyword.value
    }
    if (filters.value.categoryId) {
      params.category_id = filters.value.categoryId
    }
    if (filters.value.tagId) {
      params.tag_id = filters.value.tagId
    }
    
    const response = await getNotes(params)
    notes.value = response.data
  } catch (err) {
    console.error('Failed to fetch notes:', err)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  fetchNotes()
}

const handleFilterChange = (newFilters) => {
  filters.value = newFilters
  fetchNotes()
}

const handleEdit = (note) => {
  router.push(`/notes/${note.id}/edit`)
}

const handleDelete = async (note) => {
  if (!confirm('确定要删除这篇笔记吗？')) {
    return
  }
  
  try {
    await deleteNote(note.id)
    notes.value = notes.value.filter(n => n.id !== note.id)
  } catch (err) {
    console.error('Failed to delete note:', err)
    alert('删除失败，请稍后重试')
  }
}

const handleToggleFavorite = async (note) => {
  try {
    if (note.is_favorited) {
      await removeFavorite(note.id)
    } else {
      await addFavorite(note.id)
    }
    note.is_favorited = !note.is_favorited
  } catch (err) {
    console.error('Failed to toggle favorite:', err)
  }
}

const handleCreateNote = () => {
  router.push('/notes/new')
}

onMounted(() => {
  fetchNotes()
})
</script>

<template>
  <div class="my-notes-page">
    <div class="container">
      <div class="page-header">
        <div class="header-content">
          <h1 class="page-title">我的笔记</h1>
          <p class="page-desc">共 {{ notes.length }} 篇笔记</p>
        </div>
        <button class="btn btn-primary" @click="handleCreateNote">
          + 新建笔记
        </button>
      </div>

      <div class="search-bar">
        <div class="search-input-wrapper">
          <input
            v-model="keyword"
            type="text"
            class="form-input"
            placeholder="搜索笔记..."
            @keyup.enter="handleSearch"
          />
          <button class="search-btn" @click="handleSearch">
            🔍
          </button>
        </div>
      </div>

      <div class="page-content">
        <Sidebar
          ref="sidebarRef"
          @filter-change="handleFilterChange"
        />
        
        <main class="main-content">
          <div v-if="loading" class="loading-container">
            <div class="spinner"></div>
          </div>
          
          <div v-else-if="notes.length > 0" class="notes-grid">
            <NoteCard
              v-for="note in notes"
              :key="note.id"
              :note="note"
              :show-actions="true"
              :on-edit="handleEdit"
              :on-delete="handleDelete"
              :on-toggle-favorite="handleToggleFavorite"
            />
          </div>
          
          <div v-else class="empty-state">
            <div class="empty-state-icon">📝</div>
            <h3>还没有笔记</h3>
            <p>开始记录你的第一篇笔记吧</p>
            <button class="btn btn-primary mt-4" @click="handleCreateNote">
              新建笔记
            </button>
          </div>
        </main>
      </div>
    </div>
  </div>
</template>

<style scoped>
.my-notes-page {
  padding: 32px 0;
  min-height: calc(100vh - 64px);
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
}

.header-content {
  display: flex;
  align-items: baseline;
  gap: 16px;
}

.page-title {
  font-size: 28px;
  font-weight: 700;
  color: var(--text-primary);
}

.page-desc {
  font-size: 14px;
  color: var(--text-secondary);
}

.search-bar {
  margin-bottom: 24px;
}

.search-input-wrapper {
  position: relative;
  max-width: 500px;
}

.search-btn {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  font-size: 18px;
  color: var(--text-secondary);
}

.page-content {
  display: flex;
  gap: 24px;
  align-items: flex-start;
}

.main-content {
  flex: 1;
  min-width: 0;
}

.notes-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 24px;
}

.loading-container {
  display: flex;
  justify-content: center;
  padding: 80px 0;
}

.mt-4 {
  margin-top: 16px;
}

@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }

  .page-content {
    flex-direction: column;
  }

  .notes-grid {
    grid-template-columns: 1fr;
  }
}
</style>
