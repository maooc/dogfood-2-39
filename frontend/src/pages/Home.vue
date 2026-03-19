<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { getPublicNotes } from '../api/notes'
import NoteCard from '../components/NoteCard.vue'

const router = useRouter()
const authStore = useAuthStore()

const notes = ref([])
const loading = ref(false)
const hasMore = ref(true)
const page = ref(1)
const limit = 6

const fetchNotes = async () => {
  loading.value = true
  try {
    const response = await getPublicNotes({
      skip: (page.value - 1) * limit,
      limit: limit
    })
    if (page.value === 1) {
      notes.value = response.data
    } else {
      notes.value = [...notes.value, ...response.data]
    }
    hasMore.value = response.data.length === limit
  } catch (err) {
    console.error('Failed to fetch notes:', err)
  } finally {
    loading.value = false
  }
}

const loadMore = () => {
  page.value++
  fetchNotes()
}

const goToSquare = () => {
  router.push({ name: 'PublicSquare' })
}

onMounted(() => {
  fetchNotes()
})
</script>

<template>
  <div class="home-page">
    <section class="hero">
      <div class="container">
        <div class="hero-content">
          <h1 class="hero-title">
            记录知识，分享智慧
          </h1>
          <p class="hero-subtitle">
            Knowledge Vault 是一个简洁高效的在线笔记与知识库平台，
            帮助你整理知识、记录灵感、分享见解。
          </p>
          <div class="hero-actions">
            <template v-if="!authStore.isAuthenticated">
              <router-link to="/register" class="btn btn-primary btn-lg">
                立即开始
              </router-link>
              <router-link to="/login" class="btn btn-outline btn-lg">
                登录账号
              </router-link>
            </template>
            <template v-else>
              <router-link to="/notes/new" class="btn btn-primary btn-lg">
                开始写笔记
              </router-link>
              <router-link to="/my-notes" class="btn btn-outline btn-lg">
                查看我的笔记
              </router-link>
            </template>
          </div>
        </div>
      </div>
    </section>

    <section class="features">
      <div class="container">
        <h2 class="section-title">为什么选择 Knowledge Vault？</h2>
        <div class="features-grid">
          <div class="feature-card">
            <div class="feature-icon">📝</div>
            <h3 class="feature-title">简洁编辑</h3>
            <p class="feature-desc">
              简洁直观的编辑器，让你专注于内容创作，无需担心复杂的格式设置。
            </p>
          </div>
          <div class="feature-card">
            <div class="feature-icon">🏷️</div>
            <h3 class="feature-title">分类管理</h3>
            <p class="feature-desc">
              支持分类和标签系统，轻松组织和管理你的知识内容。
            </p>
          </div>
          <div class="feature-card">
            <div class="feature-icon">🌐</div>
            <h3 class="feature-title">公开分享</h3>
            <p class="feature-desc">
              将你的笔记公开分享到广场，与其他用户交流学习。
            </p>
          </div>
          <div class="feature-card">
            <div class="feature-icon">🔍</div>
            <h3 class="feature-title">全文搜索</h3>
            <p class="feature-desc">
              强大的搜索功能，快速定位你需要的笔记内容。
            </p>
          </div>
        </div>
      </div>
    </section>

    <section class="recent-notes">
      <div class="container">
        <div class="section-header">
          <h2 class="section-title">最新公开笔记</h2>
          <button class="btn btn-outline" @click="goToSquare">
            查看全部 →
          </button>
        </div>
        <div v-if="loading && notes.length === 0" class="loading-container">
          <div class="spinner"></div>
        </div>
        <div v-else class="notes-grid">
          <NoteCard
            v-for="note in notes"
            :key="note.id"
            :note="note"
            :show-actions="true"
          />
        </div>
        <div v-if="notes.length === 0 && !loading" class="empty-state">
          <div class="empty-state-icon">📭</div>
          <p>还没有公开笔记</p>
        </div>
        <div v-if="hasMore && !loading" class="load-more">
          <button class="btn btn-outline" @click="loadMore" :disabled="loading">
            {{ loading ? '加载中...' : '加载更多' }}
          </button>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.hero {
  background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
  color: white;
  padding: 80px 0;
  text-align: center;
}

.hero-content {
  max-width: 700px;
  margin: 0 auto;
}

.hero-title {
  font-size: 48px;
  font-weight: 700;
  margin-bottom: 24px;
  line-height: 1.2;
}

.hero-subtitle {
  font-size: 18px;
  opacity: 0.9;
  margin-bottom: 32px;
  line-height: 1.6;
}

.hero-actions {
  display: flex;
  gap: 16px;
  justify-content: center;
  flex-wrap: wrap;
}

.btn-lg {
  padding: 12px 28px;
  font-size: 16px;
}

.features {
  padding: 80px 0;
  background-color: var(--background-color);
}

.section-title {
  font-size: 32px;
  font-weight: 700;
  text-align: center;
  margin-bottom: 48px;
  color: var(--text-primary);
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 24px;
}

.feature-card {
  background-color: white;
  border-radius: 12px;
  padding: 32px 24px;
  text-align: center;
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border-color);
  transition: all 0.2s;
}

.feature-card:hover {
  box-shadow: var(--shadow-md);
  transform: translateY(-4px);
}

.feature-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.feature-title {
  font-size: 20px;
  font-weight: 600;
  margin-bottom: 12px;
  color: var(--text-primary);
}

.feature-desc {
  font-size: 14px;
  color: var(--text-secondary);
  line-height: 1.6;
}

.recent-notes {
  padding: 80px 0;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 32px;
}

.section-header .section-title {
  margin-bottom: 0;
  text-align: left;
}

.notes-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 24px;
}

.loading-container {
  display: flex;
  justify-content: center;
  padding: 40px;
}

.load-more {
  text-align: center;
  margin-top: 32px;
}

@media (max-width: 768px) {
  .hero {
    padding: 48px 0;
  }

  .hero-title {
    font-size: 32px;
  }

  .hero-subtitle {
    font-size: 16px;
  }

  .features,
  .recent-notes {
    padding: 48px 0;
  }

  .section-title {
    font-size: 24px;
  }

  .section-header {
    flex-direction: column;
    gap: 16px;
    align-items: flex-start;
  }

  .notes-grid {
    grid-template-columns: 1fr;
  }
}
</style>
