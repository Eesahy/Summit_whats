<template>
  <div class="all-msgs-root">
    <!-- Page Header -->
    <div class="page-header">
      <div>
        <div class="page-title">Dispute <span class="gold">Resolution</span></div>
        <div class="page-sub">{{ filteredDisputes.length }} total disputes across all clients</div>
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
        <input class="search-input" v-model="search" placeholder="Search by client, user ID or transaction ref…"/>
      </div>
      <input class="filter-date" type="date" v-model="filterDateFrom"/>
      <input class="filter-date" type="date" v-model="filterDateTo"/>
      <select class="filter-select" v-model="filterStatus">
        <option value="">All Statuses</option>
        <option value="SUBMITTED">Open</option>
        <option value="UNDER_REVIEW">Under Review</option>
        <option value="INVESTIGATING">In Progress</option>
        <option value="RESOLVED">Resolved</option>
        <option value="REJECTED">Cancelled</option>
        <option value="CLOSED">Closed</option>
      </select>
    </div>

    <!-- Table -->
    <div class="table-card">
      <div class="table-title-row">
        <span>Showing <em>{{ filteredDisputes.length }}</em> results</span>
        <span style="font-size:11px;color:var(--text-3)">Click any row to review</span>
      </div>

      <div v-if="isLoading" style="padding: 40px; text-align: center; color: var(--text-3);">
        ⏳ Loading disputes from server...
      </div>
      <div v-else-if="errorMessage" style="padding: 40px; text-align: center; color: #d32f2f;">
        ❌ Error: {{ errorMessage }}
      </div>

      <table v-else class="msg-table">
        <thead>
          <tr>
            <th>Transaction Ref</th>
            <th>Client</th>
            <th>User ID</th>
            <th>Amount</th>
            <th>Date Filed</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="filteredDisputes.length === 0">
            <td colspan="6" class="table-empty">No disputes match your current filters.</td>
          </tr>
          <tr v-for="row in paginatedDisputes" :key="row.id" @click="openDrawer(row)">
            <td class="td-phone">{{ row.transactionReference }}</td>
            <td>
              <div class="td-name">
                <div class="td-avatar" :class="'av' + (row.userIdNum % 10)">{{ row.clientId.slice(0, 2).toUpperCase() }}</div>
                {{ row.clientId }}
              </div>
            </td>
            <td class="td-phone">{{ row.userId }}</td>
            <td class="td-amount">{{ row.amountFormatted }}</td>
            <td>{{ row.dateFormatted }}</td>
            <td><span class="tag" :class="'tag-' + row.statusBucket">{{ row.statusLabel }}</span></td>
          </tr>
        </tbody>
      </table>

      <div class="pagination">
        <div class="page-info">Showing {{ filteredDisputes.length === 0 ? 0 : (currentPage - 1) * pageSize + 1 }}–{{ Math.min(currentPage * pageSize, filteredDisputes.length) }} of {{ filteredDisputes.length }}</div>
        <div class="page-btns">
          <button class="page-btn" @click="currentPage = Math.max(1, currentPage - 1)">‹</button>
          <button v-for="p in totalPages" :key="p" class="page-btn" :class="{ active: currentPage === p }" @click="currentPage = p">{{ p }}</button>
          <button class="page-btn" @click="currentPage = Math.min(totalPages, currentPage + 1)">›</button>
        </div>
      </div>
    </div>

    <!-- Drawer -->
    <Teleport to="body">
      <div class="drawer-overlay" v-if="drawerRow" @click.self="closeDrawer">
        <div class="drawer">
          <div class="drawer-header">
            <div>
              <div class="drawer-title">Dispute — {{ drawerRow.transactionReference }}</div>
              <div style="font-size:12px;color:var(--text-3);margin-top:2px">Client: {{ drawerRow.clientId }} · User: {{ drawerRow.userId }}</div>
            </div>
            <button class="drawer-close" @click="closeDrawer">✕</button>
          </div>
          <div class="drawer-body">
            <!-- ===== LOADING STATE ===== -->
            <div v-if="drawerRow.isLoading" style="padding:40px;text-align:center;color:var(--text-3);">
              ⏳ Loading dispute details...
            </div>

            <!-- ===== CONTENT (shown when loaded) ===== -->
            <template v-else>
              <div class="info-grid">
                <div class="info-card"><div class="info-card-label">Amount</div><div class="info-card-value">{{ drawerRow.amountFormatted }}</div></div>
                <div class="info-card"><div class="info-card-label">Date Filed</div><div class="info-card-value">{{ drawerRow.dateFormatted }}</div></div>
                <div class="info-card"><div class="info-card-label">Session ID</div><div class="info-card-value" style="font-size:11.5px">{{ drawerRow.sessionId || '—' }}</div></div>
                <div class="info-card"><div class="info-card-label">Current Status</div><span class="tag" :class="'tag-' + drawerRow.statusBucket">{{ drawerRow.statusLabel }}</span></div>
              </div>

              <div class="drawer-section-label">Resolution Notes</div>
              <div class="notes-box">
                <div class="notes-row">
                  <span class="notes-label">Resolution message</span>
                  <span class="notes-value">{{ drawerRow.resolutionMessage || 'None recorded yet.' }}</span>
                </div>
                <div class="notes-row">
                  <span class="notes-label">Internal note</span>
                  <span class="notes-value">{{ drawerRow.internalNote || 'None recorded yet.' }}</span>
                </div>
                <div class="notes-row">
                  <span class="notes-label">Email sent</span>
                  <span class="notes-value">{{ drawerRow.emailSentAtFormatted || 'Not sent yet.' }}</span>
                </div>
              </div>

              <!-- Status dropdown update -->
              <div class="drawer-section-label" style="margin-top:20px">Update Status</div>
              <div class="status-update-row">
                <select class="filter-select" v-model="pendingStatus" style="flex:1">
                  <option value="INVESTIGATING">In Progress</option>
                  <option value="RESOLVED">Resolved</option>
                  <option value="REJECTED">Cancelled</option>
                </select>
                <button class="btn-assign" style="width:auto;padding:0 20px" :disabled="isSaving" @click="handleUpdateStatus">
                  {{ isSaving ? 'Saving…' : 'Save' }}
                </button>
              </div>

              <div style="margin-top:16px;display:flex;gap:8px;">
                <button class="btn-close-conv" style="flex:1;padding:11px;font-size:13px" @click="closeDrawer">
                  Close
                </button>
              </div>
            </template>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useToast } from '@/composables/useToast'
import { disputeService } from '@/services/disputeService'

const { showToast } = useToast()

// --- State ---
const search        = ref('')
const filterDateFrom = ref('')
const filterDateTo   = ref('')
const filterStatus   = ref('')
const currentPage    = ref(1)
const pageSize       = 8
const drawerRow      = ref(null)
const pendingStatus  = ref('INVESTIGATING')
const isLoading      = ref(false)
const isSaving       = ref(false)
const errorMessage   = ref('')
const disputes       = ref([])

// --- Status display mapping ---
const STATUS_DISPLAY = {
  SUBMITTED:     { bucket: 'open',     label: 'Open' },
  UNDER_REVIEW:  { bucket: 'pending',  label: 'Under Review' },
  INVESTIGATING: { bucket: 'pending',  label: 'In Progress' },
  RESOLVED:      { bucket: 'resolved', label: 'Resolved' },
  REJECTED:      { bucket: 'cancelled', label: 'Cancelled' },
  CLOSED:        { bucket: 'resolved', label: 'Closed' },
}

function statusDisplay(rawStatus) {
  return STATUS_DISPLAY[rawStatus] || { bucket: 'open', label: rawStatus || 'Unknown' }
}

// --- Formatting helpers ---
const currencyFormatter = new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 2 })

function formatAmount(amount) {
  const value = Number(amount)
  return Number.isFinite(value) ? currencyFormatter.format(value) : '—'
}

function formatDateTime(isoString) {
  if (!isoString) return null
  const d = new Date(isoString)
  if (Number.isNaN(d.getTime())) return isoString
  return d.toLocaleString('en-NG', { dateStyle: 'medium', timeStyle: 'short' })
}

// --- Load disputes from the API ---
async function loadDisputes() {
  isLoading.value = true
  errorMessage.value = ''

  try {
    const response = await disputeService.listDisputes({})
    const rawData = Array.isArray(response) ? response : response?.items || response?.data?.items || []

    disputes.value = rawData.map((item) => {
      const display = statusDisplay(item.status)
      return {
        id: item.disputeId,
        userId: item.userId ?? '—',
        userIdNum: Number(item.userId) || 0,
        clientId: item.clientId || 'Unknown',
        sessionId: item.sessionId || '',
        amount: item.amount,
        amountFormatted: formatAmount(item.amount),
        dateFormatted: item.disputeDate
          ? `${item.disputeDate}${item.disputeTime ? ' · ' + item.disputeTime : ''}`
          : formatDateTime(item.createdAt) || '—',
        transactionReference: item.transactionReference || '—',
        rawStatus: item.status || 'SUBMITTED',
        statusBucket: display.bucket,
        statusLabel: display.label,
        // These may come from the list response; we'll overwrite with detail data when opened
        resolutionMessage: item.resolutionMessage,
        internalNote: item.internalNote,
        emailSentAtFormatted: formatDateTime(item.emailSentAt),
      }
    })
  } catch (error) {
    errorMessage.value = error.message
    showToast('Failed to load disputes: ' + error.message, 'error')
  } finally {
    isLoading.value = false
  }
}

// --- Filters ---
const filteredDisputes = computed(() => {
  return disputes.value.filter((row) => {
    const q = search.value.toLowerCase()
    const matchQ = !q
      || row.clientId.toLowerCase().includes(q)
      || String(row.userId).toLowerCase().includes(q)
      || row.transactionReference.toLowerCase().includes(q)
    const matchStatus = !filterStatus.value || row.rawStatus === filterStatus.value
    const matchFrom = !filterDateFrom.value || row.dateFormatted >= filterDateFrom.value
    const matchTo = !filterDateTo.value || row.dateFormatted <= filterDateTo.value
    return matchQ && matchStatus && matchFrom && matchTo
  })
})

const totalPages = computed(() => Math.max(1, Math.ceil(filteredDisputes.value.length / pageSize)))
const paginatedDisputes = computed(() => {
  const s = (currentPage.value - 1) * pageSize
  return filteredDisputes.value.slice(s, s + pageSize)
})

watch(filteredDisputes, () => { currentPage.value = 1 })

// =========================================================================
// 🟢 UPDATED: openDrawer now calls the detail endpoint
// =========================================================================
async function openDrawer(row) {
  // 1. Set loading state immediately
  drawerRow.value = { 
    ...row, 
    isLoading: true,
    resolutionMessage: 'Loading...',
    internalNote: 'Loading...',
    emailSentAtFormatted: 'Loading...',
  }

  try {
    // 2. Fetch fresh details from the API
    const detailData = await disputeService.getDisputeDetail(row.id)

    // 3. Merge the fetched data with the row data
    const display = statusDisplay(detailData.status || row.rawStatus)
    drawerRow.value = {
      ...row,
      ...detailData,
      isLoading: false,
      resolutionMessage: detailData.resolutionMessage || 'None recorded yet.',
      internalNote: detailData.internalNote || 'None recorded yet.',
      emailSentAtFormatted: detailData.emailSentAt 
        ? formatDateTime(detailData.emailSentAt) 
        : 'Not sent yet.',
      // Keep status display in sync
      rawStatus: detailData.status || row.rawStatus,
      statusBucket: display.bucket,
      statusLabel: display.label,
    }

    // 4. Set the dropdown to the current status (if allowed)
    const currentStatus = drawerRow.value.rawStatus
    pendingStatus.value = ['INVESTIGATING', 'RESOLVED', 'REJECTED'].includes(currentStatus)
      ? currentStatus
      : 'INVESTIGATING'

  } catch (error) {
    showToast('Failed to load dispute details: ' + error.message, 'error')
    // Keep the drawer open but show the row data without loading spinner
    drawerRow.value = { ...row, isLoading: false }
  }
}

function closeDrawer() {
  drawerRow.value = null
}

// --- Update status ---
async function handleUpdateStatus() {
  if (!drawerRow.value) return
  isSaving.value = true

  try {
    await disputeService.updateDisputeStatus({
      disputeId: drawerRow.value.id,
      status: pendingStatus.value,
      resolutionMessage: `Status updated via Summit Chat dashboard.`,
    })

    const display = statusDisplay(pendingStatus.value)
    drawerRow.value.rawStatus = pendingStatus.value
    drawerRow.value.statusBucket = display.bucket
    drawerRow.value.statusLabel = display.label

    const found = disputes.value.find((d) => d.id === drawerRow.value.id)
    if (found) {
      found.rawStatus = pendingStatus.value
      found.statusBucket = display.bucket
      found.statusLabel = display.label
    }

    showToast(`Status updated to ${display.label}.`, 'success')
  } catch (error) {
    showToast('Failed to update status: ' + error.message, 'error')
  } finally {
    isSaving.value = false
  }
}

function handleExport() {
  showToast('Exported to CSV successfully!')
}

onMounted(() => {
  loadDisputes()
})
</script>

<style scoped>
/* (All your existing styles remain exactly the same – nothing changed here) */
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
.td-phone { font-family: monospace; letter-spacing: .5px; font-size: 12px; }
.td-amount { font-weight: 700; color: var(--text-1); font-variant-numeric: tabular-nums; }
.table-empty { text-align: center; padding: 48px; color: var(--text-3); font-size: 14px; }
.pagination { display: flex; align-items: center; justify-content: space-between; padding: 14px 18px; border-top: 1px solid var(--border); background: #FDFBF8; }
.page-info { font-size: 12.5px; color: var(--text-3); font-family: var(--font-body); }
.page-btns { display: flex; gap: 4px; }
.page-btn { width: 30px; height: 30px; border-radius: 6px; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 600; cursor: pointer; background: var(--white); border: 1px solid var(--border); color: var(--text-2); transition: all var(--transition); }
.page-btn:hover, .page-btn.active { background: var(--brand); border-color: var(--brand); color: #fff; }
/* Status tags */
.tag { display: inline-block; padding: 3px 10px; border-radius: 20px; font-size: 11px; font-weight: 700; }
.tag-open { background: #ffebee; color: #c62828; }
.tag-pending { background: #fff3e0; color: #e65100; }
.tag-resolved { background: #e8f5e9; color: #2e7d32; }
.tag-cancelled { background: #eceff1; color: #455a64; }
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
.notes-box { background: var(--bg); border-radius: var(--radius-lg); padding: 16px; display: flex; flex-direction: column; gap: 12px; }
.notes-row { display: flex; flex-direction: column; gap: 3px; }
.notes-label { font-size: 10.5px; color: var(--text-3); text-transform: uppercase; letter-spacing: .7px; font-weight: 700; }
.notes-value { font-size: 13px; color: var(--text-2); line-height: 1.5; font-family: var(--font-body); }
.status-update-row { display: flex; gap: 8px; align-items: center; }
</style>