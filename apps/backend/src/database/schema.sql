-- TPIMS Database Schema
-- Designed for SQLite (development) with future migration to SQL Server 2022 via EF Core

-- ============================================
-- LOOKUP TABLES
-- ============================================

-- Departments (部門)
CREATE TABLE IF NOT EXISTS Departments (
    Id INTEGER PRIMARY KEY AUTOINCREMENT,
    Code TEXT NOT NULL UNIQUE,
    Name TEXT NOT NULL,
    FullName TEXT NOT NULL,
    ParentCode TEXT,
    SortOrder INTEGER DEFAULT 0,
    IsActive INTEGER DEFAULT 1,
    CreatedAt TEXT DEFAULT (datetime('now')),
    UpdatedAt TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (ParentCode) REFERENCES Departments(Code)
);

-- Personnel (人員)
CREATE TABLE IF NOT EXISTS Personnel (
    Id INTEGER PRIMARY KEY AUTOINCREMENT,
    EmployeeId TEXT NOT NULL UNIQUE,
    Name TEXT NOT NULL,
    DepartmentCode TEXT NOT NULL,
    Title TEXT,
    Email TEXT,
    Extension TEXT,
    WorkLocation TEXT,
    HireDate TEXT,
    IsActive INTEGER DEFAULT 1,
    CreatedAt TEXT DEFAULT (datetime('now')),
    UpdatedAt TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (DepartmentCode) REFERENCES Departments(Code)
);

-- Project Categories (專案類別)
CREATE TABLE IF NOT EXISTS ProjectCategories (
    Id INTEGER PRIMARY KEY AUTOINCREMENT,
    Name TEXT NOT NULL UNIQUE,
    Description TEXT,
    Color TEXT DEFAULT '#736756',
    SortOrder INTEGER DEFAULT 0,
    IsActive INTEGER DEFAULT 1,
    CreatedAt TEXT DEFAULT (datetime('now')),
    UpdatedAt TEXT DEFAULT (datetime('now'))
);

-- ============================================
-- BR-02: PROJECT MANAGEMENT (專案計畫管理)
-- ============================================

-- Projects (專案)
CREATE TABLE IF NOT EXISTS Projects (
    Id INTEGER PRIMARY KEY AUTOINCREMENT,
    ProjectCode TEXT NOT NULL UNIQUE,
    Name TEXT NOT NULL,
    ShortName TEXT,
    Description TEXT,
    DepartmentCode TEXT NOT NULL,
    ManagerPersonnelId INTEGER NOT NULL,
    StatusCode TEXT DEFAULT '0',
    Progress INTEGER DEFAULT 0,
    IsDelayed INTEGER DEFAULT 0,
    DelayReason TEXT,
    StartDate TEXT NOT NULL,
    PlannedEndDate TEXT NOT NULL,
    ActualEndDate TEXT,
    BudgetCode TEXT,
    ContractCode TEXT,
    Remarks TEXT,
    CreatedBy TEXT,
    UpdatedBy TEXT,
    CreatedAt TEXT DEFAULT (datetime('now')),
    UpdatedAt TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (DepartmentCode) REFERENCES Departments(Code),
    FOREIGN KEY (ManagerPersonnelId) REFERENCES Personnel(Id)
);

-- Project-Category Junction Table (專案類別多對多)
CREATE TABLE IF NOT EXISTS ProjectCategoryMapping (
    ProjectId INTEGER NOT NULL,
    CategoryId INTEGER NOT NULL,
    PRIMARY KEY (ProjectId, CategoryId),
    FOREIGN KEY (ProjectId) REFERENCES Projects(Id) ON DELETE CASCADE,
    FOREIGN KEY (CategoryId) REFERENCES ProjectCategories(Id) ON DELETE CASCADE
);

-- Project Progress Records (專案進度紀錄)
CREATE TABLE IF NOT EXISTS ProjectProgress (
    Id INTEGER PRIMARY KEY AUTOINCREMENT,
    ProjectId INTEGER NOT NULL,
    Date TEXT NOT NULL,
    StatusCode TEXT NOT NULL,
    Progress INTEGER DEFAULT 0,
    Description TEXT,
    IsDelayed INTEGER DEFAULT 0,
    DelayReason TEXT,
    CalendarSummary TEXT,
    CreatedBy TEXT,
    CreatedAt TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (ProjectId) REFERENCES Projects(Id) ON DELETE CASCADE
);

-- Project Notices (重大計畫注意事項)
CREATE TABLE IF NOT EXISTS ProjectNotices (
    Id INTEGER PRIMARY KEY AUTOINCREMENT,
    ProjectId INTEGER NOT NULL,
    Title TEXT NOT NULL,
    Content TEXT,
    StartDate TEXT NOT NULL,
    EndDate TEXT NOT NULL,
    Status TEXT DEFAULT 'pending',
    CreatedBy TEXT,
    CreatedAt TEXT DEFAULT (datetime('now')),
    UpdatedAt TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (ProjectId) REFERENCES Projects(Id) ON DELETE CASCADE
);

-- ============================================
-- BR-02: CALENDAR (行事曆)
-- ============================================

-- Calendar Items (行事曆項目)
CREATE TABLE IF NOT EXISTS CalendarItems (
    Id INTEGER PRIMARY KEY AUTOINCREMENT,
    SystemCode TEXT NOT NULL,
    Year INTEGER NOT NULL,
    Month INTEGER NOT NULL,
    Title TEXT NOT NULL,
    Description TEXT,
    ProjectId INTEGER,
    IsLocked INTEGER DEFAULT 0,
    LockedAt TEXT,
    CreatedBy TEXT,
    UpdatedBy TEXT,
    CreatedAt TEXT DEFAULT (datetime('now')),
    UpdatedAt TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (ProjectId) REFERENCES Projects(Id) ON DELETE SET NULL
);

-- ============================================
-- BR-03 & BR-04: CONTRACTS & BUDGETS (合約/預算)
-- Simplified for BR-02 integration
-- ============================================

-- Budgets (預算代碼)
CREATE TABLE IF NOT EXISTS Budgets (
    Id INTEGER PRIMARY KEY AUTOINCREMENT,
    BudgetCode TEXT NOT NULL UNIQUE,
    Name TEXT NOT NULL,
    DepartmentCode TEXT NOT NULL,
    Year INTEGER NOT NULL,
    TotalAmount REAL DEFAULT 0,
    ExecutedAmount REAL DEFAULT 0,
    Category TEXT,
    Description TEXT,
    CreatedAt TEXT DEFAULT (datetime('now')),
    UpdatedAt TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (DepartmentCode) REFERENCES Departments(Code)
);

-- Contracts (合約)
CREATE TABLE IF NOT EXISTS Contracts (
    Id INTEGER PRIMARY KEY AUTOINCREMENT,
    ContractCode TEXT NOT NULL UNIQUE,
    Name TEXT NOT NULL,
    ProjectId INTEGER,
    DepartmentCode TEXT NOT NULL,
    VendorName TEXT,
    TotalAmount REAL DEFAULT 0,
    ExecutedAmount REAL DEFAULT 0,
    StartDate TEXT,
    EndDate TEXT,
    Status TEXT DEFAULT 'draft',
    Category TEXT,
    NextContractRequirement TEXT,
    Remarks TEXT,
    CreatedAt TEXT DEFAULT (datetime('now')),
    UpdatedAt TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (ProjectId) REFERENCES Projects(Id) ON DELETE SET NULL,
    FOREIGN KEY (DepartmentCode) REFERENCES Departments(Code)
);

-- Contract Progress (合約進度)
CREATE TABLE IF NOT EXISTS ContractProgress (
    Id INTEGER PRIMARY KEY AUTOINCREMENT,
    ContractId INTEGER NOT NULL,
    Date TEXT NOT NULL,
    Status TEXT NOT NULL,
    Description TEXT,
    UpdatedBy TEXT,
    CreatedAt TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (ContractId) REFERENCES Contracts(Id) ON DELETE CASCADE
);

-- ============================================
-- AUDIT TRAIL (稽核紀錄)
-- ============================================

-- Edit History (編輯歷史)
CREATE TABLE IF NOT EXISTS EditHistory (
    Id INTEGER PRIMARY KEY AUTOINCREMENT,
    EntityType TEXT NOT NULL,
    EntityId INTEGER NOT NULL,
    Action TEXT NOT NULL,
    FieldName TEXT,
    OldValue TEXT,
    NewValue TEXT,
    EditorId TEXT,
    EditorName TEXT,
    Timestamp TEXT DEFAULT (datetime('now'))
);

-- ============================================
-- BR-11: SYSTEM PARAMETERS (參數設定)
-- ============================================

-- System Parameters (系統參數)
CREATE TABLE IF NOT EXISTS SystemParameters (
    Id INTEGER PRIMARY KEY AUTOINCREMENT,
    Category TEXT NOT NULL,
    Key TEXT NOT NULL,
    Value TEXT,
    Description TEXT,
    DataType TEXT DEFAULT 'string',
    IsEditable INTEGER DEFAULT 1,
    CreatedAt TEXT DEFAULT (datetime('now')),
    UpdatedAt TEXT DEFAULT (datetime('now')),
    UNIQUE(Category, Key)
);

-- ============================================
-- INDEXES
-- ============================================

CREATE INDEX IF NOT EXISTS idx_personnel_department ON Personnel(DepartmentCode);
CREATE INDEX IF NOT EXISTS idx_personnel_active ON Personnel(IsActive);
CREATE INDEX IF NOT EXISTS idx_projects_department ON Projects(DepartmentCode);
CREATE INDEX IF NOT EXISTS idx_projects_status ON Projects(StatusCode);
CREATE INDEX IF NOT EXISTS idx_projects_manager ON Projects(ManagerPersonnelId);
CREATE INDEX IF NOT EXISTS idx_projects_dates ON Projects(StartDate, PlannedEndDate);
CREATE INDEX IF NOT EXISTS idx_project_progress_project ON ProjectProgress(ProjectId);
CREATE INDEX IF NOT EXISTS idx_calendar_system_date ON CalendarItems(SystemCode, Year, Month);
CREATE INDEX IF NOT EXISTS idx_edit_history_entity ON EditHistory(EntityType, EntityId);
CREATE INDEX IF NOT EXISTS idx_edit_history_timestamp ON EditHistory(Timestamp);
