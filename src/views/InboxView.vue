<template>
  <div class="inbox-root">
    <!-- Stats Bar -->
    <div class="stats-bar">
      <div class="stat-pill">
        <div class="stat-icon red">
          <svg width="14" height="14" viewBox="0 0 20 20" fill="#AF1F23"><path d="M2 5a2 2 0 012-2h12a2 2 0 012 2v10a2 2 0 01-2 2H4a2 2 0 01-2-2V5zm3.293 1.293a1 1 0 011.414 0L10 9.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"/></svg>
        </div>
        <div><div class="stat-num">{{ openCount }}</div><div class="stat-label">Open</div></div>
      </div>
      <div class="stat-pill">
        <div class="stat-icon gold">
          <svg width="14" height="14" viewBox="0 0 20 20" fill="#A8935A"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clip-rule="evenodd"/></svg>
        </div>
        <div><div class="stat-num">{{ pendingCount }}</div><div class="stat-label">Pending</div></div>
      </div>
      <div class="stat-pill">
        <div class="stat-icon green">
          <svg width="14" height="14" viewBox="0 0 20 20" fill="#16A34A"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/></svg>
        </div>
        <div><div class="stat-num">{{ resolvedCount }}</div><div class="stat-label">Resolved</div></div>
      </div>
      <div class="stat-pill">
        <div class="stat-icon gray">
          <svg width="14" height="14" viewBox="0 0 20 20" fill="#9A8878"><path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z"/></svg>
        </div>
        <div><div class="stat-num">{{ totalUnread }}</div><div class="stat-label">Unread</div></div>
      </div>
    </div>

    <!-- Split Pane -->
    <div class="split-pane">
      <ConversationList :selected="selectedConv" @select="openConv" />
      <ChatWindow :conv="selectedConv" @assign="handleAssign" @close="handleClose" />
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useConversationsStore } from '@/stores/conversation'
import { useToast } from '@/composables/useToast'
import { storeToRefs } from 'pinia'
import ConversationList from '@/components/ConversationList.vue'
import ChatWindow from '@/components/ChatWindow.vue'

const store = useConversationsStore()
const { conversations, totalUnread } = storeToRefs(store)
const { showToast } = useToast()

const selectedConv = ref(null)

const openCount     = computed(() => conversations.value.filter(c => c.status === 'open').length)
const pendingCount  = computed(() => conversations.value.filter(c => c.status === 'pending').length)
const resolvedCount = computed(() => conversations.value.filter(c => c.status === 'resolved').length)

function openConv(conv) {
  selectedConv.value = conv
  store.markRead(conv.id)
}

function handleAssign() {
  showToast('Conversation assigned to you!')
}

function handleClose() {
  if (selectedConv.value) {
    store.closeConversation(selectedConv.value.id)
    showToast('Conversation marked as resolved.')
    selectedConv.value = null
  }
}
</script>

<style scoped>
.inbox-root  { display: flex; flex-direction: column; width: 100%; height: 100%; overflow: hidden; }
.stats-bar   { display: flex; gap: 1px; background: var(--border); border-bottom: 1px solid var(--border); flex-shrink: 0; }
.split-pane  { display: flex; flex: 1; overflow: hidden; }
.stat-pill   { flex: 1; padding: 10px 16px; background: var(--white); display: flex; align-items: center; gap: 10px; }
.stat-icon   { width: 32px; height: 32px; border-radius: 8px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.stat-icon.red   { background: var(--brand-light); }
.stat-icon.gold  { background: var(--gold-light); }
.stat-icon.green { background: #E7F8EE; }
.stat-icon.gray  { background: #F0EFED; }
.stat-num   { font-size: 18px; font-weight: 800; color: var(--text-1); letter-spacing: -.5px; }
.stat-label { font-size: 11px; color: var(--text-3); font-family: var(--font-body); }
</style>

