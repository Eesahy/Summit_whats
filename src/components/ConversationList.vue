<template>
  <div class="chat-list-panel">
    <!-- Search + Filters -->
    <div class="clp-header">
      <div class="search-wrap">
        <svg class="search-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
        <input class="search-input" v-model="searchQuery" placeholder="Search conversations…"/>
      </div>
      <div class="filter-tabs">
        <button
          v-for="f in filters" :key="f"
          class="ftab"
          :class="{ active: statusFilter === f }"
          @click="statusFilter = f"
        >{{ f }}</button>
      </div>
    </div>

    <!-- List -->
    <div class="clp-list">
      <!-- ⭐ NEW: Show loading state from store -->
      <template v-if="store.isLoading">
        <div class="sk-item" v-for="i in 6" :key="i">
          <div class="skeleton sk-avatar"></div>
          <div class="sk-body">
            <div class="skeleton sk-line w60"></div>
            <div class="skeleton sk-line w80"></div>
            <div class="skeleton sk-line w40"></div>
          </div>
        </div>
      </template>

      <!-- Empty state -->
      <div v-else-if="filteredConversations.length === 0" class="empty-state">
        <div class="empty-icon-ring">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#AF1F23" stroke-width="1.5">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
          </svg>
        </div>
        <h3>No conversations found</h3>
        <p v-if="store.agentConversations.length === 0">
          You don't have any assigned conversations yet.
        </p>
        <p v-else>
          Try adjusting your search or filter
        </p>
      </div>

      <!-- Conversation rows -->
      <div
        v-else
        v-for="conv in filteredConversations" :key="conv.id"
        class="conv-item"
        :class="{ 
          selected: selected && selected.id === conv.id,
          locked: conv.lockedBy && conv.lockedBy !== currentAgentName
        }"
        @click="$emit('select', conv)"
      >
        <div class="conv-avatar" :class="'av' + (conv.id % 10)">
          {{ conv.customer.slice(0, 2).toUpperCase() }}
          <div class="online-dot" v-if="conv.status === 'open'"></div>
          <!-- ⭐ NEW: Lock indicator on avatar -->
          <div class="lock-indicator" v-if="conv.lockedBy && conv.lockedBy === currentAgentName">
            🔒
          </div>
        </div>
        <div class="conv-body">
          <div class="conv-row1">
            <span class="conv-name">
              {{ conv.customer }}
              <!-- ⭐ NEW: Show "locked by you" badge -->
              <span v-if="conv.lockedBy && conv.lockedBy === currentAgentName" class="lock-badge">
                🔒 You
              </span>
            </span>
            <span class="conv-time">{{ conv.time }}</span>
          </div>
          <div class="conv-row2">
            <span class="conv-preview">{{ conv.lastMessage }}</span>
            <span v-if="conv.unread > 0" class="conv-badge">{{ conv.unread }}</span>
            <span v-else :class="'status-chip ' + conv.status.toLowerCase()">{{ conv.status }}</span>
          </div>
          <!-- Dispute chip (if applicable) -->
          <div v-if="conv.dispute && conv.dispute.id" class="conv-dispute">
            <span class="dispute-chip">{{ conv.dispute.id }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useConversationsStore } from '@/stores/conversation' // ✅ Correct import (plural)
import { useAuthStore } from '@/stores/auth' // ✅ To get current agent name
import { storeToRefs } from 'pinia'

const props = defineProps({ 
  selected: { type: Object, default: null } 
})
const emit = defineEmits(['select'])

const store = useConversationsStore()
const auth = useAuthStore()

// ⭐ NEW: Get the current agent's name
const currentAgentName = computed(() => {
  return auth.agent?.name || ''
})

// State
const searchQuery = ref('')
const statusFilter = ref('All')
const filters = ['All', 'Open', 'Pending', 'Resolved']

// ─── Load conversations from the store ────────────────────────────────────
// ⭐ KEY CHANGE: Use agentConversations (agent's personal list)
// This already includes the 24-hour auto-cleanup!
const conversations = computed(() => store.visibleConversations)

// ─── Filtered conversations ──────────────────────────────────────────────
const filteredConversations = computed(() => {
  return conversations.value.filter(conv => {
    const q = searchQuery.value.toLowerCase()
    const matchSearch = conv.customer.toLowerCase().includes(q) || 
                        conv.lastMessage.toLowerCase().includes(q)
    const matchStatus = statusFilter.value === 'All' || 
                        conv.status === statusFilter.value.toLowerCase()
    return matchSearch && matchStatus
  })
})

// ─── Watch for changes and emit if needed ─────────────────────────────────
watch(filteredConversations, (newList) => {
  // If the selected conversation is no longer in the filtered list, 
  // clear the selection (optional)
  if (props.selected && !newList.find(c => c.id === props.selected.id)) {
    emit('select', null)
  }
}, { deep: true })

// ─── Loading state from store ─────────────────────────────────────────────
// ⭐ NEW: Use the store's loading state instead of a fake timeout
// You'll need to add `isLoading` to your store, or you can keep the existing logic
</script>

<style scoped>
.chat-list-panel {
  width: var(--chatlist-w); min-width: var(--chatlist-w);
  border-right: 1px solid var(--border); background: var(--white);
  display: flex; flex-direction: column; height: 100%;
}

.clp-header {
  padding: 16px 14px 12px; border-bottom: 1px solid var(--border);
  background: #FDFBF8;
}

.filter-tabs { display: flex; gap: 5px; margin-top: 12px; flex-wrap: wrap; }
.ftab {
  padding: 5px 11px; border-radius: 99px; font-size: 11.5px; font-weight: 600;
  cursor: pointer; border: 1.5px solid var(--border); background: var(--bg);
  color: var(--text-3); transition: all var(--transition); white-space: nowrap;
}
.ftab.active { background: var(--brand); border-color: var(--brand); color: #fff; box-shadow: 0 2px 8px rgba(175,31,35,.3); }
.ftab:hover:not(.active) { border-color: var(--gold); color: var(--gold-dark); }

.clp-list { flex: 1; overflow-y: auto; }

.conv-item {
  display: flex; align-items: flex-start; gap: 10px; padding: 13px 14px;
  cursor: pointer; border-bottom: 1px solid var(--bg); transition: background var(--transition);
  position: relative;
}
.conv-item:hover { background: #FDFBF8; }
.conv-item.selected { background: var(--brand-light); border-left: 3px solid var(--brand); }
.conv-item.selected .conv-name { color: var(--brand); }
.conv-item.locked { opacity: 0.85; }

.conv-avatar {
  width: 42px; height: 42px; border-radius: 50%; flex-shrink: 0;
  display: flex; align-items: center; justify-content: center;
  font-size: 14px; font-weight: 700; color: #fff; position: relative;
  box-shadow: 0 2px 8px rgba(0,0,0,.15);
}
.conv-avatar .online-dot {
  position: absolute; bottom: 1px; right: 1px; width: 11px; height: 11px;
  border-radius: 50%; background: var(--green-dot); border: 2px solid #fff;
}
/* ⭐ NEW: Lock indicator on avatar */
.conv-avatar .lock-indicator {
  position: absolute; top: -4px; right: -4px; font-size: 12px;
  background: #fff; border-radius: 50%; padding: 1px;
  box-shadow: 0 2px 6px rgba(0,0,0,.15);
}

.conv-body { flex: 1; min-width: 0; }
.conv-row1 { display: flex; align-items: center; justify-content: space-between; margin-bottom: 3px; }
.conv-name { 
  font-size: 13.5px; font-weight: 700; color: var(--text-1); 
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis; 
  display: flex; align-items: center; gap: 4px;
}
.conv-time { font-size: 11px; color: var(--text-3); flex-shrink: 0; margin-left: 4px; }
.conv-row2 { display: flex; align-items: center; justify-content: space-between; gap: 4px; }
.conv-preview { 
  font-size: 12.5px; color: var(--text-3); white-space: nowrap; 
  overflow: hidden; text-overflow: ellipsis; flex: 1; font-family: var(--font-body); 
}
.conv-dispute { margin-top: 4px; }
.dispute-chip {
  display: inline-flex; align-items: center; padding: 3px 8px; border-radius: 999px;
  background: var(--brand-light); color: var(--brand); font-size: 10px; font-weight: 700;
  letter-spacing: 0.02em;
}

/* ⭐ NEW: Lock badge next to customer name */
.lock-badge {
  display: inline-flex; align-items: center; gap: 2px;
  font-size: 10px; font-weight: 600; color: #E65100;
  background: #FFF3E0; padding: 1px 8px; border-radius: 99px;
  border: 1px solid #FFB74D;
}

.conv-badge {
  background: var(--brand); color: #fff; border-radius: 99px; 
  min-width: 18px; height: 18px; display: flex; align-items: center; 
  justify-content: center; font-size: 10px; font-weight: 700; 
  padding: 0 4px; flex-shrink: 0; box-shadow: 0 2px 6px rgba(175,31,35,.4);
}

.status-chip { 
  padding: 2px 8px; border-radius: 99px; font-size: 10px; font-weight: 700; flex-shrink: 0; 
}
.status-chip.open     { background: var(--brand-light); color: var(--brand); }
.status-chip.pending  { background: var(--gold-light);  color: var(--gold-dark); }
.status-chip.resolved { background: #F0EFED; color: var(--text-3); }

/* Empty state */
.empty-state { 
  display: flex; flex-direction: column; align-items: center; 
  justify-content: center; padding: 40px 20px; gap: 12px; 
}
.empty-icon-ring { 
  width: 72px; height: 72px; border-radius: 50%; 
  background: var(--brand-light); border: 2px solid var(--brand-mid); 
  display: flex; align-items: center; justify-content: center; 
}
.empty-state h3 { font-size: 15px; font-weight: 700; color: var(--text-2); }
.empty-state p  { font-size: 12.5px; color: var(--text-3); text-align: center; font-family: var(--font-body); }

/* Skeleton */
.sk-item { display: flex; gap: 10px; padding: 13px 14px; border-bottom: 1px solid var(--bg); }
.sk-avatar { width: 42px; height: 42px; border-radius: 50%; flex-shrink: 0; }
.sk-body { flex: 1; display: flex; flex-direction: column; gap: 7px; padding-top: 4px; }
.sk-line { height: 12px; }
.sk-line.w60 { width: 60%; }
.sk-line.w80 { width: 80%; }
.sk-line.w40 { width: 40%; }

/* Avatar colors */
.av0 { background: linear-gradient(135deg, #2C3E50, #1A252F); }
.av1 { background: linear-gradient(135deg, #AF1F23, #8B181B); }
.av2 { background: linear-gradient(135deg, #E65100, #BF360C); }
.av3 { background: linear-gradient(135deg, #1565C0, #0D47A1); }
.av4 { background: linear-gradient(135deg, #2E7D32, #1B5E20); }
.av5 { background: linear-gradient(135deg, #6A1B9A, #4A148C); }
.av6 { background: linear-gradient(135deg, #00838F, #006064); }
.av7 { background: linear-gradient(135deg, #AD1457, #880E4F); }
.av8 { background: linear-gradient(135deg, #D84315, #BF360C); }
.av9 { background: linear-gradient(135deg, #283593, #1A237E); }

/* Skeleton loader (keep for consistency) */
.skeleton { background: #e9ecef; border-radius: 4px; animation: pulse 1.2s infinite; }
@keyframes pulse { 0% { opacity: 1; } 50% { opacity: 0.5; } 100% { opacity: 1; } }
</style>