import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import Home from '../pages/Home.vue'
import Login from '../pages/Login.vue'
import Register from '../pages/Register.vue'
import MyNotes from '../pages/MyNotes.vue'
import NoteDetail from '../pages/NoteDetail.vue'
import NoteEdit from '../pages/NoteEdit.vue'
import PublicSquare from '../pages/PublicSquare.vue'
import Profile from '../pages/Profile.vue'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: Home,
    meta: { title: '首页 - Knowledge Vault' }
  },
  {
    path: '/login',
    name: 'Login',
    component: Login,
    meta: { title: '登录 - Knowledge Vault', guest: true }
  },
  {
    path: '/register',
    name: 'Register',
    component: Register,
    meta: { title: '注册 - Knowledge Vault', guest: true }
  },
  {
    path: '/my-notes',
    name: 'MyNotes',
    component: MyNotes,
    meta: { title: '我的笔记 - Knowledge Vault', requiresAuth: true }
  },
  {
    path: '/notes/:id',
    name: 'NoteDetail',
    component: NoteDetail,
    meta: { title: '笔记详情 - Knowledge Vault' }
  },
  {
    path: '/notes/new',
    name: 'NoteCreate',
    component: NoteEdit,
    meta: { title: '新建笔记 - Knowledge Vault', requiresAuth: true }
  },
  {
    path: '/notes/:id/edit',
    name: 'NoteEdit',
    component: NoteEdit,
    meta: { title: '编辑笔记 - Knowledge Vault', requiresAuth: true }
  },
  {
    path: '/public-square',
    name: 'PublicSquare',
    component: PublicSquare,
    meta: { title: '公开广场 - Knowledge Vault' }
  },
  {
    path: '/profile',
    name: 'Profile',
    component: Profile,
    meta: { title: '个人中心 - Knowledge Vault', requiresAuth: true }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  document.title = to.meta.title || 'Knowledge Vault'
  
  const authStore = useAuthStore()
  
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    next({ name: 'Login', query: { redirect: to.fullPath } })
  } else if (to.meta.guest && authStore.isAuthenticated) {
    next({ name: 'Home' })
  } else {
    next()
  }
})

export default router
