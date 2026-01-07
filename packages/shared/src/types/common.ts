// Common types used across the application

export interface BaseEntity {
  id: string
  createdAt: string
  updatedAt: string
}

export interface AuditableEntity extends BaseEntity {
  createdBy: string
  updatedBy: string
}

export interface PaginationParams {
  page: number
  pageSize: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

export interface PaginatedResult<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

export interface FilterParams {
  keyword?: string
  status?: string
  startDate?: string
  endDate?: string
}

export interface SelectOption {
  value: string
  label: string
  disabled?: boolean
}

export interface TreeNode<T = unknown> {
  id: string
  label: string
  children?: TreeNode<T>[]
  data?: T
}

export type ApiResponse<T> = {
  success: boolean
  data: T
  message?: string
  errors?: Record<string, string[]>
}
