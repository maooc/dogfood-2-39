<script setup>
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

const mobileMenuOpen = ref(false)

const toggleMobileMenu = () => {
  mobileMenuOpen.value = !mobileMenuOpen.value
}

const handleLogout = () => {
  authStore.handleLogout()
  router.push({ name: 'Home' })
  mobileMenuOpen.value = false
}

const navItems = [
  { name: 'Home', label: '首页', path: '/' },
  { name: 'PublicSquare', label: '公开广场', path: '/public-square' },
]

const authNavItems = [
  { name: 'MyNotes', label: '我的笔记', path: '/my-notes' },
  { name: 'Profile', label: '个人中心', path: '/profile' },
]
</script>

<template>
  <nav class="navbar">
    <div class="container navbar-container">
      <router-link to="/" class="navbar-brand">
        <span class="brand-icon">📚</span>
        <span>Knowledge Vault</span>
      </router-link>

      <div class="navbar-menu">
        <div class="navbar-nav">
          <router-link
            v-for="item in navItems"
            :key="item.name"
            :to="item.path"
            class="nav-link"
          >
            {{ item.label }}
          </router-link>
          
          <template v-if="authStore.isAuthenticated">
            <router-link
              v-for="item in authNavItems"
              :key="item.name"
              :to="item.path"
              class="nav-link"
            >
              {{ item.label }}
            </router-link>
          </template>
        </div>

        <div class="navbar-actions">
          <template v-if="authStore.isAuthenticated">
            <router-link to="/notes/new" class="btn btn-primary">
              <span>+</span> 新建笔记
            </router-link>
            <div class="user-menu">
              <button class="user-avatar">
              <span v-if="authStore.user?.avatar">
                <img :src="authStore.user.avatar" alt="avatar" />
              </span>
              <span v-else class="avatar-placeholder">
                {{ authStore.user?.username?.charAt(0)?.toUpperCase() || 'U' }}
              </span>
              </button>
              <button class="btn btn-outline" @click="handleLogout">
                退出登录
              </button>
            </div>
          </template>
          <template v-else>
            <router-link to="/login" class="btn btn-outline">登录</router-link>
            <router-link to="/register" class="btn btn-primary">注册</router-link>
          </template>
        </div>
      </div>

      <button class="mobile-menu-btn" @click="toggleMobileMenu">
        <span v-if="!mobileMenuOpen">☰</span>
        <span v-else>✕</span>
      </button>
    </div>

    <transition name="mobile-menu">
      <div v-if="mobileMenuOpen" class="mobile-menu-content">
        <div class="mobile-nav">
          <router-link
            v-for="item in navItems"
            :key="item.name"
            :to="item.path"
            class="mobile-nav-link"
            @click="mobileMenuOpen = false"
          >
            {{ item.label }}
          </router-link>
          
          <template v-if="authStore.isAuthenticated">
            <router-link
              v-for="item in authNavItems"
              :key="item.name"
              :to="item.path"
              class="mobile-nav-link"
              @click="mobileMenuOpen = false"
            >
              {{ item.label }}
            </router-link>
            <router-link
              to="/notes/new"
              class="mobile-nav-link"
              @click="mobileMenuOpen = false"
            >
              + 新建笔记
            </router-link>
            <button class="mobile-nav-link logout" @click="handleLogout">
              退出登录
            </button>
          </template>
          <template v-else>
            <router-link
              to="/login"
              class="mobile-nav-link"
              @click="mobileMenuOpen = false"
            >
              登录
            </router-link>
            <router-link
              to="/register"
              class="mobile-nav-link"
              @click="mobileMenuOpen = false"
            >
              注册
            </router-link>
          </template>
        </div>
      </div>
    </transition>
  </nav>
</template>

<style scoped>
.navbar {
  background-color: white;
  border-bottom: 1px solid var(--border-color);
  position: sticky;
  top: 0;
  z-index: 100;
}

.navbar-container {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 64px;
}

.navbar-brand {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 20px;
  font-weight: 600;
  color: var(--text-primary);
}

.brand-icon {
  font-size: 24px;
}

.navbar-menu {
  display: flex;
  align-items: center;
  gap: 32px;
}

.navbar-nav {
  display: flex;
  gap: 24px;
}

.nav-link {
  color: var(--text-secondary);
  font-weight: 500;
  padding: 8px 0;
  border-bottom: 2px solid transparent;
  transition: all 0.2s;
}

.nav-link:hover {
  color: var(--primary-color);
}

.navbar-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-menu {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background-color: var(--primary-color);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 14px;
  overflow: hidden;
}

.user-avatar img {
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
}

.mobile-menu-btn {
  display: none;
  width: 40px;
  height: 40px;
  align-items: center;
  justify-content: center;
  background: none;
  font-size: 20px;
  color: var(--text-primary);
}

.mobile-menu-content {
  display: none;
  padding: 16px 0;
  border-top: 1px solid var(--border-color);
}

.mobile-nav {
  display: flex;
  flex-direction: column;
}

.mobile-nav-link {
  padding: 12px 20px;
  color: var(--text-primary);
  font-weight: 500;
}

.mobile-nav-link:hover {
  background-color: var(--background-color);
}

.mobile-menu-enter-active,
.mobile-menu-leave-active {
  transition: opacity 0.2s;
}

.mobile-menu-enter-from,
.mobile-menu-leave-to {
  opacity: 0;
}

@media (max-width: 768px) {
  .navbar-menu {
    display: none;
  }

  .mobile-menu-btn {
    display: flex;
  }

  .mobile-menu-content {
    display: block;
  }
}
</style>
