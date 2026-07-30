<template>
  <div class="chat-area" v-if="conv">
    <!-- Header -->
    <div class="chat-header">
      <div class="chat-header-avatar" :class="'av' + (conv.id % 10)">
        {{ conv.customer.slice(0, 2).toUpperCase() }}
        <div class="dot"></div>
      </div>
      <div class="chat-header-info">
        <div class="chat-header-name">
          {{ conv.customer }}
          <div class="wa-pill">
            <svg width="10" height="10" viewBox="0 0 24 24" fill="#16A34A">
              <path d="M12 2C6.48 2 2 6.48 2 12C2 13.85 2.51 15.58 3.39 17.06L2 22L7.09 20.63C8.53 21.47 10.21 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2Z"/>
            </svg>
            WhatsApp
          </div>
          <!-- Lock badge: shows which agent owns this chat -->
          <div class="lock-badge" v-if="conv.lockedBy">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 15a3 3 0 100-6 3 3 0 000 6z"/>
              <path fill-rule="evenodd" d="M1.341 19.341A12.03 12.03 0 0112 6.58c2.897 0 5.677.984 7.945 2.755a12.03 12.03 0 01-8.684 8.684A12.03 12.03 0 011.341 19.341zM9.586 8a2.586 2.586 0 115.172 0A2.586 2.586 0 019.586 8z" clip-rule="evenodd"/>
            </svg>
            {{ conv.lockedBy.split(' ')[0] }}
          </div>
        </div>
        <div class="chat-header-status">Online · {{ conv.phone }}</div>
      </div>
      <div class="chat-header-actions">
        <!-- ⭐ ASSIGN TO ME - Locks the chat for this agent -->
        <button class="btn-assign" @click="handleAssign" v-if="!conv.lockedBy || conv.lockedBy !== currentAgentName">
          ✦ Assign to Me
        </button>
        <!-- ⭐ RELEASE BUTTON - Returns chat to pool -->
        <button class="btn-release" @click="handleRelease" :disabled="isReleasing" title="Return to shared pool">
          {{ isReleasing ? '⏳ Releasing...' : '↩ Release' }}
        </button>
        <button class="btn-close-conv" @click="$emit('close')">✕ Close</button>
        <button class="btn-icon" title="More options">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
            <circle cx="12" cy="5" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="12" cy="19" r="1.5"/>
          </svg>
        </button>
      </div>
    </div>

    <!-- Timeout warning banner -->
    <div class="timeout-banner" v-if="isNearTimeout">
      ⏰ This chat has been inactive for nearly 3 hours and will return to the pool soon.
    </div>

    <!-- Messages -->
    <div class="messages-area" ref="msgAreaRef">
      <template v-for="(msg, i) in messages">
        <div v-if="msg.type === 'divider'" class="msg-day-divider" :key="`divider-${i}`">
          <span>{{ msg.label }}</span>
        </div>

        <!-- System message (Timeout trail notice) -->
        <div v-else-if="msg.type === 'system'" class="system-message" :key="`system-${i}`">
          {{ msg.text }}
        </div>

        <!-- Customer message (incoming) -->
        <div v-else-if="msg.sender === 'customer'" class="msg-row incoming" :key="`customer-${i}`">
          <div class="msg-avatar-sm" :class="'av' + (conv.id % 10)">
            {{ conv.customer.slice(0,2).toUpperCase() }}
          </div>
          <div>
            <div class="bubble incoming-bubble">{{ msg.text }}</div>
            <div class="bubble-meta">
              <span class="bubble-agent">{{ msg.senderName || conv.customer }}</span>
              <span>{{ msg.time }}</span>
            </div>
          </div>
        </div>

        <!-- Agent message (outgoing) -->
        <div v-else-if="msg.sender === 'agent'" class="msg-row outgoing" :key="`agent-${i}`">
          <div class="msg-avatar-sm av0">
            {{ msg.senderName.slice(0,2).toUpperCase() }}
          </div>
          <div>
            <div class="bubble outgoing-bubble">{{ msg.text }}</div>
            <div class="bubble-meta outgoing-meta">
              <span class="bubble-agent">{{ msg.senderName }}</span>
              <span>{{ msg.time }}</span>
              <span class="tick">✓✓</span>
            </div>
          </div>
        </div>
      </template>

      <!-- Typing indicator -->
      <div v-if="isTyping" class="msg-row incoming">
        <div class="msg-avatar-sm" :class="'av' + (conv.id % 10)">
          {{ conv.customer.slice(0,2).toUpperCase() }}
        </div>
        <div class="typing-indicator">
          <div class="typing-dot"></div>
          <div class="typing-dot"></div>
          <div class="typing-dot"></div>
        </div>
      </div>
    </div>

    <!-- Reply Box -->
    <div class="reply-box">
      <div class="quick-replies">
        <div
          v-for="qr in quickReplies"
          :key="qr"
          class="qr-chip"
          @click="replyText = qr"
        >{{ qr }}</div>
      </div>
      <div class="reply-input-row">
        <button class="btn-emoji" title="Emoji">😊</button>
        <textarea
          class="reply-textarea"
          v-model="replyText"
          placeholder="Type your reply…"
          rows="1"
          @keydown.enter.exact.prevent="sendReply"
        ></textarea>
        <input
          ref="fileInputRef"
          type="file"
          class="sr-only"
          accept="*/*"
          @change="handleFileSelection"
        />
        <button class="btn-attach" type="button" title="Attach file" @click="triggerFilePicker">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/>
          </svg>
        </button>
        <button class="btn-send" @click="sendReply" title="Send">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5">
            <line x1="22" y1="2" x2="11" y2="13"/>
            <polygon points="22 2 15 22 11 13 2 9 22 2"/>
          </svg>
        </button>
      </div>
    </div>
  </div>

  <!-- No conversation selected -->
  <div class="chat-area empty-state" v-else>
    <div class="empty-icon-ring" style="width:120px;height:120px">
      <svg width="50" height="50" viewBox="0 0 24 24" fill="none" stroke="#AF1F23" stroke-width="1.2">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
      </svg>
    </div>
    <h3>Select a conversation</h3>
    <p>Choose a customer from the list<br>to view and respond to messages</p>
  </div>
</template>

<script setup>
import { ref, watch, nextTick, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useConversationsStore } from '@/stores/conversation'
import { useAuthStore } from '@/stores/auth'
import { useToast } from '@/composables/useToast'
import { TIMEOUT_DURATION_MS } from '@/data/mockData'

const props = defineProps({
  conv: { type: Object, default: null }
})
const emit = defineEmits(['assign', 'close', 'release'])

const router = useRouter()
const store = useConversationsStore()
const { showToast } = useToast()
const auth = useAuthStore()
const msgAreaRef = ref(null)
const fileInputRef = ref(null)
const replyText = ref('')
const isTyping = ref(false)
const messages = ref([])
const isReleasing = ref(false)

// --- Get the current agent's name from auth store ---
const currentAgentName = computed(() => {
  return auth.user?.name || 'You'
})

// --- Check if this chat is locked to the current agent ---
const isLockedToMe = computed(() => {
  if (!props.conv) return false
  return props.conv.lockedBy === currentAgentName.value
})

// --- Quick replies ---
const quickReplies = [
  'Hi! How can I help?',
  'Let me check that for you.',
  'You\'re welcome!',
  'Sorry for the inconvenience.',
  'Please share your Account Number.',
]

// --- Timeout warning banner (within 30 minutes of 3-hour timeout) ---
const WARN_BEFORE_MS = 30 * 60 * 1000 // 30 minutes

const isNearTimeout = computed(() => {
  if (!props.conv?.lastCustomerReplyAt) return false
  if (!props.conv?.lockedBy) return false
  const elapsed = Date.now() - props.conv.lastCustomerReplyAt
  return elapsed >= (TIMEOUT_DURATION_MS - WARN_BEFORE_MS) && elapsed < TIMEOUT_DURATION_MS
})

// --- Load messages whenever the selected conversation changes ---
watch(() => props.conv, (newConv) => {
  if (newConv) {
    messages.value = store.getMessages(newConv.id)
    replyText.value = ''
    nextTick(() => scrollToBottom())
  } else {
    messages.value = []
  }
}, { immediate: true })

// --- Scroll helper ---
function scrollToBottom() {
  if (msgAreaRef.value) {
    msgAreaRef.value.scrollTop = msgAreaRef.value.scrollHeight
  }
}

// --- File picker ---
function triggerFilePicker() {
  fileInputRef.value?.click()
}

function handleFileSelection(event) {
  const file = event.target.files?.[0]
  if (!file) return
  showToast(`Selected file: ${file.name}`)
  event.target.value = ''
}

// ============================================================
// 🟢 ASSIGN TO ME - Lock the conversation for this agent
// ============================================================
function handleAssign() {
  if (!props.conv) return
  
  // Check if already locked by someone else
  if (props.conv.lockedBy && props.conv.lockedBy !== currentAgentName.value) {
    showToast(`This conversation is locked by ${props.conv.lockedBy}`, 'warning')
    return
  }
  
  // Lock the conversation
  store.lockConversation(props.conv.id, currentAgentName.value)
  
  // Update the local conv object
  props.conv.lockedBy = currentAgentName.value
  props.conv.assignedTo = currentAgentName.value
  props.conv.lockedAt = new Date().toISOString()
  
  showToast(`Conversation assigned to you!`, 'success')
}

// ============================================================
// 🟢 RELEASE CONVERSATION - Return to pool
// ============================================================
async function handleRelease() {
  if (!props.conv) return
  
  // Ask for confirmation
  if (!confirm('Are you sure you want to release this conversation back to the pool?')) {
    return
  }

  isReleasing.value = true

  try {
    // Call the store to release
    store.releaseConversation(props.conv.id)
    
    // Update local conv
    props.conv.lockedBy = null
    // Keep assignedTo for history, or set to null if you want it fully unassigned
    // props.conv.assignedTo = null
    
    showToast(`Conversation released back to the pool.`, 'success')
    
    // Emit release event to parent
    emit('release')
    
    // Navigate back to messages pool
    router.push('/messages')
    
  } catch (error) {
    showToast('Failed to release conversation: ' + error.message, 'error')
  } finally {
    isReleasing.value = false
  }
}

// ============================================================
// SEND REPLY
// ============================================================
function sendReply() {
  if (!replyText.value.trim() || !props.conv) return
  
  // Add message to store
  store.addMessage(props.conv.id, replyText.value, 'outgoing')
  messages.value = store.getMessages(props.conv.id)
  
  // 🔥 IMPORTANT: Reset the 3-hour timer on customer reply
  // This tells the store that the customer just replied, so the auto-release timer resets
  store.updateCustomerReply(props.conv.id)
  
  replyText.value = ''
  nextTick(() => scrollToBottom())

  // Simulate customer typing reply (for demo)
  setTimeout(() => {
    isTyping.value = true
    nextTick(() => scrollToBottom())
    setTimeout(() => {
      isTyping.value = false
      store.addMessage(props.conv.id, 'Thank you! I appreciate your quick response.', 'incoming')
      messages.value = store.getMessages(props.conv.id)
      nextTick(() => scrollToBottom())
    }, 2200)
  }, 700)
}

// ============================================================
// LIFECYCLE - Check lock status on mount
// ============================================================
onMounted(() => {
  // If conversation is locked by someone else, show warning and redirect
  if (props.conv?.lockedBy && props.conv?.lockedBy !== currentAgentName.value) {
    showToast(`This conversation is locked by ${props.conv.lockedBy}. You cannot reply.`, 'warning')
  }
})

// Cleanup on unmount
onUnmounted(() => {
  // Nothing to clean up here - store manages timers
})
</script>

<style scoped>
.chat-area { flex: 1; display: flex; flex-direction: column; min-width: 0; background: #F5F1EB; }
.chat-header { height: 64px; min-height: 64px; background: var(--white); border-bottom: 1px solid var(--border); display: flex; align-items: center; padding: 0 20px; gap: 12px; box-shadow: var(--shadow-sm); }
.chat-header-avatar { width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 700; color: #fff; position: relative; flex-shrink: 0; box-shadow: 0 2px 10px rgba(0,0,0,.15); }
.chat-header-avatar .dot { position: absolute; bottom: 0; right: 0; width: 11px; height: 11px; border-radius: 50%; background: var(--green-dot); border: 2px solid #fff; }
.chat-header-info { flex: 1; }
.chat-header-name { font-size: 15px; font-weight: 800; color: var(--text-1); display: flex; align-items: center; gap: 8px; letter-spacing: -.2px; flex-wrap: wrap; }
.wa-pill { display: inline-flex; align-items: center; gap: 4px; padding: 2px 8px; border-radius: 99px; background: #E7F8EE; border: 1px solid #BBF0D0; font-size: 11px; font-weight: 700; color: #16A34A; }
.lock-badge { display: inline-flex; align-items: center; gap: 4px; padding: 2px 10px; border-radius: 99px; background: #FFF3E0; border: 1px solid #FFB74D; font-size: 11px; font-weight: 700; color: #E65100; }
.chat-header-status { font-size: 11.5px; color: var(--green-dot); font-weight: 600; margin-top: 1px; display: flex; align-items: center; gap: 5px; }
.chat-header-status::before { content: ''; width: 6px; height: 6px; border-radius: 50%; background: var(--green-dot); flex-shrink: 0; }
.chat-header-actions { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
.timeout-banner { background: #FFF3E0; border-bottom: 2px solid #FF9800; padding: 8px 20px; text-align: center; font-size: 13px; font-weight: 600; color: #E65100; flex-shrink: 0; }
.messages-area { flex: 1; overflow-y: auto; padding: 20px 28px; display: flex; flex-direction: column; gap: 14px; }
.msg-day-divider { display: flex; align-items: center; gap: 12px; margin: 4px 0; }
.msg-day-divider::before, .msg-day-divider::after { content: ''; flex: 1; height: 1px; background: rgba(0,0,0,.08); }
.msg-day-divider span { font-size: 11px; color: var(--text-3); background: rgba(255,255,255,.8); border: 1px solid rgba(0,0,0,.07); padding: 3px 12px; border-radius: 99px; font-weight: 600; }
.msg-row { display: flex; align-items: flex-end; gap: 8px; max-width: 72%; }
.msg-row.outgoing { align-self: flex-end; flex-direction: row-reverse; }
.msg-row.incoming { align-self: flex-start; }
.msg-avatar-sm { width: 28px; height: 28px; border-radius: 50%; flex-shrink: 0; display: flex; align-items: center; justify-content: center; font-size: 10px; font-weight: 700; color: #fff; margin-bottom: 18px; box-shadow: 0 2px 6px rgba(0,0,0,.15); }
.bubble { padding: 10px 14px; border-radius: 14px; font-size: 13.5px; line-height: 1.55; font-family: var(--font-body); }
.msg-row.incoming .bubble { background: #fff; color: var(--text-1); border-bottom-left-radius: 4px; box-shadow: 0 1px 6px rgba(0,0,0,.07); }
.msg-row.outgoing .bubble { background: linear-gradient(135deg, #AF1F23, #8B181B); color: #fff; border-bottom-right-radius: 4px; box-shadow: 0 2px 12px rgba(175,31,35,.35); }
.bubble-meta { font-size: 10.5px; margin-top: 5px; opacity: .65; display: flex; align-items: center; gap: 5px; }
.msg-row.outgoing .bubble-meta { justify-content: flex-end; }
.bubble-agent { font-weight: 700; }
.typing-indicator { display: flex; align-items: center; gap: 4px; padding: 12px 16px; background: #fff; border-radius: 14px; border-bottom-left-radius: 4px; box-shadow: 0 1px 6px rgba(0,0,0,.07); }
.typing-dot { width: 7px; height: 7px; background: var(--gold); border-radius: 50%; animation: typeBounce 1.2s infinite; }
.typing-dot:nth-child(2) { animation-delay: .2s; }
.typing-dot:nth-child(3) { animation-delay: .4s; }
@keyframes typeBounce { 0%,60%,100% { transform: translateY(0); } 30% { transform: translateY(-6px); } }
.reply-box { background: var(--white); border-top: 1px solid var(--border); padding: 14px 16px; }
.quick-replies { display: flex; gap: 6px; margin-bottom: 10px; overflow-x: auto; padding-bottom: 2px; }
.qr-chip { padding: 5px 13px; border-radius: 99px; font-size: 12px; font-weight: 600; cursor: pointer; background: var(--gold-light); border: 1.5px solid var(--gold-mid); color: var(--gold-dark); white-space: nowrap; transition: all var(--transition); flex-shrink: 0; }
.qr-chip:hover { background: var(--gold); color: #fff; border-color: var(--gold); }
.reply-input-row { display: flex; align-items: flex-end; gap: 10px; }
.reply-textarea { flex: 1; min-height: 44px; max-height: 120px; background: var(--bg); border: 1.5px solid var(--border); border-radius: var(--radius); padding: 11px 14px; font-size: 13.5px; color: var(--text-1); resize: none; line-height: 1.5; transition: border-color var(--transition); font-family: var(--font-body); }
.reply-textarea:focus { border-color: var(--gold); box-shadow: 0 0 0 3px rgba(198,176,125,.15); }
.btn-attach, .btn-emoji { width: 38px; height: 38px; border-radius: var(--radius-sm); background: var(--bg); border: 1.5px solid var(--border); display: flex; align-items: center; justify-content: center; cursor: pointer; color: var(--text-3); transition: all var(--transition); font-size: 16px; }
.btn-attach:hover, .btn-emoji:hover { border-color: var(--gold); color: var(--gold-dark); background: var(--gold-light); }
.btn-send { width: 46px; height: 46px; border-radius: var(--radius); background: linear-gradient(135deg, #AF1F23, #8B181B); display: flex; align-items: center; justify-content: center; cursor: pointer; color: #fff; transition: all var(--transition); box-shadow: 0 4px 14px rgba(175,31,35,.4); }
.btn-send:hover { transform: scale(1.07); box-shadow: 0 6px 20px rgba(175,31,35,.5); }
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
/* Button styles */
.btn-assign {
  padding: 7px 14px;
  border-radius: var(--radius-sm);
  background: #E8F5E9;
  border: 1.5px solid #4CAF50;
  color: #2E7D32;
  font-size: 12.5px;
  font-weight: 700;
  cursor: pointer;
  transition: all var(--transition);
  font-family: var(--font-main);
}
.btn-assign:hover { background: #4CAF50; color: white; }

.btn-release {
  padding: 7px 14px;
  border-radius: var(--radius-sm);
  background: #FFF3E0;
  border: 1.5px solid #FF9800;
  color: #E65100;
  font-size: 12.5px;
  font-weight: 700;
  cursor: pointer;
  transition: all var(--transition);
  font-family: var(--font-main);
}
.btn-release:hover:not(:disabled) { background: #FF9800; color: white; }
.btn-release:disabled { opacity: 0.5; cursor: not-allowed; }

.btn-close-conv {
  padding: 7px 12px;
  border-radius: var(--radius-sm);
  background: var(--bg);
  border: 1.5px solid var(--border-dark);
  color: var(--text-2);
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  transition: all var(--transition);
  font-family: var(--font-main);
}
.btn-close-conv:hover { background: #ffebee; border-color: #e53935; color: #c62828; }

.btn-icon { background: none; border: none; cursor: pointer; color: var(--text-3); padding: 4px; border-radius: 4px; }
.btn-icon:hover { background: var(--bg); }

/* System message — timeout/re-assignment notice in the chat trail */
.system-message {
  align-self: center;
  text-align: center;
  font-size: 11.5px;
  color: var(--text-3);
  background: var(--gold-light);
  border: 1px solid var(--gold-mid);
  border-radius: 99px;
  padding: 4px 14px;
  margin: 4px auto;
  max-width: 90%;
  font-family: var(--font-body);
}

.empty-state { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px; padding: 40px; }
.empty-icon-ring { border-radius: 50%; background: linear-gradient(135deg, var(--brand-light), var(--gold-light)); border: 2px solid var(--gold-mid); display: flex; align-items: center; justify-content: center; }
.empty-state h3 { font-size: 17px; font-weight: 800; color: var(--text-2); }
.empty-state p { font-size: 13px; color: var(--text-3); text-align: center; font-family: var(--font-body); }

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
</style>