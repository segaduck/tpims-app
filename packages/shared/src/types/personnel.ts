import type { BaseEntity } from './common'

// Personnel entity (from HRIS integration)
export interface Personnel extends BaseEntity {
  employeeId: string // 工號
  name: string
  departmentCode: string
  title: string // 職稱
  email: string
  extension?: string // 分機
  workLocation?: string // 工作地點
  hireDate?: string // 到職日
  isActive: boolean
}

// Personnel search/filter
export interface PersonnelFilterParams {
  keyword?: string
  departmentCode?: string
  title?: string
  isActive?: boolean
}

// Mock personnel data structure for seeding
export interface MockPersonnelData {
  employeeId: string
  name: string
  departmentCode: string
  title: string
  email: string
  extension: string
}
