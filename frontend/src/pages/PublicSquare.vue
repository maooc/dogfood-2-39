<script setup>
import { ref, onMounted } from 'vue'
import { getPublicNotes } from '../api/notes'
import { addFavorite, removeFavorite } from '../api/favorites'
import { useAuthStore } from '../stores/auth'
import NoteCard from '../components/NoteCard.vue'

const authStore = useAuthStore()

const notes = ref([])
const loading = ref(false)
const keyword = ref('')
const page = ref(1)
const limit = 12
const hasMore = ref(true)

const fetchNotes = async (reset = false) => {
  if (reset) {
    page.value = 1
    hasMore.value = true
  }
  
  if (!hasMore.value) return
  
  loading.value = true
  try {
    const params = {
      skip: (page.value - 1) * limit,
      limit: limit
    }
    if (keyword.value) {
      params.keyword = keyword.value
    }
    
    const response = await getPublicNotes(params)
    
    if (reset) {
      notes.value = response.data
    } else {
      notes.value = [...notes.value, ...response.data]
    }
    
    hasMore.value = response.data.length === limit
    page.value++
  } catch (err) {
    console.error('Failed to fetch notes:', err)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  fetchNotes(true)
}

const handleToggleFavorite = async (note) => {
  if (!authStore.isAuthenticated) {
    alert('请先登录后再收藏')
    return
  }
  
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

onMounted(() => {
  fetchNotes(true)
})
</script>

<template>
  <div class="public-square-page">
    <div class="page-header">
      <div class="container">
        <h1 class="page-title">公开广场</h1>
        <p class="page-desc">发现来自社区的优秀笔记，获取灵感与知识</p>
        
        <div class="search-bar">
          <div class="search-input-wrapper">
            <input
              v-model="keyword"
              type="text"
              class="form-input"
              placeholder="搜索公开笔记..."
              @keyup.enter="handleSearch"
            />
            <button class="search-btn" @click="handleSearch">
              🔍
            </button>
          </div>
        </div>
      </div>
    </div>

    <div class="container">
      <div v-if="loading && notes.length === 0" class="loading-container">
        <div class="spinner"></div>
      </div>
      
      <div v-else-if="notes.length > 0" class="notes-grid">
        <NoteCard
          v-for="note in notes"
          :key="note.id"
          :note="note"
          :show-actions="true"
          :on-toggle-favorite="handleToggleFavorite"
        />
      </div>
      
      <div v-else class="empty-state">
        <div class="empty-state-icon">🔍</div>
        <h3>没有找到笔记</h3>
        <p>尝试其他关键词或浏览全部内容</p>
        <button v-if="keyword" class="btn btn-primary mt-4" @click="keyword = ''; fetchNotes(true)">
          查看全部笔记
        </button>
      </div>
      
      <div v-if="hasMore && notes.length > 0" class="load-more">
        <button
          class="btn btn-outline"
          @click="fetchNotes"
          :disabled="loading"
        >
          <span v-if="loading" class="spinner"></span>
          <span v-else>加载更多</span>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.public-square-page {
  min-height: calc(100vh - 64px);
}

.page-header {
  background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
  color: white;
  padding: 48px 0;
  text-align: center;
}

.page-title {
  font-size: 36px;
  font-weight: 700;
  margin-bottom: 8px;
}

.page-desc {
  font-size: 16px;
  opacity: 0.9;
  margin-bottom: 32px;
}

.search-bar {
  max-width: 500px;
  margin: 0 auto;
}

.search-input-wrapper {
  position: relative;
}

.search-input-wrapper .form-input {
  background-color: rgba(255, 255, 255, 0.95);
  border: none;
  padding-right: 48px;
  color: var(--text-primary);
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

.container {
  padding: 32px 20px;
}

.notes-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 24px;
  margin-bottom: 32px;
}

.loading-container {
  display: flex;
  justify-content: center;
  padding: 80px 0;
}

.load-more {
  text-align: center;
}

.mt-4 {
  margin-top: 16px;
}

@media (max-width: 768px) {
  .page-header {
    padding: 32px 0;
  }

  .page-title {
    font-size: 28px;
  }

  .notes-grid {
    grid-template-columns: 1fr;
  }
}
</style>
