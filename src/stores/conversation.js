// src/stores/conversations.js
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { mockConversations, TIMEOUT_DURATION_MS } from '@/data/mockData'
import { useAuthStore } from '@/stores/auth'
import { useToast } from '@/composables/useToast'

export const useConversationsStore = defineStore('conversations', () => {
  const conversations = ref(mockConversations.map(c => ({ ...c })))
  const activeDisputeFilter = ref('all')
  let timeoutChecker = null
  const releaseTimers = new Map() // 🆕 Track per-chat release timers

  // ─── Computed ───────────────────────────────────────────────────────────────

  const totalUnread = computed(() =>
    conversations.value.reduce((sum, c) => sum + (c.unread || 0), 0)
  )

  const disputeStats = computed(() => {
    const counts = { open: 0, investigation: 0, resolved: 0 }

    conversations.value.forEach(conv => {
      if (conv.dispute?.status) {
        counts[conv.dispute.status] += 1
      }
    })

    return counts
  })

  // ─── FEATURE 1: Agent's Personal Conversation List ──────────────────────────
  // Only chats assigned to this agent, AND with activity in the last 24 hours.
  const agentConversations = computed(() => {
    const auth = useAuthStore()
    const agent = auth.agent?.name || ''

    return conversations.value.filter(c => {
      const isAssignedToMe = c.assignedTo === agent || c.lockedBy === agent
      if (!isAssignedToMe) return false

      // Check if there's activity in the last 24 hours
      const lastActivity = c.lastCustomerReplyAt || c.lockedAt || 0
      const hoursAgo = (Date.now() - lastActivity) / (1000 * 60 * 60)
      return hoursAgo <= 24 // Remove from agent's list after 24 hours of inactivity
    })
  })

  // ─── FEATURE 2: Pool Messages (Visible to all agents) ───────────────────────
  //   - unassigned (in the shared pool)
  //   - locked by this agent
  //   - resolved (always visible for history)
  //   - admin sees everything
  const visibleConversations = computed(() => {
    const auth = useAuthStore()
    const agent = auth.agent?.name || ''

    // If no agent (admin), return everything
    if (!agent) return conversations.value

    return conversations.value.filter(c => {
      if (auth.agent?.role === 'admin') return true
      if (c.status === 'resolved') return true
      if (!c.lockedBy) return true // unassigned pool
      if (c.lockedBy === agent) return true // agent's own locked chat
      return false // locked by someone else — hidden
    })
  })

  // ─── FEATURE 3: Lock & Release (Assignment) ────────────────────────────────

  function lockConversation(conversationId, agentName) {
    const conv = conversations.value.find(c => c.id === conversationId)
    if (!conv) return false

    // Already locked by someone else — do not override
    if (conv.lockedBy && conv.lockedBy !== agentName) {
      const { showToast } = useToast()
      showToast(`This chat is already being handled by ${conv.lockedBy}`)
      return false
    }

    conv.lockedBy = agentName
    conv.lockedAt = Date.now()
    conv.assignedTo = agentName
    conv.status = 'open'

    // 🆕 Start the 3-hour auto-release timer for this chat
    startAutoReleaseTimer(conversationId)

    return true
  }

  // Alias for compatibility with existing code
  function lockChat(conversationId) {
    const auth = useAuthStore()
    return lockConversation(conversationId, auth.agent?.name || '')
  }

  // ─── FEATURE 4: Release (Return to Pool) ───────────────────────────────────

  function releaseConversation(conversationId) {
    const conv = conversations.value.find(c => c.id === conversationId)
    if (!conv) return

    conv.lockedBy = null
    conv.lockedAt = null
    // Keep assignedTo for history, or set to null if fully unassigned
    // conv.assignedTo = null

    // 🆕 Clear the auto-release timer for this chat
    clearAutoReleaseTimer(conversationId)
  }

  // Alias for compatibility with existing code
  function releaseChat(conversationId) {
    releaseConversation(conversationId)
  }

  // ─── FEATURE 5: Auto-Release Timer (3 hours) ───────────────────────────────

  function startAutoReleaseTimer(conversationId) {
    // Clear existing timer if any
    clearAutoReleaseTimer(conversationId)

    const conv = conversations.value.find(c => c.id === conversationId)
    if (!conv) return

    // Set new timer: release after 3 hours
    const timer = setTimeout(() => {
      const currentConv = conversations.value.find(c => c.id === conversationId)
      if (currentConv) {
        // Check if customer hasn't replied within 3 hours
        const lastReplyTime = currentConv.lastCustomerReplyAt || currentConv.lockedAt || 0
        const timeSinceLastReply = Date.now() - lastReplyTime

        if (timeSinceLastReply >= TIMEOUT_DURATION_MS) {
          // Auto-release back to pool
          const previousAgent = currentConv.lockedBy || currentConv.assignedTo

          // Add a system message to the trail
          currentConv.messages.push({
            sender: 'system',
            text: `⏰ Chat timed out after 3 hours of inactivity and returned to the shared pool. Previously handled by ${previousAgent || 'an agent'}.`,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            senderName: 'System'
          })

          releaseConversation(conversationId)
          currentConv.status = 'open'

          console.log(`⏰ Conversation ${conversationId} auto-released (no customer reply in 3 hours)`)
        }
      }
    }, TIMEOUT_DURATION_MS)

    releaseTimers.set(conversationId, timer)
  }

  function clearAutoReleaseTimer(conversationId) {
    const timer = releaseTimers.get(conversationId)
    if (timer) {
      clearTimeout(timer)
      releaseTimers.delete(conversationId)
    }
  }

  // ─── FEATURE 6: Reset Timer on Customer Reply ──────────────────────────────

  function updateCustomerReply(conversationId) {
    const conv = conversations.value.find(c => c.id === conversationId)
    if (!conv) return

    conv.lastCustomerReplyAt = Date.now()

    // Reset the auto-release timer if chat is locked
    if (conv.lockedBy) {
      startAutoReleaseTimer(conversationId)
    }
  }

  // Alias for compatibility with existing code
  function recordCustomerReply(conversationId) {
    updateCustomerReply(conversationId)
  }

  // ─── FEATURE 7: Timeout Checker (Global) ────────────────────────────────────

  function checkTimeouts() {
    const now = Date.now()
    conversations.value.forEach(conv => {
      if (conv.status === 'resolved') return
      if (!conv.lastCustomerReplyAt) return

      const elapsed = now - conv.lastCustomerReplyAt
      if (elapsed >= TIMEOUT_DURATION_MS && conv.lockedBy) {
        // Auto-release via the global checker
        const previousAgent = conv.lockedBy || conv.assignedTo

        conv.messages.push({
          sender: 'system',
          text: `⏰ Chat timed out after 3 hours of inactivity and returned to the shared pool. Previously handled by ${previousAgent || 'an agent'}.`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          senderName: 'System'
        })

        releaseConversation(conv.id)
        conv.status = 'open'
      }
    })
  }

  function returnToPool(conversationId) {
    const conv = conversations.value.find(c => c.id === conversationId)
    if (!conv) return

    const previousAgent = conv.lockedBy || conv.assignedTo

    if (previousAgent) {
      conv.messages.push({
        sender: 'system',
        text: `⏰ Chat timed out after 3 hours of inactivity and returned to the shared pool. Previously handled by ${previousAgent}.`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        senderName: 'System'
      })
    }

    releaseConversation(conversationId)
    conv.status = 'open'
  }

  // ─── Existing Helpers ────────────────────────────────────────────────────────

  function getMessages(convId) {
    const conv = conversations.value.find(c => c.id === convId)
    return conv ? conv.messages : []
  }

  function addMessage(convId, text, dir = 'outgoing') {
    const conv = conversations.value.find(c => c.id === convId)
    if (!conv) return

    const auth = useAuthStore()
    const senderName = dir === 'outgoing' ? auth.agent?.name || 'You' : conv.customer

    conv.messages.push({
      sender: dir === 'outgoing' ? 'agent' : 'customer',
      text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      senderName: senderName
    })

    conv.lastMessage = text

    // 🔥 Reset the timer on ANY reply
    if (dir === 'incoming' || dir === 'outgoing') {
      updateCustomerReply(convId)
    }
  }

  function markRead(convId) {
    const conv = conversations.value.find(c => c.id === convId)
    if (conv) conv.unread = 0
  }

  function closeConversation(convId) {
    const conv = conversations.value.find(c => c.id === convId)
    if (!conv) return
    conv.status = 'resolved'
    conv.lockedBy = null
    conv.lockedAt = null
    clearAutoReleaseTimer(convId)
  }

  function setActiveDisputeFilter(filter) {
    activeDisputeFilter.value = filter
  }

  // ─── Start/Stop Timeout Watcher ─────────────────────────────────────────────

  function startTimeoutWatcher() {
    checkTimeouts() // run once immediately on mount
    timeoutChecker = setInterval(checkTimeouts, 60 * 1000) // check every minute
  }

  function stopTimeoutWatcher() {
    if (timeoutChecker) {
      clearInterval(timeoutChecker)
      timeoutChecker = null
    }
    // Clear all individual timers
    releaseTimers.forEach((timer, id) => {
      clearTimeout(timer)
    })
    releaseTimers.clear()
  }

  // ─── Exports ─────────────────────────────────────────────────────────────────

  return {
    // State
    conversations,
    activeDisputeFilter,

    // Computed
    visibleConversations,
    agentConversations, // 🆕 New!
    totalUnread,
    disputeStats,

    // Functions (with both old and new names for compatibility)
    lockConversation,
    lockChat,
    releaseConversation,
    releaseChat,
    returnToPool,
    updateCustomerReply,
    recordCustomerReply,
    getMessages,
    addMessage,
    markRead,
    closeConversation,
    setActiveDisputeFilter,
    startTimeoutWatcher,
    stopTimeoutWatcher,
  }
})