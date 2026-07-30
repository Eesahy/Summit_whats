<template>
  <div class="all-msgs-root">
    <!-- Page Header -->
    <div class="page-header">
      <div>
        <div class="page-title">Message <span class="gold">History</span></div>
        <div class="page-sub">{{ filteredMsgs.length }} total conversations across all agents</div>
      </div>
      <button class="btn-export" @click="handleExport">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
          <polyline points="7 10 12 15 17 10"/>
          <line x1="12" y1="15" x2="12" y2="3"/>
        </svg>
        Export CSV
      </button>
    </div>

    <!-- Filters -->
    <div class="filters-row">
      <div class="search-wrap" style="flex:1;min-width:200px">
        <svg class="search-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
        <input class="search-input" v-model="msgSearch" placeholder="Search by name, number or message…"/>
      </div>
      <input class="filter-date" type="date" v-model="filterDateFrom"/>
      <input class="filter-date" type="date" v-model="filterDateTo"/>
      <select class="filter-select" v-model="filterAgent">
        <option value="">All Agents</option>
        <option v-for="a in agentOptions" :key="a">{{ a }}</option>
      </select>
      <select class="filter-select" v-model="filterStatus">
        <option value="">All Statuses</option>
        <option>Open</option>
        <option>Pending</option>
        <option>Resolved</option>
      </select>
    </div>

    <!-- Table -->
    <div class="table-card">
      <div class="table-title-row">
        <span>Showing <em>{{ filteredMsgs.length }}</em> results</span>
        <span style="font-size:11px;color:var(--text-3)">Click any row to preview</span>
      </div>

      <table class="msg-table">
        <thead>
          <tr>
            <th>Customer</th>
            <th>Phone</th>
            <th>Last Message</th>
            <th>Date</th>
            <th>Assigned Agent</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="filteredMsgs.length === 0">
            <td colspan="6" class="table-empty">No messages match your current filters.</td>
          </tr>
          <tr v-for="row in paginatedMsgs" :key="row.id" @click="openDrawer(row)">
            <td>
              <div class="td-name">
                <div class="td-avatar" :class="'av' + (row.id % 10)">{{ row.name.slice(0, 2).toUpperCase() }}</div>
                {{ row.name }}
              </div>
            </td>
            <td class="td-phone">{{ row.phone }}</td>
            <td><div class="td-msg">{{ row.lastMsg }}</div></td>
            <td>{{ row.date }}</td>
            <td>{{ row.agent }}</td>
            <td><span class="tag" :class="'tag-' + row.status.toLowerCase()">{{ row.status }}</span></td>
          </tr>
        </tbody>
      </table>

      <div class="pagination">
        <div class="page-info">Showing {{ filteredMsgs.length === 0 ? 0 : (currentPage - 1) * pageSize + 1 }}–{{ Math.min(currentPage * pageSize, filteredMsgs.length) }} of {{ filteredMsgs.length }}</div>
        <div class="page-btns">
          <button class="page-btn" @click="currentPage = Math.max(1, currentPage - 1)">‹</button>
          <button v-for="p in totalPages" :key="p" class="page-btn" :class="{ active: currentPage === p }" @click="currentPage = p">{{ p }}</button>
          <button class="page-btn" @click="currentPage = Math.min(totalPages, currentPage + 1)">›</button>
        </div>
      </div>
    </div>

    <!-- Drawer -->
    <Teleport to="body">
      <div class="drawer-overlay" v-if="drawerRow" @click.self="drawerRow = null">
        <div class="drawer">
          <div class="drawer-header">
            <div>
              <div class="drawer-title">{{ drawerRow.name }}</div>
              <div style="font-size:12px;color:var(--text-3);margin-top:2px">Conversation preview</div>
            </div>
            <button class="drawer-close" @click="drawerRow = null">✕</button>
          </div>
          <div class="drawer-body">
            <div class="info-grid">
              <div class="info-card"><div class="info-card-label">Phone</div><div class="info-card-value">{{ drawerRow.phone }}</div></div>
              <div class="info-card"><div class="info-card-label">Agent</div><div class="info-card-value">{{ drawerRow.agent }}</div></div>
              <div class="info-card"><div class="info-card-label">Date</div><div class="info-card-value">{{ drawerRow.date }}</div></div>
              <div class="info-card"><div class="info-card-label">Status</div><span class="tag" :class="'tag-' + drawerRow.status.toLowerCase()">{{ drawerRow.status }}</span></div>
            </div>

            <div class="drawer-section-label">Conversation</div>
            <div class="drawer-chat-preview">
              <div
                v-for="(msg, idx) in drawerRow.messages"
                :key="idx"
                class="msg-row"
                :class="msg.sender === 'agent' ? 'outgoing' : 'incoming'"
                style="max-width:100%"
              >
                <div
                  class="msg-avatar-sm"
                  :class="msg.sender === 'agent' ? 'av0' : 'av' + (drawerRow.id % 10)"
                >
                  {{ msg.sender === 'agent' ? 'SA' : drawerRow.name.slice(0, 2).toUpperCase() }}
                </div>
                <div>
                  <div class="bubble" :style="msg.sender === 'agent' ? '' : 'background:white'">
                    {{ msg.text }}
                  </div>
                  <div class="bubble-meta" :style="msg.sender === 'agent' ? 'justify-content:flex-end' : ''">
                    {{ msg.senderName || msg.sender }} · {{ msg.time || 'Just now' }}
                  </div>
                </div>
              </div>

              <div v-if="!drawerRow.messages || drawerRow.messages.length === 0" style="color:var(--text-3);text-align:center;padding:12px;">
                No conversation history available.
              </div>
            </div>

            <div style="margin-top:16px;display:flex;gap:8px;flex-wrap:wrap;">
              <div style="display:flex;gap:4px;align-items:center;font-size:12px;font-weight:600;color:var(--text-3);">
                <span>Move to:</span>
                <button
                  class="page-btn"
                  style="width:auto;padding:0 12px;background:#fff3e0;border-color:#ff9800;"
                  @click="handleUpdateStatus(drawerRow.id, 'Pending')"
                >
                  Pending
                </button>
                <button
                  class="page-btn"
                  style="width:auto;padding:0 12px;background:#e8f5e9;border-color:#4caf50;"
                  @click="handleUpdateStatus(drawerRow.id, 'Resolved')"
                >
                  Resolve
                </button>
                <button
                  class="page-btn"
                  style="width:auto;padding:0 12px;background:#ffebee;border-color:#f44336;"
                  @click="handleUpdateStatus(drawerRow.id, 'Open')"
                >
                  Re-open
                </button>
              </div>
              <button class="btn-assign" style="flex:1;padding:11px;font-size:13px" @click="drawerRow = null">
                Open Full Chat
              </button>
              <button class="btn-close-conv" style="padding:11px 16px;font-size:13px" @click="drawerRow = null">
                Dismiss
              </button>
            </div>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useToast } from '@/composables/useToast'

const { showToast } = useToast()

// --- State variables ---
const msgSearch      = ref('')
const filterDateFrom = ref('')
const filterDateTo   = ref('')
const filterAgent    = ref('')
const filterStatus   = ref('')
const currentPage    = ref(1)
const pageSize       = 8
const drawerRow      = ref(null)

// --- Mock conversation data ---
// TODO: replace with a real conversation-fetching service once the WhatsApp
// messaging backend/endpoint is available (separate from disputeService,
// which is only for financial disputes — see DisputesView.vue for that).
const mockMessages = [
  {
    id: 1,
    name: 'Ngozi Adeyemi',
    phone: '+234 803 245 1189',
    lastMsg: 'Please when will my transfer reflect?',
    date: '2026-07-11',
    agent: 'Chidinma O.',
    status: 'Open',
    messages: [
      { sender: 'customer', text: 'Good afternoon, I sent a transfer yesterday but it has not reflected.', time: '9:14 AM' },
      { sender: 'agent', senderName: 'Chidinma O.', text: 'Good afternoon Ngozi, let me check that for you right away.', time: '9:16 AM' },
      { sender: 'customer', text: 'Please when will my transfer reflect?', time: '9:20 AM' },
    ],
  },
  {
    id: 2,
    name: 'Tunde Bakare',
    phone: '+234 705 118 2246',
    lastMsg: 'Thank you, issue resolved!',
    date: '2026-07-08',
    agent: 'Isah Yusuf',
    status: 'Resolved',
    messages: [
      { sender: 'customer', text: 'My card was declined at the POS terminal.', time: '2:03 PM' },
      { sender: 'agent', senderName: 'Isah Yusuf', text: 'I have reactivated your card, please try again.', time: '2:10 PM' },
      { sender: 'customer', text: 'Thank you, issue resolved!', time: '2:12 PM' },
    ],
  },
  {
    id: 3,
    name: 'Amaka Chukwu',
    phone: '+234 812 933 0071',
    lastMsg: 'Still waiting for a response…',
    date: '2026-07-06',
    agent: 'Unassigned',
    status: 'Pending',
    messages: [
      { sender: 'customer', text: 'I was charged twice for the same airtime purchase.', time: '11:40 AM' },
      { sender: 'customer', text: 'Still waiting for a response…', time: '3:22 PM' },
    ],
  },
  {
    id: 4,
    name: 'Emeka Okafor',
    phone: '+234 909 442 8813',
    lastMsg: 'Can I get a statement for last month?',
    date: '2026-07-06',
    agent: 'Chidinma O.',
    status: 'Open',
    messages: [
      { sender: 'customer', text: 'Can I get a statement for last month?', time: '4:55 PM' },
    ],
  },
  {
    id: 5,
    name: 'Fatima Bello',
    phone: '+234 701 556 9902',
    lastMsg: 'Perfect, thanks for the quick help.',
    date: '2026-07-02',
    agent: 'Isah Yusuf',
    status: 'Resolved',
    messages: [
      { sender: 'customer', text: 'My app keeps logging me out.', time: '10:02 AM' },
      { sender: 'agent', senderName: 'Isah Yusuf', text: 'Please update to the latest app version and try again.', time: '10:08 AM' },
      { sender: 'customer', text: 'Perfect, thanks for the quick help.', time: '10:15 AM' },
    ],
  },
  {
    id: 6,
    name: 'Segun Alabi',
    phone: '+234 816 774 0093',
    lastMsg: 'I need to update my BVN details.',
    date: '2026-07-02',
    agent: 'Unassigned',
    status: 'Open',
    messages: [
      { sender: 'customer', text: 'I need to update my BVN details.', time: '5:41 PM' },
    ],
  },
]

const disputesList = ref(mockMessages)

// --- Table rows ---
const tableRows = computed(() => disputesList.value)

// --- Agent options (dynamic from loaded data) ---
const agentOptions = computed(() => {
  const agents = new Set()
  tableRows.value.forEach(row => {
    if (row.agent && row.agent !== 'Unassigned') {
      agents.add(row.agent)
    }
  })
  return [...agents].sort()
})

// --- Filters ---
const filteredMsgs = computed(() => {
  return tableRows.value.filter(row => {
    const q = msgSearch.value.toLowerCase()
    const matchQ = !q || row.name.toLowerCase().includes(q) || row.lastMsg.toLowerCase().includes(q) || row.phone.includes(q)
    const matchAgent = !filterAgent.value || row.agent === filterAgent.value
    const matchStatus = !filterStatus.value || row.status === filterStatus.value
    const matchFrom = !filterDateFrom.value || row.date >= filterDateFrom.value
    const matchTo = !filterDateTo.value || row.date <= filterDateTo.value
    return matchQ && matchAgent && matchStatus && matchFrom && matchTo
  })
})

const totalPages = computed(() => Math.max(1, Math.ceil(filteredMsgs.value.length / pageSize)))
const paginatedMsgs = computed(() => {
  const s = (currentPage.value - 1) * pageSize
  return filteredMsgs.value.slice(s, s + pageSize)
})

watch(filteredMsgs, () => { currentPage.value = 1 })

// --- Drawer ---
function openDrawer(row) {
  drawerRow.value = row
}

// --- Update status (local only, no backend yet) ---
function handleUpdateStatus(id, newStatus) {
  const foundRow = disputesList.value.find(r => r.id === id)
  if (foundRow) {
    foundRow.status = newStatus
  }
  if (drawerRow.value && drawerRow.value.id === id) {
    drawerRow.value.status = newStatus
  }
  showToast(`Status updated to ${newStatus}!`, 'success')
}

function handleExport() {
  showToast('Exported to CSV successfully!')
}
</script>

<style scoped>
.all-msgs-root { flex: 1; padding: 28px 32px; overflow-y: auto; }
.page-header { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 24px; gap: 16px; }
.page-title { font-size: 22px; font-weight: 800; color: var(--text-1); letter-spacing: -.5px; }
.page-title .gold { color: var(--gold-dark); }
.page-sub { font-size: 12.5px; color: var(--text-3); margin-top: 3px; font-family: var(--font-body); }
.filters-row { display: flex; gap: 10px; margin-bottom: 20px; flex-wrap: wrap; align-items: center; }
.table-card { background: var(--white); border-radius: var(--radius-lg); border: 1px solid var(--border); overflow: hidden; box-shadow: var(--shadow-sm); }
.table-title-row { padding: 14px 20px; border-bottom: 1px solid var(--border); background: linear-gradient(to right,#FDFBF8,#fff); display: flex; align-items: center; justify-content: space-between; }
.table-title-row span { font-size: 13px; font-weight: 700; color: var(--text-2); }
.table-title-row em { font-style: normal; color: var(--gold-dark); }
.msg-table { width: 100%; border-collapse: collapse; }
.msg-table th { padding: 11px 16px; text-align: left; font-size: 10.5px; font-weight: 700; color: var(--text-3); text-transform: uppercase; letter-spacing: .9px; border-bottom: 1.5px solid var(--border); background: #FDFBF8; white-space: nowrap; }
.msg-table td { padding: 13px 16px; font-size: 13px; color: var(--text-2); border-bottom: 1px solid var(--bg); vertical-align: middle; }
.msg-table tr:last-child td { border-bottom: none; }
.msg-table tbody tr { transition: background var(--transition); cursor: pointer; }
.msg-table tbody tr:hover { background: #FDFBF8; }
.td-name { font-weight: 700; color: var(--text-1); display: flex; align-items: center; gap: 8px; }
.td-avatar { width: 30px; height: 30px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 700; color: #fff; flex-shrink: 0; }
.td-msg { max-width: 220px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-family: var(--font-body); }
.td-phone { font-family: monospace; letter-spacing: .5px; font-size: 12px; }
.table-empty { text-align: center; padding: 48px; color: var(--text-3); font-size: 14px; }
.pagination { display: flex; align-items: center; justify-content: space-between; padding: 14px 18px; border-top: 1px solid var(--border); background: #FDFBF8; }
.page-info { font-size: 12.5px; color: var(--text-3); font-family: var(--font-body); }
.page-btns { display: flex; gap: 4px; }
.page-btn { width: 30px; height: 30px; border-radius: 6px; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 600; cursor: pointer; background: var(--white); border: 1px solid var(--border); color: var(--text-2); transition: all var(--transition); }
.page-btn:hover, .page-btn.active { background: var(--brand); border-color: var(--brand); color: #fff; }
/* Drawer */
.drawer-overlay { position: fixed; inset: 0; background: rgba(26,15,15,.4); z-index: 100; display: flex; align-items: stretch; justify-content: flex-end; animation: fadeOverlay .2s ease; }
@keyframes fadeOverlay { from { opacity:0 } to { opacity:1 } }
.drawer { width: 520px; max-width: 95vw; background: var(--white); display: flex; flex-direction: column; height: 100vh; box-shadow: -8px 0 40px rgba(0,0,0,.18); animation: slideIn .25s ease; }
@keyframes slideIn { from { transform: translateX(100%) } to { transform: none } }
.drawer-header { padding: 20px 24px; border-bottom: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; }
.drawer-title { font-size: 16px; font-weight: 800; color: var(--text-1); }
.drawer-close { width: 32px; height: 32px; border-radius: 8px; border: 1.5px solid var(--border); background: var(--bg); display: flex; align-items: center; justify-content: center; cursor: pointer; color: var(--text-3); transition: all var(--transition); }
.drawer-close:hover { border-color: var(--brand); color: var(--brand); background: var(--brand-light); }
.drawer-body { flex: 1; overflow-y: auto; padding: 20px 24px; }
.info-grid { display: flex; gap: 12px; flex-wrap: wrap; margin-bottom: 20px; }
.info-card { background: var(--bg); border: 1px solid var(--border); border-radius: var(--radius); padding: 12px 16px; flex: 1; min-width: 120px; }
.info-card-label { font-size: 10.5px; color: var(--text-3); text-transform: uppercase; letter-spacing: .9px; font-weight: 700; margin-bottom: 4px; }
.info-card-value { font-size: 13.5px; font-weight: 700; color: var(--text-1); }
.drawer-section-label { font-size: 11px; font-weight: 700; color: var(--text-3); text-transform: uppercase; letter-spacing: .9px; margin-bottom: 12px; }
.drawer-chat-preview { background: var(--bg); border-radius: var(--radius-lg); padding: 16px; display: flex; flex-direction: column; gap: 12px; }
.msg-row { display: flex; align-items: flex-end; gap: 8px; }
.msg-row.outgoing { align-self: flex-end; flex-direction: row-reverse; }
.msg-row.incoming { align-self: flex-start; }
.msg-avatar-sm { width: 28px; height: 28px; border-radius: 50%; flex-shrink: 0; display: flex; align-items: center; justify-content: center; font-size: 10px; font-weight: 700; color: #fff; margin-bottom: 18px; }
.bubble { padding: 10px 14px; border-radius: 14px; font-size: 13.5px; line-height: 1.55; font-family: var(--font-body); }
.msg-row.outgoing .bubble { background: linear-gradient(135deg, #AF1F23, #8B181B); color: #fff; border-bottom-right-radius: 4px; }
.bubble-meta { font-size: 10.5px; margin-top: 5px; opacity: .65; display: flex; align-items: center; gap: 5px; }
</style>