/**
 * TPIMS Database Seed Script
 * Populates the database with realistic THSR data based on TR-02 requirements
 */

import { initDatabase, getDatabase, execute, transaction } from './index.js'

async function seed() {
  console.log('Starting database seed...')
  
  await initDatabase()
  const db = getDatabase()
  
  transaction(() => {
    // Clear existing data
    console.log('Clearing existing data...')
    db.exec(`
      DELETE FROM EditHistory;
      DELETE FROM ProjectProgress;
      DELETE FROM ProjectNotices;
      DELETE FROM ProjectCategoryMapping;
      DELETE FROM CalendarItems;
      DELETE FROM ContractProgress;
      DELETE FROM Contracts;
      DELETE FROM Budgets;
      DELETE FROM Projects;
      DELETE FROM Personnel;
      DELETE FROM ProjectCategories;
      DELETE FROM SystemParameters;
      DELETE FROM Departments;
    `)

    // Seed Departments
    console.log('Seeding departments...')
    const departments = [
      // 處級
      { code: 'TPD', name: 'TPD 軌道電力處', fullName: '軌道電力處', parentCode: null, sortOrder: 1 },
      { code: 'RMD', name: 'RMD 車輛維修處', fullName: '車輛維修處', parentCode: null, sortOrder: 2 },
      { code: 'DSD', name: 'DSD 調度處', fullName: '調度處', parentCode: null, sortOrder: 3 },
      { code: 'MMD', name: 'MMD 維修處', fullName: '維修處', parentCode: null, sortOrder: 4 },
      { code: 'OPD', name: 'OPD 營運處', fullName: '營運處', parentCode: null, sortOrder: 5 },
      // TPD 課級
      { code: 'TRMN', name: 'TRMN 軌道北課', fullName: '軌道系統北課', parentCode: 'TPD', sortOrder: 10 },
      { code: 'TRMS', name: 'TRMS 軌道南課', fullName: '軌道系統南課', parentCode: 'TPD', sortOrder: 11 },
      { code: 'TRMI', name: 'TRMI 軌道中課', fullName: '軌道系統中課', parentCode: 'TPD', sortOrder: 12 },
      { code: 'TRMH', name: 'TRMH 軌道總課', fullName: '軌道系統總課', parentCode: 'TPD', sortOrder: 13 },
      { code: 'PMSN', name: 'PMSN 電力北課', fullName: '電力系統北課', parentCode: 'TPD', sortOrder: 20 },
      { code: 'PMSS', name: 'PMSS 電力南課', fullName: '電力系統南課', parentCode: 'TPD', sortOrder: 21 },
      { code: 'PMSH', name: 'PMSH 電力總課', fullName: '電力系統總課', parentCode: 'TPD', sortOrder: 22 },
      { code: 'OCSN', name: 'OCSN 電車線北課', fullName: '電車線系統北課', parentCode: 'TPD', sortOrder: 30 },
      { code: 'OCSS', name: 'OCSS 電車線南課', fullName: '電車線系統南課', parentCode: 'TPD', sortOrder: 31 },
      { code: 'OCSH', name: 'OCSH 電車線總課', fullName: '電車線系統總課', parentCode: 'TPD', sortOrder: 32 },
      { code: 'WDS', name: 'WDS 工程車課', fullName: '工程車系統', parentCode: 'TPD', sortOrder: 40 },
      { code: 'WTS', name: 'WTS 工程車操作課', fullName: '工程車操作課', parentCode: 'TPD', sortOrder: 41 }
    ]

    const insertDept = db.prepare(`
      INSERT INTO Departments (Code, Name, FullName, ParentCode, SortOrder, IsActive)
      VALUES (?, ?, ?, ?, ?, 1)
    `)
    
    for (const dept of departments) {
      insertDept.run(dept.code, dept.name, dept.fullName, dept.parentCode, dept.sortOrder)
    }

    // Seed Personnel (realistic THSR names)
    console.log('Seeding personnel...')
    const personnel = [
      // TPD
      { employeeId: 'E2019001', name: '沈煒敦', dept: 'TPD', title: '專案經理', email: 'shen.wd@thsrc.com.tw', ext: '2101' },
      { employeeId: 'E2018002', name: '王志明', dept: 'TPD', title: '資深工程師', email: 'wang.zm@thsrc.com.tw', ext: '2102' },
      { employeeId: 'E2020003', name: '李建國', dept: 'TPD', title: '專案經理', email: 'lee.jg@thsrc.com.tw', ext: '2103' },
      { employeeId: 'E2017004', name: '黃志偉', dept: 'TPD', title: '高級工程師', email: 'huang.zw@thsrc.com.tw', ext: '2104' },
      { employeeId: 'E2021005', name: '張志明', dept: 'TPD', title: '工程師', email: 'chang.zm@thsrc.com.tw', ext: '2105' },
      { employeeId: 'E2016006', name: '鄭文凱', dept: 'TPD', title: '高級工程師', email: 'cheng.wk@thsrc.com.tw', ext: '2106' },
      // RMD
      { employeeId: 'E2018007', name: '田勝中', dept: 'RMD', title: '專案經理', email: 'tien.sc@thsrc.com.tw', ext: '3101' },
      { employeeId: 'E2019008', name: '陳慶全', dept: 'RMD', title: '資深工程師', email: 'chen.cq@thsrc.com.tw', ext: '3102' },
      { employeeId: 'E2020009', name: '林俊宏', dept: 'RMD', title: '工程師', email: 'lin.jh@thsrc.com.tw', ext: '3103' },
      // MMD
      { employeeId: 'E2017010', name: '吳政宏', dept: 'MMD', title: '專案經理', email: 'wu.zh@thsrc.com.tw', ext: '4101' },
      { employeeId: 'E2019011', name: '陳信宏', dept: 'MMD', title: '高級工程師', email: 'chen.xh@thsrc.com.tw', ext: '4102' },
      // DSD
      { employeeId: 'E2018012', name: '許志豪', dept: 'DSD', title: '專案經理', email: 'hsu.zh@thsrc.com.tw', ext: '5101' },
      { employeeId: 'E2020013', name: '余峰聖', dept: 'DSD', title: '工程師', email: 'yu.fs@thsrc.com.tw', ext: '5102' },
      // OPD
      { employeeId: 'E2019014', name: '許淑芬', dept: 'OPD', title: '專案經理', email: 'hsu.sf@thsrc.com.tw', ext: '6101' }
    ]

    const insertPerson = db.prepare(`
      INSERT INTO Personnel (EmployeeId, Name, DepartmentCode, Title, Email, Extension, IsActive)
      VALUES (?, ?, ?, ?, ?, ?, 1)
    `)
    
    for (const p of personnel) {
      insertPerson.run(p.employeeId, p.name, p.dept, p.title, p.email, p.ext)
    }

    // Seed Project Categories
    console.log('Seeding project categories...')
    const categories = [
      { name: '年度未結延續案件', description: '上年度未完成結案，延續至本年度執行之專案', color: '#e63000', sortOrder: 1 },
      { name: '中長期策略規劃', description: '公司中長期策略規劃之專案', color: '#00a1e6', sortOrder: 2 },
      { name: '公司主要業務計劃', description: '公司年度主要業務計劃之專案', color: '#7cc332', sortOrder: 3 },
      { name: 'MMD主要業務計劃', description: '維修處年度主要業務計劃 (非例行性業務且超過500萬資產)', color: '#f4d00c', sortOrder: 4 },
      { name: '產學研專案', description: '與學術機構或研究單位合作之專案', color: '#9333ea', sortOrder: 5 },
      { name: '大修專案', description: '設備大修相關專案', color: '#736756', sortOrder: 6 }
    ]

    const insertCat = db.prepare(`
      INSERT INTO ProjectCategories (Name, Description, Color, SortOrder, IsActive)
      VALUES (?, ?, ?, ?, 1)
    `)
    
    for (const cat of categories) {
      insertCat.run(cat.name, cat.description, cat.color, cat.sortOrder)
    }

    // Seed Projects (from TR-02 維修處重大專案進度追蹤表)
    console.log('Seeding projects...')
    const projects = [
      {
        code: 'TPD-2019-07-01',
        name: '軌道智能化巡檢機車設計開發與購置案-第二階段 (災害復舊案件)',
        shortName: '智能巡檢車',
        description: '開發智能化巡檢機車，提升軌道檢測效率。第二階段著重於系統整合與現場測試。',
        dept: 'TPD',
        managerId: 1, // 沈煒敦
        status: '2',
        progress: 85,
        isDelayed: 0,
        startDate: '2019-07-01',
        endDate: '2025-02-28',
        categories: [2, 3] // 中長期策略規劃, 公司主要業務計劃
      },
      {
        code: 'RMD-2020-01-01',
        name: '列車維修記錄資訊化系統建置',
        shortName: '維修資訊化',
        description: '建置列車維修記錄資訊化系統，實現維修流程數位化。合約編號：E7-20-004標【列車維修紀錄資訊化系統開發】',
        dept: 'RMD',
        managerId: 7, // 田勝中
        status: '2',
        progress: 72,
        isDelayed: 1,
        delayReason: 'MS2功能模組開發階段延遲，部分需求變更需重新評估',
        startDate: '2020-01-01',
        endDate: '2025-05-31',
        categories: [3] // 公司主要業務計劃
      },
      {
        code: 'RMD-2021-01-01',
        name: '700T列車7GI定更件更新案',
        shortName: '7GI更新',
        description: '700T列車第7次大修定期更換件更新。ATC設備(BOU&BGU)及空調設備(ACCRP)更新。',
        dept: 'RMD',
        managerId: 8, // 陳慶全
        status: '0',
        progress: 0,
        isDelayed: 0,
        startDate: '2021-05-01',
        endDate: '2026-12-31',
        categories: [1, 6] // 年度未結延續案件, 大修專案
      },
      {
        code: 'DSD-2020-12-01',
        name: '烏日基地/台中車站/嘉義車站/台南車站建物能源管理系統升級案',
        shortName: '能源管理升級',
        description: '烏日基地、台中車站、嘉義車站、台南車站建物能源管理系統升級。非例行性業務且超過500萬資產之案件。',
        dept: 'DSD',
        managerId: 13, // 余峰聖
        status: '2',
        progress: 60,
        isDelayed: 0,
        startDate: '2020-12-01',
        endDate: '2025-11-30',
        categories: [4] // MMD主要業務計劃
      },
      {
        code: 'TPD-2024-11-01',
        name: '軌道電力監控系統升級專案 (TPIMS)',
        shortName: 'TPIMS升級',
        description: '全面升級軌道電力監控系統，導入維修資訊管理平台及POWER BI視覺化分析，為智慧化管理平台前期發展系統。',
        dept: 'TPD',
        managerId: 2, // 王志明
        status: '2',
        progress: 35,
        isDelayed: 0,
        startDate: '2024-11-01',
        endDate: '2025-06-30',
        categories: [2, 4] // 中長期策略規劃, MMD主要業務計劃
      },
      {
        code: 'TPD-2024-12-01',
        name: '變電站設備汰換計畫',
        shortName: '變電站汰換',
        description: '汰換老舊變電站設備，提升供電穩定性。涵蓋北部、中部、南部重要變電站。',
        dept: 'TPD',
        managerId: 3, // 李建國
        status: '1',
        progress: 15,
        isDelayed: 0,
        startDate: '2024-12-01',
        endDate: '2026-02-28',
        categories: [3, 6] // 公司主要業務計劃, 大修專案
      },
      {
        code: 'TPD-2024-12-15',
        name: '電力系統數位化轉型專案',
        shortName: '電力數位化',
        description: '導入AI預測維護系統，降低設備故障率。整合TPMMS、TRMMS、OCMMS三系統資料。',
        dept: 'TPD',
        managerId: 5, // 張志明
        status: '0',
        progress: 0,
        isDelayed: 0,
        startDate: '2024-12-15',
        endDate: '2026-06-30',
        categories: [2] // 中長期策略規劃
      },
      {
        code: 'MMD-2024-01-01',
        name: '工程列車駕駛模擬機建置',
        shortName: '駕駛模擬機',
        description: '建置工程列車駕駛模擬訓練系統，提升駕駛員培訓效率與安全性。',
        dept: 'MMD',
        managerId: 10, // 吳政宏
        status: '2',
        progress: 60,
        isDelayed: 0,
        startDate: '2024-01-01',
        endDate: '2025-03-31',
        categories: [3, 5] // 公司主要業務計劃, 產學研專案
      },
      {
        code: 'TPD-2024-03-01',
        name: 'TASCS系統建置專案',
        shortName: 'TASCS',
        description: '建置列車自動控制系統 (Train Automatic Supervision & Control System)，提升行車安全。',
        dept: 'TPD',
        managerId: 4, // 黃志偉
        status: '2',
        progress: 45,
        isDelayed: 1,
        delayReason: '廠商交付設備延遲，影響系統整合進度',
        startDate: '2024-03-01',
        endDate: '2025-09-30',
        categories: [2, 3] // 中長期策略規劃, 公司主要業務計劃
      },
      {
        code: 'DSD-2024-06-01',
        name: '調度中心系統更新案',
        shortName: '調度更新',
        description: '更新調度中心核心系統，提升運轉效率與調度精準度。',
        dept: 'DSD',
        managerId: 12, // 許志豪
        status: '2',
        progress: 55,
        isDelayed: 0,
        startDate: '2024-06-01',
        endDate: '2025-06-30',
        categories: [3] // 公司主要業務計劃
      },
      {
        code: 'TPD-2023-01-01',
        name: '左營基地新增第二檢修廠專案',
        shortName: '左營二廠',
        description: '新增左營基地第二檢修廠房，擴充維修能量。',
        dept: 'TPD',
        managerId: 6, // 鄭文凱
        status: '2',
        progress: 78,
        isDelayed: 0,
        startDate: '2023-01-01',
        endDate: '2025-12-31',
        categories: [2, 3] // 中長期策略規劃, 公司主要業務計劃
      },
      {
        code: 'OPD-2024-01-01',
        name: 'ISO14001環境管理系統維護',
        shortName: 'ISO14001',
        description: 'ISO14001環境管理系統年度維護與稽核，確保環境管理符合國際標準。',
        dept: 'OPD',
        managerId: 14, // 許淑芬
        status: '8',
        progress: 100,
        isDelayed: 0,
        startDate: '2024-01-01',
        endDate: '2024-12-31',
        categories: [3] // 公司主要業務計劃
      },
      {
        code: 'MMD-2024-07-01',
        name: '第二階段國造工程車擴充採購案',
        shortName: '國造工程車',
        description: '第二階段國造工程車擴充採購，提升維護作業能量。',
        dept: 'MMD',
        managerId: 11, // 陳信宏
        status: '3',
        progress: 25,
        isDelayed: 0,
        startDate: '2024-07-01',
        endDate: '2026-12-31',
        categories: [2, 3] // 中長期策略規劃, 公司主要業務計劃
      }
    ]

    const insertProject = db.prepare(`
      INSERT INTO Projects (
        ProjectCode, Name, ShortName, Description, DepartmentCode, 
        ManagerPersonnelId, StatusCode, Progress, IsDelayed, DelayReason,
        StartDate, PlannedEndDate, CreatedBy, UpdatedBy
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '系統管理員', '系統管理員')
    `)

    const insertProjCat = db.prepare(`
      INSERT INTO ProjectCategoryMapping (ProjectId, CategoryId) VALUES (?, ?)
    `)

    for (const proj of projects) {
      const result = insertProject.run(
        proj.code, proj.name, proj.shortName, proj.description, proj.dept,
        proj.managerId, proj.status, proj.progress, proj.isDelayed, 
        proj.delayReason || null, proj.startDate, proj.endDate
      )
      
      const projectId = result.lastInsertRowid
      for (const catId of proj.categories) {
        insertProjCat.run(projectId, catId)
      }
    }

    // Seed System Parameters
    console.log('Seeding system parameters...')
    const params = [
      { category: 'contract', key: 'expiry_warning_months', value: '6', description: '合約到期提醒月數', dataType: 'number' },
      { category: 'calendar', key: 'lock_day', value: '1', description: '每月行事曆鎖定日', dataType: 'number' },
      { category: 'export', key: 'max_rows', value: '10000', description: '最大匯出筆數', dataType: 'number' },
      { category: 'powerbi', key: 'sync_time', value: '02:00', description: 'POWER BI 資料同步時間', dataType: 'string' },
      { category: 'notification', key: 'email_enabled', value: 'true', description: '啟用Email通知', dataType: 'boolean' }
    ]

    const insertParam = db.prepare(`
      INSERT INTO SystemParameters (Category, Key, Value, Description, DataType)
      VALUES (?, ?, ?, ?, ?)
    `)

    for (const param of params) {
      insertParam.run(param.category, param.key, param.value, param.description, param.dataType)
    }

    console.log('Database seeding completed!')
  })
}

seed().catch(console.error)
