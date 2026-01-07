<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRoute, RouterLink, RouterView } from 'vue-router'
import { Menu, X, Home, FileText, FolderTree, Calendar, LogOut, ChevronLeft, ChevronRight } from 'lucide-vue-next'
import { useAppStore } from '@/stores/app'

const route = useRoute()
const appStore = useAppStore()

const sidebarCollapsed = ref(false)
const mobileMenuOpen = ref(false)

const currentDate = computed(() => {
  const now = new Date()
  const days = ['日', '一', '二', '三', '四', '五', '六']
  return `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日 週${days[now.getDay()]}`
})

const currentTime = computed(() => {
  const now = new Date()
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
})

// BR-02 Navigation Items
const navItems = [
  { path: '/br-02', label: '專案總覽', icon: FileText, exact: true },
  { path: '/br-02/categories', label: '專案類別', icon: FolderTree },
  { path: '/br-02/calendar', label: '行事曆', icon: Calendar }
]

const quickLinks = [
  { path: '/', label: '系統首頁', icon: Home },
  { path: '/logout', label: '登出系統', icon: LogOut }
]

const isActive = (path: string, exact = false) => {
  if (exact) return route.path === path
  return route.path.startsWith(path)
}

const toggleSidebar = () => {
  sidebarCollapsed.value = !sidebarCollapsed.value
}

const toggleMobileMenu = () => {
  mobileMenuOpen.value = !mobileMenuOpen.value
}
</script>

<template>
  <div class="min-h-screen bg-gray-50 flex">
    <!-- Mobile Menu Button -->
    <button
      class="fixed bottom-6 right-6 z-50 md:hidden w-14 h-14 bg-thsr-orange-primary text-white rounded-full shadow-lg flex items-center justify-center hover:bg-thsr-orange-hover transition-colors"
      @click="toggleMobileMenu"
    >
      <Menu v-if="!mobileMenuOpen" class="w-6 h-6" />
      <X v-else class="w-6 h-6" />
    </button>

    <!-- Mobile Overlay -->
    <div
      v-if="mobileMenuOpen"
      class="fixed inset-0 bg-black/50 z-40 md:hidden"
      @click="toggleMobileMenu"
    />

    <!-- Sidebar -->
    <aside
      :class="[
        'fixed top-0 h-screen bg-white border-r border-gray-200 flex flex-col shadow-lg z-50 transition-all duration-300',
        sidebarCollapsed ? 'w-20' : 'w-72',
        mobileMenuOpen ? 'left-0' : '-left-72 md:left-0'
      ]"
    >
      <!-- Sidebar Header -->
      <div class="bg-thsr-grey-dark px-6 py-6 flex items-center justify-between">
        <div class="flex items-center space-x-3">
          <div class="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-lg p-1 flex-shrink-0">
            <img src="@/assets/logo.jpg" alt="TPIMS Logo" class="w-full h-full object-contain" />
          </div>
          <div v-if="!sidebarCollapsed" class="transition-opacity duration-300">
            <h2 class="text-white font-black text-base">軌道電力資訊管理系統</h2>
            <p class="text-white text-sm font-bold opacity-90">TPIMS</p>
          </div>
        </div>
      </div>

      <!-- Navigation -->
      <nav class="flex-1 overflow-y-auto p-4">
        <!-- BR-02 Navigation -->
        <div class="mb-6">
          <p v-if="!sidebarCollapsed" class="px-3 py-2 text-xs font-bold text-gray-500 uppercase tracking-wider">
            專案計畫管理
          </p>
          <div class="space-y-1">
            <RouterLink
              v-for="item in navItems"
              :key="item.path"
              :to="item.path"
              :class="[
                'flex items-center gap-3 px-3 py-2 rounded-lg font-medium transition-colors',
                isActive(item.path, item.exact)
                  ? 'bg-thsr-orange-primary/10 text-thsr-orange-primary'
                  : 'text-gray-700 hover:bg-gray-100'
              ]"
              @click="mobileMenuOpen = false"
            >
              <component :is="item.icon" class="w-5 h-5 flex-shrink-0" />
              <span v-if="!sidebarCollapsed" class="text-base">{{ item.label }}</span>
            </RouterLink>
          </div>
        </div>

        <!-- Quick Links -->
        <div class="mb-6">
          <p v-if="!sidebarCollapsed" class="px-3 py-2 text-xs font-bold text-gray-500 uppercase tracking-wider">
            快速連結
          </p>
          <div class="space-y-1">
            <RouterLink
              v-for="item in quickLinks"
              :key="item.path"
              :to="item.path"
              class="flex items-center gap-3 px-3 py-2 rounded-lg font-medium text-gray-700 hover:bg-gray-100 transition-colors"
              @click="mobileMenuOpen = false"
            >
              <component :is="item.icon" class="w-5 h-5 flex-shrink-0 text-thsr-orange-primary" />
              <span v-if="!sidebarCollapsed" class="text-base">{{ item.label }}</span>
            </RouterLink>
          </div>
        </div>
      </nav>

      <!-- Collapse Button -->
      <div class="p-4 border-t border-gray-200 hidden md:block">
        <button
          @click="toggleSidebar"
          class="w-full py-3 bg-gray-100 hover:bg-gray-200 rounded-lg font-bold text-thsr-grey-mid text-sm flex items-center justify-center transition-all duration-200"
        >
          <ChevronLeft v-if="!sidebarCollapsed" class="w-5 h-5" />
          <ChevronRight v-else class="w-5 h-5" />
        </button>
      </div>
    </aside>

    <!-- Main Content -->
    <div
      :class="[
        'flex-1 transition-all duration-300',
        sidebarCollapsed ? 'md:ml-20' : 'md:ml-72'
      ]"
    >
      <!-- Top Bar -->
      <nav class="bg-white border-b border-gray-200 px-4 md:px-6 py-3 sticky top-0 z-30">
        <div class="flex items-center justify-between gap-4">
          <div class="flex items-center gap-3 flex-1 min-w-0">
            <img src="@/assets/thsr-logo.png" alt="THSR" class="h-8 hidden md:block" />
            <h1 class="text-lg md:text-xl lg:text-2xl font-black text-gray-900 truncate">
              {{ $route.meta.title || '專案計畫管理' }}
            </h1>
            <div class="hidden xl:flex items-center gap-2 bg-gray-100 px-3 py-1.5 rounded-lg flex-shrink-0">
              <span class="text-sm font-medium text-gray-700 whitespace-nowrap">{{ currentDate }}</span>
              <span class="text-sm font-medium text-gray-500">{{ currentTime }}</span>
            </div>
          </div>
          <div class="flex items-center gap-2 flex-shrink-0">
            <div class="hidden lg:flex items-center gap-2 bg-gray-100 px-3 py-1.5 rounded-full flex-shrink-0">
              <span class="text-sm font-medium text-gray-700 whitespace-nowrap">{{ appStore.userName }}</span>
              <div class="w-7 h-7 bg-thsr-grey-mid rounded-full flex items-center justify-center text-white font-bold text-sm">
                {{ appStore.userInitial }}
              </div>
            </div>
            <button class="btn-primary text-sm">登出</button>
          </div>
        </div>
      </nav>

      <!-- Page Content -->
      <main class="p-4 lg:p-6">
        <RouterView />
      </main>
    </div>
  </div>
</template>
