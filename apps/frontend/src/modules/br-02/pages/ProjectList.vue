<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { 
  Plus, Search, Filter, Download, Eye, Edit, Trash2, History, 
  BarChart3, ExternalLink, Info, X, ChevronLeft, ChevronRight
} from 'lucide-vue-next'
import { apiClient } from '@/lib/api'
import { 
  formatDate, getStatusLabel, getStatusClass, getStatusDotClass, 
  getProgressColor, cn 
} from '@/lib/utils'
import { PROJECT_STATUS_LABELS, PAGINATION_DEFAULTS } from '@tpims/shared'

// Types
interface Project {
  id: number
  projectCode: string
  name: string
  shortName: string | null
  departmentCode: string
  managerName: string
  statusCode: string
  progress: number
  isDelayed: boolean
  plannedEndDate: string
  categoryIds: number[]
  categoryNames: string[]
}

interface Category {
  id: number
  name: string
  color: string
}

interface Department {
  code: string
  name: string
}

// State
const loading = ref(false)
const projects = ref<Project[]>([])
const categories = ref<Category[]>([])
const departments = ref<Department[]>([])

// Filters
const filters = ref({
  keyword: '',
  statusCode: '',
  categoryId: '',
  departmentCode: ''
})

// Pagination
const currentPage = ref(1)
const pageSize = ref(PAGINATION_DEFAULTS.PAGE_SIZE)
const total = ref(0)

// Modals
const showExportMenu = ref(false)
const showDeleteModal = ref(false)
const projectToDelete = ref<Project | null>(null)

// Computed
const totalPages = computed(() => Math.ceil(total.value / pageSize.value))

const stats = computed(() => ({
  total: total.value,
  inProgress: projects.value.filter(p => !['0', '8', '6'].includes(p.statusCode)).length,
  completed: projects.value.filter(p => p.statusCode === '8').length,
  delayed: projects.value.filter(p => p.isDelayed).length
}))

const statusOptions = computed(() => 
  Object.entries(PROJECT_STATUS_LABELS).map(([value, label]) => ({ value, label }))
)

// Methods
async function fetchProjects() {
  loading.value = true
  try {
    const response = await apiClient.get<{
      items: Project[]
      total: number
      page: number
      pageSize: number
    }>('/projects', {
      params: {
        ...filters.value,
        page: currentPage.value,
        pageSize: pageSize.value
      }
    })
    
    if (response.success) {
      projects.value = response.data.items
      total.value = response.data.total
    }
  } catch (error) {
    console.error('Failed to fetch projects:', error)
  } finally {
    loading.value = false
  }
}

async function fetchCategories() {
  try {
    const response = await apiClient.get<Category[]>('/categories')
    if (response.success) {
      categories.value = response.data
    }
  } catch (error) {
    console.error('Failed to fetch categories:', error)
  }
}

async function fetchDepartments() {
  try {
    const response = await apiClient.get<Department[]>('/departments')
    if (response.success) {
      departments.value = response.data
    }
  } catch (error) {
    console.error('Failed to fetch departments:', error)
  }
}

function clearFilters() {
  filters.value = {
    keyword: '',
    statusCode: '',
    categoryId: '',
    departmentCode: ''
  }
  currentPage.value = 1
  fetchProjects()
}

function confirmDelete(project: Project) {
  projectToDelete.value = project
  showDeleteModal.value = true
}

async function deleteProject() {
  if (!projectToDelete.value) return
  
  try {
    await apiClient.delete(`/projects/${projectToDelete.value.id}`)
    showDeleteModal.value = false
    projectToDelete.value = null
    fetchProjects()
  } catch (error) {
    console.error('Failed to delete project:', error)
  }
}

function getCategoryColor(categoryId: number): string {
  const cat = categories.value.find(c => c.id === categoryId)
  return cat?.color || '#736756'
}

function openPowerBI() {
  alert('正在開啟 POWER BI 專案執行儀表板...\n\n(此為模擬功能)')
}

// Lifecycle
onMounted(() => {
  fetchProjects()
  fetchCategories()
  fetchDepartments()
})
</script>

<template>
  <div>
    <!-- Page Header -->
    <div class="flex flex-col md:flex-row md:items-center md:justify-between mb-6 gap-4">
      <div>
        <h2 class="text-2xl font-black text-gray-900">專案總覽</h2>
        <p class="text-gray-600 mt-1">管理所有專案計畫、追蹤進度與執行狀態</p>
      </div>
      <RouterLink to="/br-02/project/new" class="btn-primary flex items-center gap-2 px-4 py-2.5">
        <Plus class="w-5 h-5" />
        <span>新增專案</span>
      </RouterLink>
    </div>

    <!-- POWER BI Banner -->
    <div class="bg-gradient-to-r from-yellow-400 to-amber-500 rounded-xl shadow-lg p-4 mb-6">
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div class="flex items-center gap-3">
          <div class="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow">
            <BarChart3 class="w-7 h-7 text-amber-500" />
          </div>
          <div>
            <h3 class="text-white font-black text-lg">POWER BI 專案執行儀表板</h3>
            <p class="text-white text-sm opacity-90">即時監控專案執行狀況、預算使用率與進度趨勢</p>
          </div>
        </div>
        <div class="flex items-center gap-2">
          <button @click="openPowerBI" class="px-4 py-2 bg-white text-amber-500 rounded-lg font-bold hover:bg-gray-100 flex items-center gap-2 shadow">
            <ExternalLink class="w-4 h-4" />
            開啟儀表板
          </button>
        </div>
      </div>
    </div>

    <!-- Stats Cards -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <div class="stat-card border-l-thsr-accent-blue">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-gray-500 text-sm font-medium">總專案數</p>
            <p class="text-3xl font-black text-gray-900 mt-1">{{ stats.total }}</p>
          </div>
        </div>
      </div>
      <div class="stat-card border-l-thsr-accent-green">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-gray-500 text-sm font-medium">進行中</p>
            <p class="text-3xl font-black text-thsr-accent-green mt-1">{{ stats.inProgress }}</p>
          </div>
        </div>
      </div>
      <div class="stat-card border-l-thsr-grey-mid">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-gray-500 text-sm font-medium">已完成</p>
            <p class="text-3xl font-black text-thsr-grey-mid mt-1">{{ stats.completed }}</p>
          </div>
        </div>
      </div>
      <div class="stat-card border-l-thsr-accent-red">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-gray-500 text-sm font-medium">進度落後</p>
            <p class="text-3xl font-black text-thsr-accent-red mt-1">{{ stats.delayed }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Filters -->
    <div class="bg-white rounded-xl shadow-lg p-4 mb-6">
      <div class="flex flex-col lg:flex-row lg:items-center gap-4">
        <div class="flex-1">
          <label class="block text-sm font-bold text-gray-700 mb-1">執行狀態</label>
          <select v-model="filters.statusCode" @change="fetchProjects" class="w-full border border-gray-300 rounded-lg px-3 py-2 input-focus">
            <option value="">全部狀態</option>
            <option v-for="opt in statusOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
          </select>
        </div>
        <div class="flex-1">
          <label class="block text-sm font-bold text-gray-700 mb-1">專案類別</label>
          <select v-model="filters.categoryId" @change="fetchProjects" class="w-full border border-gray-300 rounded-lg px-3 py-2 input-focus">
            <option value="">全部類別</option>
            <option v-for="cat in categories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
          </select>
        </div>
        <div class="flex-1">
          <label class="block text-sm font-bold text-gray-700 mb-1">承辦單位</label>
          <select v-model="filters.departmentCode" @change="fetchProjects" class="w-full border border-gray-300 rounded-lg px-3 py-2 input-focus">
            <option value="">全部單位</option>
            <option v-for="dept in departments" :key="dept.code" :value="dept.code">{{ dept.name }}</option>
          </select>
        </div>
        <div class="flex-1 lg:flex-[2]">
          <label class="block text-sm font-bold text-gray-700 mb-1">關鍵字搜尋</label>
          <div class="relative">
            <input 
              type="text" 
              v-model="filters.keyword" 
              @keyup.enter="fetchProjects"
              placeholder="輸入專案名稱或編號..." 
              class="w-full border border-gray-300 rounded-lg px-3 py-2 pl-10 input-focus"
            />
            <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          </div>
        </div>
        <div class="flex items-end gap-2">
          <button @click="clearFilters" class="btn-outline">清除篩選</button>
          <button class="px-4 py-2 bg-thsr-accent-green text-white rounded-lg font-medium hover:bg-green-600 flex items-center gap-2">
            <Download class="w-5 h-5" />
            匯出
          </button>
        </div>
      </div>
    </div>

    <!-- Projects Table -->
    <div class="bg-white rounded-xl shadow-lg overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full">
          <thead class="bg-gray-50 border-b border-gray-200">
            <tr>
              <th class="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">專案編號</th>
              <th class="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">專案名稱</th>
              <th class="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">類別</th>
              <th class="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">執行狀態</th>
              <th class="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">進度</th>
              <th class="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">承辦人</th>
              <th class="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">預計完成</th>
              <th class="px-4 py-3 text-center text-xs font-bold text-gray-600 uppercase tracking-wider">操作</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-200">
            <tr 
              v-for="project in projects" 
              :key="project.id"
              :class="['table-row-hover cursor-pointer', { 'bg-red-50': project.isDelayed }]"
            >
              <td class="px-4 py-3 text-sm font-medium text-gray-900">{{ project.projectCode }}</td>
              <td class="px-4 py-3">
                <div class="text-sm font-bold text-gray-900">{{ project.name }}</div>
                <div v-if="project.shortName" class="text-xs text-gray-500 mt-0.5">{{ project.shortName }}</div>
              </td>
              <td class="px-4 py-3">
                <div class="flex flex-wrap">
                  <span 
                    v-for="(catName, idx) in project.categoryNames" 
                    :key="idx"
                    class="category-tag"
                    :style="{ 
                      backgroundColor: getCategoryColor(project.categoryIds[idx]!) + '20', 
                      color: getCategoryColor(project.categoryIds[idx]!) 
                    }"
                  >
                    {{ catName }}
                  </span>
                </div>
              </td>
              <td class="px-4 py-3">
                <span :class="['status-tag', getStatusClass(project.statusCode)]">
                  <span class="w-2 h-2 rounded-full" :class="getStatusDotClass(project.statusCode)"></span>
                  {{ getStatusLabel(project.statusCode) }}
                </span>
              </td>
              <td class="px-4 py-3">
                <div class="flex items-center gap-2">
                  <div class="w-20 progress-bar">
                    <div 
                      class="progress-fill" 
                      :style="{ 
                        width: project.progress + '%', 
                        backgroundColor: getProgressColor(project.progress, project.isDelayed) 
                      }"
                    ></div>
                  </div>
                  <span 
                    class="text-sm font-bold"
                    :style="{ color: getProgressColor(project.progress, project.isDelayed) }"
                  >
                    {{ project.progress }}%
                  </span>
                </div>
              </td>
              <td class="px-4 py-3 text-sm text-gray-700">{{ project.managerName }}</td>
              <td class="px-4 py-3 text-sm text-gray-700">{{ formatDate(project.plannedEndDate) }}</td>
              <td class="px-4 py-3">
                <div class="flex items-center justify-center gap-1">
                  <RouterLink 
                    :to="`/br-02/project/${project.id}`" 
                    class="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg"
                    title="檢視詳情"
                  >
                    <Eye class="w-5 h-5" />
                  </RouterLink>
                  <RouterLink 
                    :to="`/br-02/project/${project.id}/edit`" 
                    class="p-1.5 text-thsr-orange-primary hover:bg-orange-50 rounded-lg"
                    title="編輯"
                  >
                    <Edit class="w-5 h-5" />
                  </RouterLink>
                  <button 
                    @click.stop="confirmDelete(project)"
                    class="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"
                    title="刪除"
                  >
                    <Trash2 class="w-5 h-5" />
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="projects.length === 0 && !loading">
              <td colspan="8" class="px-4 py-12 text-center text-gray-500">
                <p class="font-medium">找不到符合條件的專案</p>
                <p class="text-sm mt-1">請調整篩選條件後再試</p>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div class="px-4 py-3 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div class="text-sm text-gray-600">
          顯示 {{ ((currentPage - 1) * pageSize) + 1 }} - {{ Math.min(currentPage * pageSize, total) }} 筆，共 {{ total }} 筆
        </div>
        <div class="flex items-center gap-2">
          <button 
            @click="currentPage--; fetchProjects()" 
            :disabled="currentPage === 1"
            class="px-3 py-1.5 border rounded-lg text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
          >
            <ChevronLeft class="w-4 h-4" />
          </button>
          <span class="text-sm text-gray-700">{{ currentPage }} / {{ totalPages }}</span>
          <button 
            @click="currentPage++; fetchProjects()" 
            :disabled="currentPage === totalPages"
            class="px-3 py-1.5 border rounded-lg text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
          >
            <ChevronRight class="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <div v-if="showDeleteModal" class="modal-overlay" @click.self="showDeleteModal = false">
      <div class="modal-content p-6 w-full max-w-md">
        <div class="flex items-center justify-center mb-4">
          <div class="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
            <Trash2 class="w-8 h-8 text-red-500" />
          </div>
        </div>
        <h3 class="text-xl font-black text-gray-900 text-center mb-2">確認刪除專案</h3>
        <p class="text-gray-600 text-center mb-4">
          您確定要刪除專案「<span class="font-bold text-gray-900">{{ projectToDelete?.name }}</span>」嗎？
        </p>
        <p class="text-sm text-red-600 bg-red-50 p-3 rounded-lg mb-6 text-center">
          此操作無法復原，專案相關的所有資料將被永久刪除。
        </p>
        <div class="flex justify-center gap-3">
          <button @click="showDeleteModal = false" class="btn-outline px-6 py-2">取消</button>
          <button @click="deleteProject" class="px-6 py-2 bg-red-500 text-white rounded-lg font-bold hover:bg-red-600">
            確認刪除
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
