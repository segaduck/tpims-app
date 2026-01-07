// Application constants

// Project status labels (Chinese)
export const PROJECT_STATUS_LABELS: Record<string, string> = {
  '0': '計劃尚未啟動',
  '1': '0.PR單請購',
  '2': '1.合約執行中',
  '3': '2.招標/審標中',
  '4': '3.RFA流程中',
  '5': '4.RFA準備中',
  '6': '5.廢標或銷案',
  '7': '6.合約已完成專案後續進行中',
  '8': '7.已結案',
  '9': '8.自辦執行中'
}

// Calendar systems
export const CALENDAR_SYSTEMS = [
  { code: 'WTS', name: '工程車系統' },
  { code: 'TRM', name: '軌道系統' },
  { code: 'PMS', name: '電力系統' },
  { code: 'OCS', name: '電車線系統' },
  { code: 'TPM', name: 'TPM系統' },
  { code: 'TRS', name: 'TRS系統' }
] as const

// Contract categories
export const CONTRACT_CATEGORIES = [
  { value: 'fixed_asset', label: '固資類' },
  { value: 'repair', label: '修繕類' },
  { value: 'labor', label: '勞務類' },
  { value: 'cleaning', label: '清潔類' }
] as const

// Budget categories
export const BUDGET_CATEGORIES = [
  { value: 'fixed_asset', label: '固資類' },
  { value: 'inventory', label: '存貨類' },
  { value: 'operating_cost', label: '營業成本' }
] as const

// Pagination defaults
export const PAGINATION_DEFAULTS = {
  PAGE_SIZE: 10,
  PAGE_SIZE_OPTIONS: [10, 20, 50, 100]
} as const

// Date formats
export const DATE_FORMATS = {
  DATE: 'yyyy/MM/dd',
  DATETIME: 'yyyy/MM/dd HH:mm',
  DATE_LONG: 'yyyy年M月d日',
  TIME: 'HH:mm'
} as const

// API endpoints (for reference)
export const API_ENDPOINTS = {
  // Projects
  PROJECTS: '/projects',
  PROJECT_CATEGORIES: '/project-categories',
  PROJECT_PROGRESS: '/project-progress',
  PROJECT_NOTICES: '/project-notices',
  
  // Personnel
  PERSONNEL: '/personnel',
  DEPARTMENTS: '/departments',
  
  // Contracts
  CONTRACTS: '/contracts',
  
  // Budgets
  BUDGETS: '/budgets',
  
  // Calendar
  CALENDAR: '/calendar',
  
  // Audit
  EDIT_HISTORY: '/edit-history'
} as const
