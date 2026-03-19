<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { getNote, getPublicNote } from '../api/notes'
import { addFavorite, removeFavorite } from '../api/favorites'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const note = ref(null)
const loading = ref(false)
const error = ref('')

const fetchNote = async () => {
  loading.value = true
  error.value = ''
  
  try {
    const noteId = route.params.id
    let response
    
    if (authStore.isAuthenticated) {
      try {
        response = await getNote(noteId)
      } catch (err) {
        if (err.response?.status === 403) {
          response = await getPublicNote(noteId)
        } else {
          throw err
        }
      }
    } else {
      response = await getPublicNote(noteId)
    }
    
    note.value = response.data
  } catch (err) {
    if (err.response?.status === 404) {
      error.value = '笔记不存在或已被删除'
    } else {
      error.value = '加载笔记失败，请稍后重试'
    }
    console.error('Failed to fetch note:', err)
  } finally {
    loading.value = false
  }
}

const handleToggleFavorite = async () => {
  if (!authStore.isAuthenticated) {
    router.push({ name: 'Login', query: { redirect: route.fullPath } })
    return
  }
  
  try {
    if (note.value.is_favorited) {
      await removeFavorite(note.value.id)
    } else {
      await addFavorite(note.value.id)
    }
    note.value.is_favorited = !note.value.is_favorited
  } catch (err) {
    console.error('Failed to toggle favorite:', err)
  }
}

const handleEdit = () => {
  router.push(`/notes/${note.value.id}/edit`)
}

const goBack = () => {
  router.back()
}

onMounted(() => {
  fetchNote()
})
</script>

<template>
  <div class="note-detail-page">
    <div class="container">
      <div v-if="loading" class="loading-container">
        <div class="spinner"></div>
      </div>
      
      <div v-else-if="error" class="error-container">
        <div class="empty-state-icon">❌</div>
        <p>{{ error }}</p>
        <button class="btn btn-primary mt-4" @click="goBack">
          返回上一页
        </button>
      </div>
      
      <div v-else-if="note" class="note-detail">
        <button class="back-btn" @click="goBack">
          ← 返回
        </button>
        
        <header class="note-header">
          <h1 class="note-title">{{ note.title }}</h1>
          <div class="note-meta">
            <div class="author-info">
              <span class="author-avatar">
                {{ note.author?.username?.charAt(0)?.toUpperCase() || 'U' }}
              </span>
              <div class="author-details">
                <span class="author-name">{{ note.author?.username }}</span>
                <span class="publish-date">
                  发布于 {{ new Date(note.created_at).toLocaleDateString('zh-CN') }}
                </span>
              </div>
            </div>
            
            <div class="note-actions">
              <button
                class="btn btn-outline"
                :class="{ active: note.is_favorited }"
                @click="handleToggleFavorite"
              >
                <span>{{ note.is_favorited ? '❤️' : '🤍' }}</span>
                {{ note.is_favorited ? '已收藏' : '收藏' }}
              </button>
              
              <button
                v-if="authStore.isAuthenticated && authStore.user?.id === note.author_id"
                class="btn btn-primary"
                @click="handleEdit"
              >
                ✏️ 编辑
              </button>
            </div>
          </div>
          
          <div class="note-tags" v-if="note.tags?.length">
            <span
              v-for="tag in note.tags"
              :key="tag.id"
              class="tag"
              :style="{ backgroundColor: tag.color }"
            >
              {{ tag.name }}
            </span>
          </div>
          
          <div class="note-stats">
            <span class="stat-item">
              <span>👁️</span>
              {{ note.views }} 次浏览
            </span>
            <span class="stat-item" v-if="note.is_public">
              <span>🌐</span>
              公开笔记
            </span>
            <span class="stat-item" v-else>
              <span>🔒</span>
              私密笔记
            </span>
            <span v-if="note.category" class="stat-item">
              <span>📁</span>
              {{ note.category.name }}
            </span>
          </div>
        </header>
        
        <article class="note-content">
          <div class="markdown-body">
            <pre>{{ note.content }}</pre>
          </div>
        </article>
        
        <footer class="note-footer">
          <p>最后更新于 {{ new Date(note.updated_at).toLocaleString('zh-CN') }}</p>
        </footer>
      </div>
    </div>
  </div>
</template>

<style scoped>
.note-detail-page {
  padding: 32px 0;
  min-height: calc(100vh - 64px);
}

.loading-container {
  display: flex;
  justify-content: center;
  padding: 80px 0;
}

.error-container {
  text-align: center;
  padding: 80px 20px;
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

.note-detail {
  max-width: 800px;
  margin: 0 auto;
}

.note-header {
  margin-bottom: 32px;
  padding-bottom: 24px;
  border-bottom: 1px solid var(--border-color);
}

.note-title {
  font-size: 32px;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 16px;
  line-height: 1.3;
}

.note-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 16px;
}

.author-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.author-avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background-color: var(--primary-color);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 16px;
}

.author-details {
  display: flex;
  flex-direction: column;
}

.author-name {
  font-weight: 600;
  color: var(--text-primary);
}

.publish-date {
  font-size: 13px;
  color: var(--text-secondary);
}

.note-actions {
  display: flex;
  gap: 12px;
}

.note-actions .btn.active {
  background-color: #fef2f2;
  border-color: #fecaca;
  color: #dc2626;
}

.note-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
}

.note-stats {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  font-size: 14px;
  color: var(--text-secondary);
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 6px;
}

.note-content {
  margin-bottom: 32px;
}

.markdown-body {
  font-size: 16px;
  line-height: 1.8;
  color: var(--text-primary);
}

.markdown-body pre {
  white-space: pre-wrap;
  word-wrap: break-word;
  font-family: inherit;
  margin: 0;
}

.note-footer {
  padding-top: 24px;
  border-top: 1px solid var(--border-color);
  color: var(--text-secondary);
  font-size: 14px;
}

.mt-4 {
  margin-top: 16px;
}

@media (max-width: 768px) {
  .note-title {
    font-size: 24px;
  }

  .note-meta {
    flex-direction: column;
    align-items: flex-start;
  }

  .note-actions {
    width: 100%;
  }

  .note-actions .btn {
    flex: 1;
  }
}
</style>
