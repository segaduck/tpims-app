<script setup lang="ts">
import { ref, computed } from 'vue'
import { ChevronLeft, ChevronRight, Lock, Plus } from 'lucide-vue-next'

// Placeholder component - will be implemented in detail later
const currentYear = ref(2025)
const currentMonth = ref(1)

const months = computed(() => {
  return Array.from({ length: 12 }, (_, i) => ({
    month: i + 1,
    name: `${i + 1}月`,
    isLocked: i < currentMonth.value - 1,
    itemCount: Math.floor(Math.random() * 5)
  }))
})

const systemTabs = [
  { code: 'WTS', name: '工程車系統' },
  { code: 'TRM', name: '軌道系統' },
  { code: 'PMS', name: '電力系統' },
  { code: 'OCS', name: '電車線系統' }
]

const activeSystem = ref('WTS')
</script>

<template>
  <div>
    <!-- Page Header -->
    <div class="flex flex-col md:flex-row md:items-center md:justify-between mb-6 gap-4">
      <div>
        <h2 class="text-2xl font-black text-gray-900">專案行事曆</h2>
        <p class="text-gray-600 mt-1">各系統年度行事曆管理，每月1日鎖定上月資訊</p>
      </div>
    </div>

    <!-- Year Selector -->
    <div class="flex items-center justify-center gap-4 mb-6">
      <button @click="currentYear--" class="p-2 hover:bg-gray-100 rounded-lg">
        <ChevronLeft class="w-5 h-5" />
      </button>
      <span class="text-2xl font-black text-gray-900">{{ currentYear }} 年</span>
      <button @click="currentYear++" class="p-2 hover:bg-gray-100 rounded-lg">
        <ChevronRight class="w-5 h-5" />
      </button>
    </div>

    <!-- System Tabs -->
    <div class="flex flex-wrap gap-2 mb-6">
      <button
        v-for="sys in systemTabs"
        :key="sys.code"
        @click="activeSystem = sys.code"
        :class="[
          'px-4 py-2 rounded-lg font-medium transition-colors',
          activeSystem === sys.code
            ? 'bg-thsr-orange-primary text-white'
            : 'bg-white text-gray-700 hover:bg-gray-100'
        ]"
      >
        {{ sys.name }}
      </button>
    </div>

    <!-- Calendar Grid -->
    <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      <div
        v-for="m in months"
        :key="m.month"
        class="bg-white rounded-xl shadow-lg p-4 relative"
        :class="{ 'opacity-75': m.isLocked }"
      >
        <div class="flex items-center justify-between mb-3">
          <h3 class="text-lg font-black text-gray-900">{{ m.name }}</h3>
          <div class="flex items-center gap-2">
            <span v-if="m.itemCount > 0" class="px-2 py-0.5 bg-thsr-accent-blue/10 text-thsr-accent-blue text-xs font-bold rounded-full">
              {{ m.itemCount }} 項
            </span>
            <Lock v-if="m.isLocked" class="w-4 h-4 text-gray-400" />
          </div>
        </div>
        
        <div class="min-h-[100px] bg-gray-50 rounded-lg p-3">
          <p v-if="m.itemCount === 0" class="text-sm text-gray-400 text-center">尚無項目</p>
          <div v-else class="space-y-2">
            <div class="text-sm text-gray-600">• 專案進度更新</div>
            <div v-if="m.itemCount > 1" class="text-sm text-gray-600">• 設備檢修作業</div>
          </div>
        </div>

        <button
          v-if="!m.isLocked"
          class="mt-3 w-full py-2 border border-dashed border-gray-300 rounded-lg text-sm text-gray-500 hover:border-thsr-orange-primary hover:text-thsr-orange-primary flex items-center justify-center gap-1"
        >
          <Plus class="w-4 h-4" />
          新增項目
        </button>
      </div>
    </div>
  </div>
</template>
