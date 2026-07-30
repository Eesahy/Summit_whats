import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/LoginView.vue'),
    meta: { requiresGuest: true }
  },
  {
    path: '/',
    component: () => import('@/components/AppShell.vue'),
    meta: { requiresAuth: true },
    children: [
      { path: '',        redirect: '/inbox' },
      { path: 'inbox',    name: 'Inbox',    component: () => import('@/views/InboxView.vue') },
      { path: 'messages', name: 'Messages', component: () => import('@/views/MessagesView.vue') },
      { path: 'disputes', name: 'Disputes', component: () => import('@/views/DisputesView.vue') },
      { path: 'team',     name: 'Team',     component: () => import('@/views/TeamView.vue') },
      { path: 'settings', name: 'Settings', component: () => import('@/views/SettingsView.vue') },
    ]
  },
  { path: '/:pathMatch(.*)*', redirect: '/' }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to) => {
  const auth = useAuthStore()
  if (to.meta.requiresAuth  && !auth.isLoggedIn) return '/login'
  if (to.meta.requiresGuest &&  auth.isLoggedIn) return '/'
})

export default router