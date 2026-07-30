import { ref } from 'vue'

const toasts = ref([])

export function useToast() {
  function showToast(msg) {
    const id = Date.now()
    toasts.value.push({ id, msg })
    setTimeout(() => { toasts.value = toasts.value.filter(t => t.id !== id) }, 3500)
  }
  return { toasts, showToast }
}