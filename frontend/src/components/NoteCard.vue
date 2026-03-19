<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const props = defineProps({
  note: {
    type: Object,
    required: true
  },
  showActions: {
    type: Boolean,
    default: false
  },
  onEdit: {
    type: Function,
    default: null
  },
  onDelete: {
    type: Function,
    default: null
  },
  onToggleFavorite: {
    type: Function,
    default: null
  }
})

const router = useRouter()
const authStore = useAuthStore()

const isPublicNote = computed(() => {
  return window.location.pathname.includes('public-square') || 
         window.location.pathname.includes('/notes/') && props.note.is_public
})

const goToDetail = () => {
  if (isPublicNote.value) {
    router.push(`/notes/${props.note.id}`)
  } else {
    router.push(`/notes/${props.note.id}`)
  }
}

const handleEdit = (e) => {
  e.stopPropagation()
  if (props.onEdit) {
    props.onEdit(props.note)
  }
}

const handleDelete = (e) => {
  e.stopPropagation()
  if (props.onDelete) {
    props.onDelete(props.note)
  }
}

const handleToggleFavorite = (e) => {
  e.stopPropagation()
  if (props.onToggleFavorite) {
    props.onToggleFavorite(props.note)
  }
}
</script>

<template>
  <div class="note-card card" @click="goToDetail">
    <div class="note-card-header">
      <h3 class="note-title">{{ note.title }}</h3>
      <div class="note-meta">
        <span class="note-author">
          <span class="author-avatar">
            {{ note.author?.username?.charAt(0)?.toUpperCase() || 'U' }}
          </span>
          {{ note.author?.username }}
        </span>
        <span class="note-date">
          {{ new Date(note.updated_at).toLocaleDateString('zh-CN') }}
        </span>
      </div>
    </div>
    
    <div class="note-card-body">
      <p class="note-excerpt">{{ note.content_summary || note.content?.slice(0, 150) + '...' }}</p>
    </div>
    
    <div class="note-card-footer">
      <div class="note-tags">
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
          {{ note.views }}
        </span>
        <span v-if="note.is_public" class="stat-item is-public">🌐 公开</span>
      </div>
      
      <div v-if="showActions" class="note-actions">
        <button
          v-if="authStore.isAuthenticated"
          class="action-btn favorite"
          :class="{ active: note.is_favorited }"
          @click="handleToggleFavorite"
        >
          {{ note.is_favorited ? '❤️' : '🤍' }}
        </button>
        <button v-if="onEdit" class="action-btn edit" @click="handleEdit">
          ✏️
        </button>
        <button v-if="onDelete" class="action-btn delete" @click="handleDelete">
          🗑️
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.note-card {
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  flex-direction: column;
  height: 100%;
}

.note-card:hover {
  box-shadow: var(--shadow-md);
  transform: translateY(-2px);
}

.note-card-header {
  padding: 16px 16px 0;
}

.note-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 8px;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.note-meta {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 12px;
  color: var(--text-secondary);
}

.note-author {
  display: flex;
  align-items: center;
  gap: 4px;
}

.author-avatar {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background-color: var(--primary-color);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 10px;
  font-weight: 600;
}

.note-card-body {
  padding: 12px 16px;
  flex: 1;
}

.note-excerpt {
  font-size: 14px;
  color: var(--text-secondary);
  line-height: 1.6;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.note-card-footer {
  padding: 12px 16px 16px;
  border-top: 1px solid var(--border-color);
}

.note-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 12px;
}

.note-stats {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: var(--text-secondary);
}

.stat-item.is-public {
  color: var(--success-color);
}

.note-actions {
  display: flex;
  gap: 8px;
  margin-top: 12px;
}

.action-btn {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  background: none;
  font-size: 16px;
  transition: background-color 0.2s;
}

.action-btn:hover {
  background-color: var(--background-color);
}

.action-btn.favorite.active {
  color: var(--danger-color);
}

.action-btn.edit:hover {
  color: var(--primary-color);
}

.action-btn.delete:hover {
  color: var(--danger-color);
}
</style>
