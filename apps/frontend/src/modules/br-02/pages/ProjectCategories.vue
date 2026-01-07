<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { Plus, Edit, Trash2, FolderTree } from 'lucide-vue-next'

// Placeholder component - will be implemented in detail later
const categories = ref([
  { id: 1, name: '年度未結延續案件', color: '#e63000', projectCount: 3 },
  { id: 2, name: '中長期策略規劃', color: '#00a1e6', projectCount: 6 },
  { id: 3, name: '公司主要業務計劃', color: '#7cc332', projectCount: 8 },
  { id: 4, name: 'MMD主要業務計劃', color: '#f4d00c', projectCount: 2 },
  { id: 5, name: '產學研專案', color: '#9333ea', projectCount: 1 },
  { id: 6, name: '大修專案', color: '#736756', projectCount: 3 }
])
</script>

<template>
  <div>
    <!-- Page Header -->
    <div class="flex flex-col md:flex-row md:items-center md:justify-between mb-6 gap-4">
      <div>
        <h2 class="text-2xl font-black text-gray-900">專案類別管理</h2>
        <p class="text-gray-600 mt-1">管理專案分類，可新增、編輯或刪除類別</p>
      </div>
      <button class="btn-primary flex items-center gap-2 px-4 py-2.5">
        <Plus class="w-5 h-5" />
        <span>新增類別</span>
      </button>
    </div>

    <!-- Categories Grid -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <div 
        v-for="cat in categories" 
        :key="cat.id"
        class="bg-white rounded-xl shadow-lg p-6 border-l-4"
        :style="{ borderLeftColor: cat.color }"
      >
        <div class="flex items-start justify-between">
          <div class="flex items-center gap-3">
            <div 
              class="w-10 h-10 rounded-lg flex items-center justify-center"
              :style="{ backgroundColor: cat.color + '20' }"
            >
              <FolderTree class="w-5 h-5" :style="{ color: cat.color }" />
            </div>
            <div>
              <h3 class="font-bold text-gray-900">{{ cat.name }}</h3>
              <p class="text-sm text-gray-500">{{ cat.projectCount }} 個專案</p>
            </div>
          </div>
          <div class="flex items-center gap-1">
            <button class="p-1.5 text-gray-400 hover:text-thsr-orange-primary hover:bg-orange-50 rounded-lg">
              <Edit class="w-4 h-4" />
            </button>
            <button class="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg">
              <Trash2 class="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
