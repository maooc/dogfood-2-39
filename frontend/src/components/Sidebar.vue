<script setup>
import { ref, onMounted } from 'vue'
import { getCategories } from '../api/categories'
import { getTags } from '../api/tags'

const emit = defineEmits(['filterChange'])

const categories = ref([])
const tags = ref([])
const selectedCategory = ref(null)
const selectedTag = ref(null)
const loading = ref(false)

const fetchData = async () => {
  loading.value = true
  try {
    const [categoriesRes, tagsRes] = await Promise.all([
      getCategories(),
      getTags()
    ])
    categories.value = categoriesRes.data
    tags.value = tagsRes.data
  } catch (err) {
    console.error('Failed to fetch sidebar data:', err)
  } finally {
    loading.value = false
  }
}

const handleCategoryClick = (category) => {
  if (selectedCategory.value?.id === category.id) {
    selectedCategory.value = null
  } else {
    selectedCategory.value = category
  }
  emitFilterChange()
}

const handleTagClick = (tag) => {
  if (selectedTag.value?.id === tag.id) {
    selectedTag.value = null
  } else {
    selectedTag.value = tag
  }
  emitFilterChange()
}

const emitFilterChange = () => {
  emit('filterChange', {
    categoryId: selectedCategory.value?.id || null,
    tagId: selectedTag.value?.id || null
  })
}

const clearFilters = () => {
  selectedCategory.value = null
  selectedTag.value = null
  emitFilterChange()
}

onMounted(() => {
  fetchData()
})

defineExpose({
  fetchData,
  clearFilters
})
</script>

<template>
  <aside class="sidebar">
    <div class="sidebar-section">
      <h3 class="section-title">分类</h3>
      <div v-if="loading" class="loading">
        <div class="spinner"></div>
      </div>
      <ul v-else class="sidebar-list">
        <li
          v-for="category in categories"
          :key="category.id"
          class="sidebar-item"
          :class="{ active: selectedCategory?.id === category.id }"
          @click="handleCategoryClick(category)"
        >
          <span class="item-name">{{ category.name }}</span>
          <span class="item-count">{{ category.note_count }}</span>
        </li>
        <li v-if="categories.length === 0" class="empty-item">暂无分类</li>
      </ul>
    </div>

    <div class="sidebar-section">
      <h3 class="section-title">标签</h3>
      <div v-if="loading" class="loading">
        <div class="spinner"></div>
      </div>
      <div v-else class="tags-cloud">
        <span
          v-for="tag in tags"
          :key="tag.id"
          class="tag"
          :class="{ active: selectedTag?.id === tag.id }"
          :style="{ backgroundColor: selectedTag?.id === tag.id ? tag.color : undefined }"
          @click="handleTagClick(tag)"
        >
          {{ tag.name }}
          <span class="tag-count">{{ tag.note_count }}</span>
        </span>
        <span v-if="tags.length === 0" class="empty-item">暂无标签</span>
      </div>
    </div>

    <button
      v-if="selectedCategory || selectedTag"
      class="btn btn-outline w-full mt-4"
      @click="clearFilters"
    >
      清除筛选
    </button>
  </aside>
</template>

<style scoped>
.sidebar {
  width: 280px;
  flex-shrink: 0;
}

.sidebar-section {
  background-color: white;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 16px;
  border: 1px solid var(--border-color);
}

.section-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--border-color);
}

.sidebar-list {
  list-style: none;
}

.sidebar-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px;
  border-radius: 6px;
  cursor: pointer;
  transition: background-color 0.2s;
  margin-bottom: 4px;
}

.sidebar-item:hover {
  background-color: var(--background-color);
}

.sidebar-item.active {
  background-color: var(--primary-color);
  color: white;
}

.item-name {
  font-size: 14px;
}

.item-count {
  font-size: 12px;
  color: var(--text-secondary);
  background-color: var(--background-color);
  padding: 2px 8px;
  border-radius: 10px;
}

.sidebar-item.active .item-count {
  background-color: rgba(255, 255, 255, 0.2);
  color: white;
}

.tags-cloud {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tags-cloud .tag {
  cursor: pointer;
  transition: all 0.2s;
  background-color: var(--background-color);
  color: var(--text-secondary);
  border: 1px solid var(--border-color);
}

.tags-cloud .tag:hover {
  transform: scale(1.05);
}

.tags-cloud .tag.active {
  color: white;
  border-color: transparent;
}

.tag-count {
  margin-left: 4px;
  opacity: 0.8;
}

.empty-item {
  font-size: 13px;
  color: var(--text-secondary);
  padding: 8px 12px;
}

.loading {
  display: flex;
  justify-content: center;
  padding: 20px;
}

.w-full {
  width: 100%;
}

.mt-4 {
  margin-top: 16px;
}
</style>
