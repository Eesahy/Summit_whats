<template>
  <div id="app-root">
    <RouterView />
    <div class="toast-wrap">
      <div v-for="t in toasts" :key="t.id" class="toast">
        <div class="toast-icon">✓</div>
        {{ t.msg }}
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, onUnmounted } from 'vue'
import { RouterView } from 'vue-router'
import { useToast } from '@/composables/useToast'
// ✅ Import from the correct file (conversations.js - plural)
import { useConversationsStore } from '@/stores/conversation'

const { toasts } = useToast()
const store = useConversationsStore()

// ─── Lifecycle ──────────────────────────────────────────────────────────────
// Start the background timeout checker when the app mounts
// This runs every 60 seconds to auto-release chats that have been inactive for 3 hours
onMounted(() => {
  store.startTimeoutWatcher()
  console.log('⏰ Chat timeout watcher started')
})

// Clean up when the app unmounts
onUnmounted(() => {
  store.stopTimeoutWatcher()
  console.log('⏰ Chat timeout watcher stopped')
})
</script>

<style scoped>
/* ─── Toast Notifications ────────────────────────────────────────────────── */
.toast-wrap {
  position: fixed;
  bottom: 24px;
  right: 24px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  z-index: 9999;
  max-width: 360px;
  width: 100%;
  pointer-events: none;
}

.toast {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 20px;
  background: #1e293b;
  color: #f1f5f9;
  border-radius: 12px;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.25);
  font-size: 14px;
  font-weight: 500;
  font-family: var(--font-body);
  animation: slideUp 0.35s ease forwards;
  pointer-events: auto;
  border-left: 4px solid #4CAF50;
}

.toast-icon {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: #4CAF50;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 700;
  flex-shrink: 0;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(20px) scale(0.96);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

/* ─── Toast Types ────────────────────────────────────────────────────────── */
.toast.error {
  border-left-color: #ef4444;
}
.toast.error .toast-icon {
  background: #ef4444;
}

.toast.warning {
  border-left-color: #f59e0b;
}
.toast.warning .toast-icon {
  background: #f59e0b;
}

.toast.success {
  border-left-color: #4CAF50;
}
.toast.success .toast-icon {
  background: #4CAF50;
}

.toast.info {
  border-left-color: #3b82f6;
}
.toast.info .toast-icon {
  background: #3b82f6;
}
</style>