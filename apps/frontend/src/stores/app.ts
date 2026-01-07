import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useAppStore = defineStore('app', () => {
  // User state
  const userName = ref('系統管理員')
  const userId = ref('U001')

  // UI state
  const sidebarCollapsed = ref(false)
  const isLoading = ref(false)

  // Computed
  const userInitial = computed(() => userName.value.charAt(0))

  // Actions
  function toggleSidebar() {
    sidebarCollapsed.value = !sidebarCollapsed.value
  }

  function setLoading(loading: boolean) {
    isLoading.value = loading
  }

  function setUser(name: string, id: string) {
    userName.value = name
    userId.value = id
  }

  return {
    // State
    userName,
    userId,
    sidebarCollapsed,
    isLoading,
    // Computed
    userInitial,
    // Actions
    toggleSidebar,
    setLoading,
    setUser
  }
})
