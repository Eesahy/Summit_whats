<template>
  <aside class="sidebar">
 
    <!-- ── Logo ── -->
    <div class="sb-logo">
      <!-- SUMMIT BANK SVG Logo (gold wordmark on dark) -->
      <img width="130" height="33" viewBox="0 0 190 48" fill="none" src="https://res.cloudinary.com/summitbank/image/upload/v1784535398/SBL_White_Logo_2_sbdp0g.svg">
       
    </div>
 
    <!-- ── Navigation ── -->
    <nav class="sb-nav">
      <div class="sb-section-label">Conversations</div>

      <RouterLink to="/messages" class="sb-item" active-class="active">
        <svg class="sb-item-icon" viewBox="0 0 20 20" fill="currentColor">
          <path fill-rule="evenodd" d="M3 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 5a1 1 0 011-1h6a1 1 0 110 2H4a1 1 0 01-1-1z" clip-rule="evenodd"/>
        </svg>
        All Messages
      </RouterLink>
 
      <RouterLink to="/inbox" class="sb-item" active-class="active">
        <svg class="sb-item-icon" viewBox="0 0 20 20" fill="currentColor">
          <path d="M2 5a2 2 0 012-2h12a2 2 0 012 2v10a2 2 0 01-2 2H4a2 2 0 01-2-2V5zm3.293 1.293a1 1 0 011.414 0L10 9.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"/>
        </svg>
        Inbox
        <span v-if="totalUnread > 0" class="sb-badge">{{ totalUnread }}</span>
      </RouterLink>
 
      <RouterLink v-if="isAdmin || isAgent" to="/disputes" class="sb-item" active-class="active">
        <svg class="sb-item-icon" viewBox="0 0 20 20" fill="currentColor">
          <path d="M10 2a1 1 0 011 1v1.1A5.01 5.01 0 0114.9 8h1.1a1 1 0 110 2h-1.1A5.01 5.01 0 0111 13.9V15a1 1 0 11-2 0v-1.1A5.01 5.01 0 015.1 10H4a1 1 0 110-2h1.1A5.01 5.01 0 019 3.1V2a1 1 0 011-1zm0 4a3 3 0 100 6 3 3 0 000-6z" />
        </svg>
        Disputes ⚖️
      </RouterLink>

 
      <div class="sb-section-label">Management</div>
 
      <RouterLink to="/team" class="sb-item" active-class="active">
        <svg class="sb-item-icon" viewBox="0 0 20 20" fill="currentColor">
          <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z"/>
        </svg>
        Team
      </RouterLink>
 
      <RouterLink to="/settings" class="sb-item" active-class="active">
        <svg class="sb-item-icon" viewBox="0 0 20 20" fill="currentColor">
          <path fill-rule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clip-rule="evenodd"/>
        </svg>
        Settings
      </RouterLink>
    </nav>
 
    <!-- ── Agent Footer ── -->
    <div class="sb-footer">
      <div class="sb-agent">
        <div class="sb-avatar av0">
          {{ agent.initials }}
          <div class="dot"></div>
        </div>
        <div class="sb-agent-info">
          <div class="sb-agent-name">{{ agent.name }}</div>
          <div class="sb-agent-role">{{ agent.role }}</div>
        </div>
        <!-- Always-visible logout button -->
        <button class="sb-logout-btn" @click="handleLogout" title="Logout" aria-label="Logout">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>
          </svg>
        </button>
      </div>
    </div>
 
  </aside>
</template>
 
<script setup>
import { useAuthStore } from '@/stores/auth'
import { useConversationsStore } from '@/stores/conversation'
import { useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { computed } from 'vue'

const router = useRouter()
const auth = useAuthStore()
const { agent } = storeToRefs(useAuthStore())
const store = useConversationsStore()
const { totalUnread, activeDisputeFilter, disputeStats } = storeToRefs(store)

const isAdmin = computed(() => auth.agent.role === 'admin')
const isAgent = computed(() => auth.agent.role === 'agent')

function handleLogout() {
  auth.logout()
  router.push('/login')
}

function selectDisputeFilter(filter) {
  store.setActiveDisputeFilter(filter)
}
</script>

<style scoped>
.sidebar {
  width: var(--sidebar-w); min-width: var(--sidebar-w);
  background: linear-gradient(135deg, #AF1F23 0%, #C6B07D 100%); display: flex; flex-direction: column;
  height: 100vh; position: relative; z-index: 10;
  box-shadow: 2px 0 20px rgba(0,0,0,.25);
}
.sidebar::after {
  content: ''; position: absolute; top: 0; right: 0; width: 1px; height: 100%;
  background: linear-gradient(to bottom, transparent, rgba(198,176,125,.2) 30%, rgba(198,176,125,.2) 70%, transparent);
}
.sb-logo {
  display: flex; align-items: center; padding: 22px 20px 20px;
  border-bottom: 1px solid rgba(198,176,125,.1);
  background: linear-gradient(to bottom, rgba(245, 239, 225, 0.05), transparent);
}
.sb-nav { flex: 1; padding: 18px 12px; display: flex; flex-direction: column; gap: 2px; }
.sb-section-label {
  font-size: 9.5px; font-weight: 700; letter-spacing: 1.8px; text-transform: uppercase;
  padding: 10px 12px 5px; margin-top: 6px;
  background: linear-gradient(90deg, var(--white), var(--gold-mid));
  -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
}
.sb-dispute-section {
  margin: 8px 6px 10px; padding: 10px; border-radius: 14px;
  background: rgba(255, 255, 255, 0.11);
  border: 1px solid rgba(255, 255, 255, 0.16);
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.08);
}
.sb-dispute-header {
  display: flex; align-items: center; gap: 8px; margin-bottom: 8px;
  color: #fff; font-size: 12px; font-weight: 700; letter-spacing: 0.02em;
}
.sb-dispute-icon { font-size: 14px; }
.sb-dispute-pills {
  display: flex; flex-direction: column; gap: 6px;
}
.sb-dispute-pill {
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
  width: 100%; border: none; border-radius: 999px; padding: 7px 10px;
  background: rgba(255,255,255,0.12); color: #fff; font-size: 11px; font-weight: 600;
  cursor: pointer; transition: all var(--transition);
}
.sb-dispute-pill:hover, .sb-dispute-pill.active {
  background: rgba(255,255,255,0.24);
  transform: translateY(-1px);
}
.sb-dispute-badge {
  display: inline-flex; align-items: center; justify-content: center; min-width: 32px;
  padding: 2px 6px; border-radius: 999px; font-size: 10px; font-weight: 700;
}
.open-badge { background: rgba(225, 87, 87, 0.18); color: #ffe8e8; }
.amber-badge { background: rgba(255, 179, 71, 0.18); color: #fff3de; }
.green-badge { background: rgba(61, 162, 88, 0.18); color: #e5f9e9; }
.sb-item {
  display: flex; align-items: center; gap: 10px; padding: 10px 12px;
  border-radius: var(--radius-sm); color: var(--white); font-size: 13.5px;
  font-weight: 500; cursor: pointer; transition: all var(--transition);
  text-decoration: none; border: 1px solid transparent;
}
.sb-item:hover { background: var(--sidebar-hover); color: #ffffff; }
.sb-item.active {
  background: linear-gradient(135deg, rgba(241, 248, 255, 0.25), rgba(255, 255, 251, 0.12));
  color: #ffffff; border-color: rgba(241, 236, 236, 0.881);
}
.sb-item-icon { width: 17px; flex-shrink: 0; }
.sb-badge {
  margin-left: auto; background: var(--brand); color: #fff; border-radius: 99px;
  min-width: 20px; height: 20px; display: flex; align-items: center;
  justify-content: center; font-size: 10.5px; font-weight: 700; padding: 0 5px;
  box-shadow: 0 2px 8px rgba(175,31,35,.5);
}
.sb-footer {
  padding: 16px 12px 20px;
  border-top: 1px solid rgba(198,176,125,.1);
  background: linear-gradient(to top, rgba(198,176,125,.05), transparent);
}
.sb-agent {
  display: flex; align-items: center; gap: 10px; padding: 10px;
  border-radius: var(--radius); transition: background var(--transition);
  position: relative;
}
.sb-agent:hover { background: var(--sidebar-hover); }
.sb-agent-info { flex: 1; min-width: 0; }
.sb-agent-name { font-size: 13px; font-weight: 600; color: #ffffff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sb-agent-role { font-size: 11px; color: var(--gold-mid); }

/* Always-visible logout button in the footer */
.sb-logout-btn {
  flex-shrink: 0;
  width: 30px; height: 30px;
  display: flex; align-items: center; justify-content: center;
  border-radius: 8px;
  border: 1.5px solid rgba(255,255,255,0.25);
  background: rgba(255,255,255,0.08);
  color: #ffffff;
  cursor: pointer;
  transition: all var(--transition);
}
.sb-logout-btn:hover {
  background: rgba(175, 31, 35, 0.85);
  border-color: rgba(175, 31, 35, 0.9);
  color: #ffffff;
}
</style>