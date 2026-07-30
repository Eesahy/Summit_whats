import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { disputeService } from '@/services/disputeService'

export const useDisputesStore = defineStore('disputes', () => {
  const disputes = ref([])
  const selectedDispute = ref(null)
  const loading = ref(false)
  const detailLoading = ref(false)
  const submitting = ref(false)
  const error = ref('')
  const total = ref(0)

  const stats = computed(() => {
    const summary = { submitted: 0, underReview: 0, investigating: 0, resolved: 0, rejected: 0, closed: 0 }

    disputes.value.forEach((item) => {
      const status = String(item.status || '').toLowerCase()
      if (status === 'submitted') summary.submitted += 1
      if (status === 'under_review') summary.underReview += 1
      if (status === 'investigating') summary.investigating += 1
      if (status === 'resolved') summary.resolved += 1
      if (status === 'rejected') summary.rejected += 1
      if (status === 'closed') summary.closed += 1
    })

    return summary
  })

  async function loadDisputes(filters = {}) {
    loading.value = true
    error.value = ''

    try {
      const response = await disputeService.listDisputes(filters)
      disputes.value = Array.isArray(response?.items) ? response.items : []
      total.value = response?.total ?? disputes.value.length
      return response
    } catch (err) {
      error.value = err?.message || 'Unable to load disputes.'
      throw err
    } finally {
      loading.value = false
    }
  }

  async function loadDispute(disputeId) {
    detailLoading.value = true
    error.value = ''

    try {
      const detail = await disputeService.getDisputeDetail(disputeId)
      selectedDispute.value = detail
      return detail
    } catch (err) {
      error.value = err?.message || 'Unable to load dispute details.'
      throw err
    } finally {
      detailLoading.value = false
    }
  }

  async function updateStatus(payload) {
    submitting.value = true
    error.value = ''

    try {
      const updated = await disputeService.updateDisputeStatus(payload)
      selectedDispute.value = updated
      return updated
    } catch (err) {
      error.value = err?.message || 'Unable to update dispute status.'
      throw err
    } finally {
      submitting.value = false
    }
  }

  return {
    disputes,
    selectedDispute,
    loading,
    detailLoading,
    submitting,
    error,
    total,
    stats,
    loadDisputes,
    loadDispute,
    updateStatus,
  }
})
