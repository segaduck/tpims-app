<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { Home, ArrowLeft } from 'lucide-vue-next'
</script>

<template>
  <div class="min-h-screen bg-gray-50 flex items-center justify-center p-4">
    <div class="text-center">
      <div class="w-32 h-32 mx-auto mb-6 bg-gray-200 rounded-full flex items-center justify-center">
        <span class="text-6xl font-black text-gray-400">404</span>
      </div>
      <h1 class="text-2xl font-black text-gray-900 mb-2">找不到頁面</h1>
      <p class="text-gray-600 mb-8">您要找的頁面不存在或已被移除</p>
      <div class="flex items-center justify-center gap-4">
        <RouterLink to="/" class="btn-primary flex items-center gap-2">
          <Home class="w-5 h-5" />
          <span>回到首頁</span>
        </RouterLink>
        <button @click="$router.back()" class="btn-outline flex items-center gap-2">
          <ArrowLeft class="w-5 h-5" />
          <span>返回上頁</span>
        </button>
      </div>
    </div>
  </div>
</template>
