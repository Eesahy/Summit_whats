 
<template>
  <header class="topbar">
    <div class="topbar-title">
      <template v-if="route.name === 'Inbox'">
        Customer <span class="gold">Conversations</span>
      </template>
      <template v-else-if="route.name === 'Messages'">
        Message <span class="gold">History</span>
      </template>
      <template v-else>{{ route.name }}</template>
    </div>
 
    <div class="topbar-actions">
      <button class="btn-icon" title="Notifications" style="position:relative">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
          <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
        </svg>
        <span class="notif-dot"></span>
      </button>
 
      <div class="topbar-divider"></div>
 
      <div class="agent-pill">
        <div class="sb-avatar av0" style="width:28px;height:28px;font-size:10px">
          {{ agent.initials }}
        </div>
        <span>{{ agent.name.split(' ')[0] }} {{ agent.name.split(' ')[1][0] }}.</span>
      </div>
    </div>
  </header>
</template>
 
<script setup>
import { useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { storeToRefs } from 'pinia'
 
const route         = useRoute()
const { agent }     = storeToRefs(useAuthStore())
</script>
 
<style scoped>
.topbar {
  height: 64px; min-height: 64px; background: var(--white);
  border-bottom: 1px solid var(--border); display: flex; align-items: center;
  padding: 0 28px; gap: 16px; box-shadow: var(--shadow-sm);
}
.topbar-title { font-size: 18px; font-weight: 800; color: var(--text-1); letter-spacing: -.4px; flex: 1; }
.topbar-title .gold { color: var(--gold-dark); }
.topbar-actions { display: flex; align-items: center; gap: 8px; }
.notif-dot {
  position: absolute; top: 6px; right: 6px; width: 7px; height: 7px;
  background: var(--brand); border-radius: 50%; border: 1.5px solid #fff;
}
.topbar-divider { width: 1px; height: 24px; background: var(--border); margin: 0 4px; }
.agent-pill {
  display: flex; align-items: center; gap: 8px; padding: 4px 10px;
  border-radius: var(--radius-sm); background: var(--gold-light);
  border: 1px solid var(--gold-mid); cursor: pointer;
  transition: background var(--transition);
}
.agent-pill:hover { background: var(--gold-mid); }
.agent-pill span { font-size: 12.5px; font-weight: 700; color: var(--gold-dark); }
</style>