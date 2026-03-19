<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const form = reactive({
  username: '',
  email: '',
  password: '',
  confirmPassword: ''
})

const loading = ref(false)
const error = ref('')

const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return re.test(email)
}

const handleSubmit = async () => {
  if (!form.username || !form.email || !form.password || !form.confirmPassword) {
    error.value = '请填写所有必填字段'
    return
  }

  if (form.username.length < 3) {
    error.value = '用户名至少需要3个字符'
    return
  }

  if (!validateEmail(form.email)) {
    error.value = '请输入有效的邮箱地址'
    return
  }

  if (form.password.length < 6) {
    error.value = '密码至少需要6个字符'
    return
  }

  if (form.password !== form.confirmPassword) {
    error.value = '两次输入的密码不一致'
    return
  }

  loading.value = true
  error.value = ''

  const success = await authStore.handleRegister({
    username: form.username,
    email: form.email,
    password: form.password
  })
  
  if (success) {
    await authStore.handleLogin(form.username, form.password)
    router.push('/')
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
          <h1 class="auth-title">创建账号</h1>
          <p class="auth-subtitle">加入 Knowledge Vault，开始你的知识管理之旅</p>
        </div>
        
        <form @submit.prevent="handleSubmit" class="auth-form">
          <div v-if="error" class="alert alert-error">{{ error }}</div>
          
          <div class="form-group">
            <label class="form-label">用户名</label>
            <input
              v-model="form.username"
              type="text"
              class="form-input"
              placeholder="请输入用户名（至少3个字符）"
              autocomplete="username"
            />
          </div>
          
          <div class="form-group">
            <label class="form-label">邮箱</label>
            <input
              v-model="form.email"
              type="email"
              class="form-input"
              placeholder="请输入邮箱地址"
              autocomplete="email"
            />
          </div>
          
          <div class="form-group">
            <label class="form-label">密码</label>
            <input
              v-model="form.password"
              type="password"
              class="form-input"
              placeholder="请输入密码（至少6个字符）"
              autocomplete="new-password"
            />
          </div>
          
          <div class="form-group">
            <label class="form-label">确认密码</label>
            <input
              v-model="form.confirmPassword"
              type="password"
              class="form-input"
              placeholder="请再次输入密码"
              autocomplete="new-password"
              @keyup.enter="handleSubmit"
            />
          </div>
          
          <button
            type="submit"
            class="btn btn-primary w-full"
            :disabled="loading"
          >
            <span v-if="loading" class="spinner"></span>
            <span v-else>注册</span>
          </button>
        </form>
        
        <div class="auth-footer">
          <p>已有账号？</p>
          <router-link to="/login" class="auth-link">立即登录</router-link>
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
</style>
