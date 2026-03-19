<script setup>
import { ref, reactive } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

const form = reactive({
  username: '',
  password: ''
})

const loading = ref(false)
const error = ref('')

const handleSubmit = async () => {
  if (!form.username || !form.password) {
    error.value = '请填写用户名和密码'
    return
  }

  loading.value = true
  error.value = ''

  const success = await authStore.handleLogin(form.username, form.password)
  
  if (success) {
    const redirect = route.query.redirect || '/'
    router.push(redirect)
  } else {
    error.value = authStore.error
  }
  
  loading.value = false
}
</script>

<template>
  <div class="auth-page">
    <div class="auth-container">
      <div class="auth-card card">
        <div class="auth-header">
          <h1 class="auth-title">欢迎回来</h1>
          <p class="auth-subtitle">登录你的 Knowledge Vault 账号</p>
        </div>
        
        <form @submit.prevent="handleSubmit" class="auth-form">
          <div v-if="error" class="alert alert-error">{{ error }}</div>
          
          <div class="form-group">
            <label class="form-label">用户名</label>
            <input
              v-model="form.username"
              type="text"
              class="form-input"
              placeholder="请输入用户名"
              autocomplete="username"
            />
          </div>
          
          <div class="form-group">
            <label class="form-label">密码</label>
            <input
              v-model="form.password"
              type="password"
              class="form-input"
              placeholder="请输入密码"
              autocomplete="current-password"
              @keyup.enter="handleSubmit"
            />
          </div>
          
          <button
            type="submit"
            class="btn btn-primary w-full"
            :disabled="loading"
          >
            <span v-if="loading" class="spinner"></span>
            <span v-else>登录</span>
          </button>
        </form>
        
        <div class="auth-footer">
          <p>还没有账号？</p>
          <router-link to="/register" class="auth-link">立即注册</router-link>
        </div>
        
        <div class="test-account">
          <p class="test-title">测试账号：</p>
          <p class="test-info">用户名：testuser</p>
          <p class="test-info">密码：testpass123</p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.auth-page {
  min-height: calc(100vh - 64px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  background-color: var(--background-color);
}

.auth-container {
  width: 100%;
  max-width: 420px;
}

.auth-card {
  padding: 32px;
}

.auth-header {
  text-align: center;
  margin-bottom: 32px;
}

.auth-title {
  font-size: 24px;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 8px;
}

.auth-subtitle {
  font-size: 14px;
  color: var(--text-secondary);
}

.auth-form {
  margin-bottom: 24px;
}

.w-full {
  width: 100%;
}

.auth-footer {
  text-align: center;
  font-size: 14px;
  color: var(--text-secondary);
}

.auth-footer p {
  margin-bottom: 8px;
}

.auth-link {
  font-weight: 600;
  color: var(--primary-color);
}

.test-account {
  margin-top: 24px;
  padding: 16px;
  background-color: var(--background-color);
  border-radius: 8px;
  font-size: 13px;
  color: var(--text-secondary);
}

.test-title {
  font-weight: 600;
  margin-bottom: 8px;
  color: var(--text-primary);
}

.test-info {
  margin-bottom: 4px;
}

.test-info:last-child {
  margin-bottom: 0;
}
</style>
