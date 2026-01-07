import type { BaseEntity } from './common'

// Project Category entity
export interface ProjectCategory extends BaseEntity {
  name: string
  description?: string
  color: string // Hex color code
  sortOrder: number
  isActive: boolean
}

// Default project categories from TR-02 requirements
export const DEFAULT_PROJECT_CATEGORIES: Omit<ProjectCategory, 'id' | 'createdAt' | 'updatedAt'>[] = [
  {
    name: '年度未結延續案件',
    description: '上年度未完成結案，延續至本年度執行之專案',
    color: '#e63000',
    sortOrder: 1,
    isActive: true
  },
  {
    name: '中長期策略規劃',
    description: '公司中長期策略規劃之專案',
    color: '#00a1e6',
    sortOrder: 2,
    isActive: true
  },
  {
    name: '公司主要業務計劃',
    description: '公司年度主要業務計劃之專案',
    color: '#7cc332',
    sortOrder: 3,
    isActive: true
  },
  {
    name: 'MMD主要業務計劃',
    description: '維修處年度主要業務計劃之專案 (非例行性業務且超過500萬資產)',
    color: '#f4d00c',
    sortOrder: 4,
    isActive: true
  },
  {
    name: '產學研專案',
    description: '與學術機構或研究單位合作之專案',
    color: '#9333ea',
    sortOrder: 5,
    isActive: true
  },
  {
    name: '大修專案',
    description: '設備大修相關專案',
    color: '#736756',
    sortOrder: 6,
    isActive: true
  }
]

// Category create/update DTO
export interface CreateCategoryDto {
  name: string
  description?: string
  color: string
  sortOrder?: number
}

export interface UpdateCategoryDto extends Partial<CreateCategoryDto> {
  isActive?: boolean
}
