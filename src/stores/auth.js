// src/stores/auth.js
import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useAuthStore = defineStore('auth', () => {
  const isLoggedIn = ref(false)
  const agent = ref({
    name:        'Isah Yusuf',
    role:        'admin',   // 'agent' | 'admin'
    initials:    'IY',
    avatarClass: 'av0'
  })

  function login(email, password) {
    if (email && password) {
      isLoggedIn.value = true
      // Set role based on email for demo purposes
      agent.value.role = email.includes('admin') ? 'admin' : 'agent'
      return true
    }
    return false
  }

  function logout() {
    isLoggedIn.value = false
  }

  return { isLoggedIn, agent, login, logout }
})