import type { AuditableEntity } from './common'

// Project Status Codes
export const PROJECT_STATUS_CODES = {
  NOT_STARTED: '0',
  PR_PURCHASE: '1',
  CONTRACT_EXECUTING: '2',
  BIDDING: '3',
  RFA_PROCESSING: '4',
  RFA_PREPARING: '5',
  CANCELLED: '6',
  CONTRACT_COMPLETED_ONGOING: '7',
  COMPLETED: '8',
  SELF_EXECUTING: '9'
} as const

export type ProjectStatusCode = typeof PROJECT_STATUS_CODES[keyof typeof PROJECT_STATUS_CODES]

// Project entity
export interface Project extends AuditableEntity {
  projectCode: string // e.g., TPD-2024-12-01
  name: string
  shortName: string
  description?: string
  departmentCode: string
  managerPersonnelId: string
  managerName: string
  categoryIds: number[]
  statusCode: ProjectStatusCode
  progress: number // 0-100
  isDelayed: boolean
  delayReason?: string
  startDate: string
  plannedEndDate: string
  actualEndDate?: string
  budgetCode?: string
  contractCode?: string
  remarks?: string
}

// Project creation/update DTOs
export interface CreateProjectDto {
  name: string
  shortName?: string
  description?: string
  departmentCode: string
  managerPersonnelId: string
  categoryIds: number[]
  startDate: string
  plannedEndDate: string
  remarks?: string
}

export interface UpdateProjectDto extends Partial<CreateProjectDto> {
  statusCode?: ProjectStatusCode
  progress?: number
  isDelayed?: boolean
  delayReason?: string
  budgetCode?: string
  contractCode?: string
  actualEndDate?: string
}

// Project progress record
export interface ProjectProgress {
  id: string
  projectId: string
  date: string
  statusCode: ProjectStatusCode
  progress: number
  description: string
  isDelayed: boolean
  delayReason?: string
  calendarSummary?: string
  createdBy: string
  createdAt: string
}

// Project important notice (重大計畫注意事項)
export interface ProjectNotice {
  id: string
  projectId: string
  title: string
  content: string
  startDate: string
  endDate: string
  status: 'pending' | 'in_progress' | 'completed'
  createdBy: string
  createdAt: string
  updatedAt: string
}

// Edit history record
export interface EditHistory {
  id: string
  entityType: 'project' | 'contract' | 'budget'
  entityId: string
  action: 'create' | 'update' | 'delete'
  changes: {
    field: string
    oldValue?: string
    newValue?: string
  }[]
  editorId: string
  editorName: string
  timestamp: string
}

// Project filter params
export interface ProjectFilterParams {
  keyword?: string
  statusCode?: ProjectStatusCode
  categoryId?: number
  departmentCode?: string
  isDelayed?: boolean
  startDateFrom?: string
  startDateTo?: string
  endDateFrom?: string
  endDateTo?: string
}
