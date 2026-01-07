<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import { ArrowLeft, Edit, Trash2, History, FileText, Calendar, DollarSign, FileCheck } from 'lucide-vue-next'
import { apiClient } from '@/lib/api'
import { formatDate, formatDateTime, getStatusLabel, getStatusClass, getProgressColor } from '@/lib/utils'

const route = useRoute()
const projectId = route.params.id as string

interface Project {
  id: number
  projectCode: string
  name: string
  shortName: string | null
  description: string | null
  departmentCode: string
  managerName: string
  managerEmployeeId: string
  managerEmail: string
  statusCode: string
  progress: number
  isDelayed: boolean
  delayReason: string | null
  startDate: string
  plannedEndDate: string
  actualEndDate: string | null
  budgetCode: string | null
  contractCode: string | null
  remarks: string | null
  categoryNames: string[]
  createdBy: string
  updatedBy: string
  createdAt: string
  updatedAt: string
}

const loading = ref(true)
const project = ref<Project | null>(null)

async function fetchProject() {
  loading.value = true
  try {
    const response = await apiClient.get<Project>(`/projects/${projectId}`)
    if (response.success) {
      project.value = response.data
    }
  } catch (error) {
    console.error('Failed to fetch project:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchProject()
})
</script>

<template>
  <div>
    <!-- Back Link -->
    <RouterLink to="/br-02" class="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4">
      <ArrowLeft class="w-4 h-4" />
      <span>返回專案列表</span>
    </RouterLink>

    <div v-if="loading" class="bg-white rounded-xl shadow-lg p-12 text-center">
      <div class="animate-spin w-8 h-8 border-4 border-thsr-orange-primary border-t-transparent rounded-full mx-auto"></div>
      <p class="mt-4 text-gray-500">載入中...</p>
    </div>

    <template v-else-if="project">
      <!-- Header -->
      <div class="bg-white rounded-xl shadow-lg p-6 mb-6">
        <div class="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
          <div class="flex-1">
            <div class="flex items-center gap-3 mb-2">
              <span class="text-sm font-medium text-gray-500">{{ project.projectCode }}</span>
              <span :class="['status-tag', getStatusClass(project.statusCode)]">
                {{ getStatusLabel(project.statusCode) }}
              </span>
              <span v-if="project.isDelayed" class="status-tag status-delayed">進度落後</span>
            </div>
            <h1 class="text-2xl font-black text-gray-900 mb-2">{{ project.name }}</h1>
            <p v-if="project.shortName" class="text-gray-600">簡稱：{{ project.shortName }}</p>
          </div>
          <div class="flex items-center gap-2">
            <RouterLink :to="`/br-02/project/${project.id}/edit`" class="btn-primary flex items-center gap-2">
              <Edit class="w-4 h-4" />
              <span>編輯</span>
            </RouterLink>
            <button class="btn-outline flex items-center gap-2">
              <History class="w-4 h-4" />
              <span>歷史紀錄</span>
            </button>
          </div>
        </div>

        <!-- Progress -->
        <div class="mt-6 p-4 bg-gray-50 rounded-lg">
          <div class="flex items-center justify-between mb-2">
            <span class="font-bold text-gray-700">執行進度</span>
            <span 
              class="text-xl font-black"
              :style="{ color: getProgressColor(project.progress, project.isDelayed) }"
            >
              {{ project.progress }}%
            </span>
          </div>
          <div class="h-3 bg-gray-200 rounded-full overflow-hidden">
            <div 
              class="h-full rounded-full transition-all duration-500"
              :style="{ 
                width: project.progress + '%', 
                backgroundColor: getProgressColor(project.progress, project.isDelayed) 
              }"
            ></div>
          </div>
          <div v-if="project.isDelayed && project.delayReason" class="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p class="text-sm font-bold text-red-700 mb-1">進度落後原因：</p>
            <p class="text-sm text-red-600">{{ project.delayReason }}</p>
          </div>
        </div>
      </div>

      <!-- Details Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <!-- Basic Info -->
        <div class="bg-white rounded-xl shadow-lg p-6">
          <h2 class="text-lg font-black text-gray-900 mb-4 flex items-center gap-2">
            <FileText class="w-5 h-5 text-thsr-orange-primary" />
            基本資訊
          </h2>
          <dl class="space-y-4">
            <div>
              <dt class="text-sm font-medium text-gray-500">專案類別</dt>
              <dd class="mt-1">
                <span v-for="(cat, idx) in project.categoryNames" :key="idx" class="category-tag bg-gray-100 text-gray-700">
                  {{ cat }}
                </span>
              </dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500">承辦單位</dt>
              <dd class="mt-1 font-medium text-gray-900">{{ project.departmentCode }}</dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500">承辦人員</dt>
              <dd class="mt-1">
                <span class="font-medium text-gray-900">{{ project.managerName }}</span>
                <span class="text-gray-500 text-sm ml-2">({{ project.managerEmployeeId }})</span>
              </dd>
            </div>
            <div v-if="project.description">
              <dt class="text-sm font-medium text-gray-500">專案說明</dt>
              <dd class="mt-1 text-gray-700 whitespace-pre-wrap">{{ project.description }}</dd>
            </div>
            <div v-if="project.remarks">
              <dt class="text-sm font-medium text-gray-500">備註</dt>
              <dd class="mt-1 text-gray-700">{{ project.remarks }}</dd>
            </div>
          </dl>
        </div>

        <!-- Timeline -->
        <div class="bg-white rounded-xl shadow-lg p-6">
          <h2 class="text-lg font-black text-gray-900 mb-4 flex items-center gap-2">
            <Calendar class="w-5 h-5 text-thsr-orange-primary" />
            專案時程
          </h2>
          <dl class="space-y-4">
            <div class="flex justify-between items-center">
              <dt class="text-sm font-medium text-gray-500">開始日期</dt>
              <dd class="font-medium text-gray-900">{{ formatDate(project.startDate) }}</dd>
            </div>
            <div class="flex justify-between items-center">
              <dt class="text-sm font-medium text-gray-500">預計完成日期</dt>
              <dd class="font-medium text-gray-900">{{ formatDate(project.plannedEndDate) }}</dd>
            </div>
            <div v-if="project.actualEndDate" class="flex justify-between items-center">
              <dt class="text-sm font-medium text-gray-500">實際完成日期</dt>
              <dd class="font-medium text-green-600">{{ formatDate(project.actualEndDate) }}</dd>
            </div>
            <div class="border-t pt-4">
              <dt class="text-sm font-medium text-gray-500">建立時間</dt>
              <dd class="mt-1 text-sm text-gray-600">
                {{ formatDateTime(project.createdAt) }} 由 {{ project.createdBy }} 建立
              </dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500">最後更新</dt>
              <dd class="mt-1 text-sm text-gray-600">
                {{ formatDateTime(project.updatedAt) }} 由 {{ project.updatedBy }} 更新
              </dd>
            </div>
          </dl>
        </div>

        <!-- Budget -->
        <div class="bg-white rounded-xl shadow-lg p-6">
          <h2 class="text-lg font-black text-gray-900 mb-4 flex items-center gap-2">
            <DollarSign class="w-5 h-5 text-thsr-orange-primary" />
            預算執行
          </h2>
          <div v-if="project.budgetCode" class="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p class="font-medium text-blue-700">預算代碼：{{ project.budgetCode }}</p>
            <p class="text-sm text-blue-600 mt-1">點擊查看預算執行明細</p>
          </div>
          <div v-else class="p-4 bg-gray-50 border border-gray-200 rounded-lg text-center text-gray-500">
            尚未關聯預算代碼
          </div>
        </div>

        <!-- Contract -->
        <div class="bg-white rounded-xl shadow-lg p-6">
          <h2 class="text-lg font-black text-gray-900 mb-4 flex items-center gap-2">
            <FileCheck class="w-5 h-5 text-thsr-orange-primary" />
            合約執行
          </h2>
          <div v-if="project.contractCode" class="p-4 bg-green-50 border border-green-200 rounded-lg">
            <p class="font-medium text-green-700">合約編號：{{ project.contractCode }}</p>
            <p class="text-sm text-green-600 mt-1">點擊查看合約執行明細</p>
          </div>
          <div v-else class="p-4 bg-gray-50 border border-gray-200 rounded-lg text-center text-gray-500">
            尚未關聯合約編號
          </div>
        </div>
      </div>
    </template>

    <div v-else class="bg-white rounded-xl shadow-lg p-12 text-center">
      <p class="text-gray-500">找不到專案資料</p>
      <RouterLink to="/br-02" class="btn-primary mt-4 inline-block">返回專案列表</RouterLink>
    </div>
  </div>
</template>
