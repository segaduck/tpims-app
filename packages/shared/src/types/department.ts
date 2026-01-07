import type { BaseEntity } from './common'

// Department entity
export interface Department extends BaseEntity {
  code: string // e.g., TPD, RMD, DSD
  name: string // e.g., TPD 軌道電力處
  fullName: string // e.g., 軌道電力處
  parentCode?: string
  sortOrder: number
  isActive: boolean
}

// THSR TPD Standard Departments
export const THSR_DEPARTMENTS = {
  TPD: { code: 'TPD', name: 'TPD 軌道電力處', fullName: '軌道電力處' },
  RMD: { code: 'RMD', name: 'RMD 車輛維修處', fullName: '車輛維修處' },
  DSD: { code: 'DSD', name: 'DSD 調度處', fullName: '調度處' },
  MMD: { code: 'MMD', name: 'MMD 維修處', fullName: '維修處' },
  OPD: { code: 'OPD', name: 'OPD 營運處', fullName: '營運處' },
  // TPD Sub-departments (課級)
  TRMN: { code: 'TRMN', name: 'TRMN 軌道北課', fullName: '軌道系統北課', parentCode: 'TPD' },
  TRMS: { code: 'TRMS', name: 'TRMS 軌道南課', fullName: '軌道系統南課', parentCode: 'TPD' },
  TRMI: { code: 'TRMI', name: 'TRMI 軌道中課', fullName: '軌道系統中課', parentCode: 'TPD' },
  TRMH: { code: 'TRMH', name: 'TRMH 軌道總課', fullName: '軌道系統總課', parentCode: 'TPD' },
  PMSN: { code: 'PMSN', name: 'PMSN 電力北課', fullName: '電力系統北課', parentCode: 'TPD' },
  PMSS: { code: 'PMSS', name: 'PMSS 電力南課', fullName: '電力系統南課', parentCode: 'TPD' },
  PMSH: { code: 'PMSH', name: 'PMSH 電力總課', fullName: '電力系統總課', parentCode: 'TPD' },
  OCSN: { code: 'OCSN', name: 'OCSN 電車線北課', fullName: '電車線系統北課', parentCode: 'TPD' },
  OCSS: { code: 'OCSS', name: 'OCSS 電車線南課', fullName: '電車線系統南課', parentCode: 'TPD' },
  OCSH: { code: 'OCSH', name: 'OCSH 電車線總課', fullName: '電車線系統總課', parentCode: 'TPD' },
  WDS: { code: 'WDS', name: 'WDS 工程車課', fullName: '工程車系統', parentCode: 'TPD' },
  WTS: { code: 'WTS', name: 'WTS 工程車操作課', fullName: '工程車操作課', parentCode: 'TPD' }
} as const

export type DepartmentCode = keyof typeof THSR_DEPARTMENTS
