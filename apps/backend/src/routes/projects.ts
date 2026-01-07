import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify'
import { queryAll, queryOne, execute, transaction, getDatabase } from '../database/index.js'
import { z } from 'zod'

// Validation schemas
const projectFilterSchema = z.object({
  keyword: z.string().optional(),
  statusCode: z.string().optional(),
  categoryId: z.coerce.number().optional(),
  departmentCode: z.string().optional(),
  isDelayed: z.coerce.boolean().optional(),
  page: z.coerce.number().min(1).default(1),
  pageSize: z.coerce.number().min(1).max(100).default(10)
})

const createProjectSchema = z.object({
  name: z.string().min(1),
  shortName: z.string().optional(),
  description: z.string().optional(),
  departmentCode: z.string().min(1),
  managerPersonnelId: z.number().int().positive(),
  categoryIds: z.array(z.number().int().positive()),
  startDate: z.string(),
  plannedEndDate: z.string(),
  remarks: z.string().optional()
})

const updateProjectSchema = createProjectSchema.partial().extend({
  statusCode: z.string().optional(),
  progress: z.number().int().min(0).max(100).optional(),
  isDelayed: z.boolean().optional(),
  delayReason: z.string().optional(),
  budgetCode: z.string().optional(),
  contractCode: z.string().optional(),
  actualEndDate: z.string().optional()
})

// Project with joined data type
interface ProjectRow {
  Id: number
  ProjectCode: string
  Name: string
  ShortName: string | null
  Description: string | null
  DepartmentCode: string
  ManagerPersonnelId: number
  ManagerName: string
  StatusCode: string
  Progress: number
  IsDelayed: number
  DelayReason: string | null
  StartDate: string
  PlannedEndDate: string
  ActualEndDate: string | null
  BudgetCode: string | null
  ContractCode: string | null
  Remarks: string | null
  CreatedBy: string | null
  UpdatedBy: string | null
  CreatedAt: string
  UpdatedAt: string
  CategoryIds: string | null
  CategoryNames: string | null
}

export async function projectRoutes(fastify: FastifyInstance) {
  // GET /api/projects - List projects with filters
  fastify.get('/', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const query = projectFilterSchema.parse(request.query)
      const { page, pageSize, keyword, statusCode, categoryId, departmentCode, isDelayed } = query

      let whereClause = 'WHERE 1=1'
      const params: unknown[] = []

      if (keyword) {
        whereClause += ' AND (p.Name LIKE ? OR p.ProjectCode LIKE ? OR p.ShortName LIKE ?)'
        params.push(`%${keyword}%`, `%${keyword}%`, `%${keyword}%`)
      }

      if (statusCode) {
        whereClause += ' AND p.StatusCode = ?'
        params.push(statusCode)
      }

      if (departmentCode) {
        whereClause += ' AND p.DepartmentCode = ?'
        params.push(departmentCode)
      }

      if (isDelayed !== undefined) {
        whereClause += ' AND p.IsDelayed = ?'
        params.push(isDelayed ? 1 : 0)
      }

      if (categoryId) {
        whereClause += ' AND p.Id IN (SELECT ProjectId FROM ProjectCategoryMapping WHERE CategoryId = ?)'
        params.push(categoryId)
      }

      // Get total count
      const countSql = `SELECT COUNT(*) as total FROM Projects p ${whereClause}`
      const countResult = queryOne<{ total: number }>(countSql, params)
      const total = countResult?.total || 0

      // Get paginated results
      const offset = (page - 1) * pageSize
      const sql = `
        SELECT 
          p.*,
          per.Name as ManagerName,
          GROUP_CONCAT(DISTINCT pc.Id) as CategoryIds,
          GROUP_CONCAT(DISTINCT pc.Name) as CategoryNames
        FROM Projects p
        LEFT JOIN Personnel per ON p.ManagerPersonnelId = per.Id
        LEFT JOIN ProjectCategoryMapping pcm ON p.Id = pcm.ProjectId
        LEFT JOIN ProjectCategories pc ON pcm.CategoryId = pc.Id
        ${whereClause}
        GROUP BY p.Id
        ORDER BY p.UpdatedAt DESC
        LIMIT ? OFFSET ?
      `

      const projects = queryAll<ProjectRow>(sql, [...params, pageSize, offset])

      // Transform to API response
      const items = projects.map((p) => ({
        id: p.Id,
        projectCode: p.ProjectCode,
        name: p.Name,
        shortName: p.ShortName,
        description: p.Description,
        departmentCode: p.DepartmentCode,
        managerPersonnelId: p.ManagerPersonnelId,
        managerName: p.ManagerName,
        statusCode: p.StatusCode,
        progress: p.Progress,
        isDelayed: Boolean(p.IsDelayed),
        delayReason: p.DelayReason,
        startDate: p.StartDate,
        plannedEndDate: p.PlannedEndDate,
        actualEndDate: p.ActualEndDate,
        budgetCode: p.BudgetCode,
        contractCode: p.ContractCode,
        remarks: p.Remarks,
        categoryIds: p.CategoryIds ? p.CategoryIds.split(',').map(Number) : [],
        categoryNames: p.CategoryNames ? p.CategoryNames.split(',') : [],
        createdAt: p.CreatedAt,
        updatedAt: p.UpdatedAt
      }))

      return {
        success: true,
        data: {
          items,
          total,
          page,
          pageSize,
          totalPages: Math.ceil(total / pageSize)
        }
      }
    } catch (error) {
      fastify.log.error(error)
      return reply.status(400).send({
        success: false,
        message: error instanceof Error ? error.message : 'Invalid request'
      })
    }
  })

  // GET /api/projects/:id - Get project by ID
  fastify.get('/:id', async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params
      
      const sql = `
        SELECT 
          p.*,
          per.Name as ManagerName,
          per.EmployeeId as ManagerEmployeeId,
          per.Email as ManagerEmail,
          GROUP_CONCAT(DISTINCT pc.Id) as CategoryIds,
          GROUP_CONCAT(DISTINCT pc.Name) as CategoryNames
        FROM Projects p
        LEFT JOIN Personnel per ON p.ManagerPersonnelId = per.Id
        LEFT JOIN ProjectCategoryMapping pcm ON p.Id = pcm.ProjectId
        LEFT JOIN ProjectCategories pc ON pcm.CategoryId = pc.Id
        WHERE p.Id = ? OR p.ProjectCode = ?
        GROUP BY p.Id
      `

      const project = queryOne<ProjectRow & { ManagerEmployeeId: string; ManagerEmail: string }>(sql, [id, id])

      if (!project) {
        return reply.status(404).send({
          success: false,
          message: 'Project not found'
        })
      }

      return {
        success: true,
        data: {
          id: project.Id,
          projectCode: project.ProjectCode,
          name: project.Name,
          shortName: project.ShortName,
          description: project.Description,
          departmentCode: project.DepartmentCode,
          managerPersonnelId: project.ManagerPersonnelId,
          managerName: project.ManagerName,
          managerEmployeeId: project.ManagerEmployeeId,
          managerEmail: project.ManagerEmail,
          statusCode: project.StatusCode,
          progress: project.Progress,
          isDelayed: Boolean(project.IsDelayed),
          delayReason: project.DelayReason,
          startDate: project.StartDate,
          plannedEndDate: project.PlannedEndDate,
          actualEndDate: project.ActualEndDate,
          budgetCode: project.BudgetCode,
          contractCode: project.ContractCode,
          remarks: project.Remarks,
          categoryIds: project.CategoryIds ? project.CategoryIds.split(',').map(Number) : [],
          categoryNames: project.CategoryNames ? project.CategoryNames.split(',') : [],
          createdBy: project.CreatedBy,
          updatedBy: project.UpdatedBy,
          createdAt: project.CreatedAt,
          updatedAt: project.UpdatedAt
        }
      }
    } catch (error) {
      fastify.log.error(error)
      return reply.status(500).send({
        success: false,
        message: 'Internal server error'
      })
    }
  })

  // POST /api/projects - Create new project
  fastify.post('/', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const body = createProjectSchema.parse(request.body)
      const db = getDatabase()

      const result = transaction(() => {
        // Generate project code
        const now = new Date()
        const countSql = `
          SELECT COUNT(*) as count FROM Projects 
          WHERE ProjectCode LIKE ?
        `
        const prefix = `${body.departmentCode}-${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
        const countResult = queryOne<{ count: number }>(countSql, [`${prefix}%`])
        const seq = String((countResult?.count || 0) + 1).padStart(2, '0')
        const projectCode = `${prefix}-${seq}`

        // Insert project
        const insertSql = `
          INSERT INTO Projects (
            ProjectCode, Name, ShortName, Description, DepartmentCode,
            ManagerPersonnelId, StatusCode, StartDate, PlannedEndDate, Remarks,
            CreatedBy, UpdatedBy
          ) VALUES (?, ?, ?, ?, ?, ?, '0', ?, ?, ?, '系統管理員', '系統管理員')
        `
        const insertResult = execute(insertSql, [
          projectCode, body.name, body.shortName || null, body.description || null,
          body.departmentCode, body.managerPersonnelId, body.startDate, body.plannedEndDate,
          body.remarks || null
        ])

        const projectId = insertResult.lastInsertRowid

        // Insert category mappings
        const insertCatSql = `INSERT INTO ProjectCategoryMapping (ProjectId, CategoryId) VALUES (?, ?)`
        for (const catId of body.categoryIds) {
          execute(insertCatSql, [projectId, catId])
        }

        // Log creation
        execute(
          `INSERT INTO EditHistory (EntityType, EntityId, Action, EditorName, Timestamp)
           VALUES ('project', ?, 'create', '系統管理員', datetime('now'))`,
          [projectId]
        )

        return { projectId, projectCode }
      })

      return reply.status(201).send({
        success: true,
        data: result,
        message: '專案已建立'
      })
    } catch (error) {
      fastify.log.error(error)
      return reply.status(400).send({
        success: false,
        message: error instanceof Error ? error.message : 'Failed to create project'
      })
    }
  })

  // PUT /api/projects/:id - Update project
  fastify.put('/:id', async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params
      const body = updateProjectSchema.parse(request.body)

      // Check if project exists
      const existing = queryOne<{ Id: number }>('SELECT Id FROM Projects WHERE Id = ?', [id])
      if (!existing) {
        return reply.status(404).send({
          success: false,
          message: 'Project not found'
        })
      }

      transaction(() => {
        // Build update query dynamically
        const updates: string[] = []
        const params: unknown[] = []

        if (body.name !== undefined) {
          updates.push('Name = ?')
          params.push(body.name)
        }
        if (body.shortName !== undefined) {
          updates.push('ShortName = ?')
          params.push(body.shortName)
        }
        if (body.description !== undefined) {
          updates.push('Description = ?')
          params.push(body.description)
        }
        if (body.departmentCode !== undefined) {
          updates.push('DepartmentCode = ?')
          params.push(body.departmentCode)
        }
        if (body.managerPersonnelId !== undefined) {
          updates.push('ManagerPersonnelId = ?')
          params.push(body.managerPersonnelId)
        }
        if (body.statusCode !== undefined) {
          updates.push('StatusCode = ?')
          params.push(body.statusCode)
        }
        if (body.progress !== undefined) {
          updates.push('Progress = ?')
          params.push(body.progress)
        }
        if (body.isDelayed !== undefined) {
          updates.push('IsDelayed = ?')
          params.push(body.isDelayed ? 1 : 0)
        }
        if (body.delayReason !== undefined) {
          updates.push('DelayReason = ?')
          params.push(body.delayReason)
        }
        if (body.startDate !== undefined) {
          updates.push('StartDate = ?')
          params.push(body.startDate)
        }
        if (body.plannedEndDate !== undefined) {
          updates.push('PlannedEndDate = ?')
          params.push(body.plannedEndDate)
        }
        if (body.actualEndDate !== undefined) {
          updates.push('ActualEndDate = ?')
          params.push(body.actualEndDate)
        }
        if (body.budgetCode !== undefined) {
          updates.push('BudgetCode = ?')
          params.push(body.budgetCode)
        }
        if (body.contractCode !== undefined) {
          updates.push('ContractCode = ?')
          params.push(body.contractCode)
        }
        if (body.remarks !== undefined) {
          updates.push('Remarks = ?')
          params.push(body.remarks)
        }

        updates.push("UpdatedBy = '系統管理員'")
        updates.push("UpdatedAt = datetime('now')")
        params.push(id)

        if (updates.length > 2) {
          const updateSql = `UPDATE Projects SET ${updates.join(', ')} WHERE Id = ?`
          execute(updateSql, params)
        }

        // Update category mappings if provided
        if (body.categoryIds !== undefined) {
          execute('DELETE FROM ProjectCategoryMapping WHERE ProjectId = ?', [id])
          for (const catId of body.categoryIds) {
            execute('INSERT INTO ProjectCategoryMapping (ProjectId, CategoryId) VALUES (?, ?)', [id, catId])
          }
        }

        // Log update
        execute(
          `INSERT INTO EditHistory (EntityType, EntityId, Action, EditorName, Timestamp)
           VALUES ('project', ?, 'update', '系統管理員', datetime('now'))`,
          [id]
        )
      })

      return {
        success: true,
        message: '專案已更新'
      }
    } catch (error) {
      fastify.log.error(error)
      return reply.status(400).send({
        success: false,
        message: error instanceof Error ? error.message : 'Failed to update project'
      })
    }
  })

  // DELETE /api/projects/:id - Delete project
  fastify.delete('/:id', async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params

      const existing = queryOne<{ Id: number; Name: string }>('SELECT Id, Name FROM Projects WHERE Id = ?', [id])
      if (!existing) {
        return reply.status(404).send({
          success: false,
          message: 'Project not found'
        })
      }

      transaction(() => {
        // Log deletion before deleting
        execute(
          `INSERT INTO EditHistory (EntityType, EntityId, Action, FieldName, OldValue, EditorName, Timestamp)
           VALUES ('project', ?, 'delete', 'Name', ?, '系統管理員', datetime('now'))`,
          [id, existing.Name]
        )

        // Delete project (cascade will handle related records)
        execute('DELETE FROM Projects WHERE Id = ?', [id])
      })

      return {
        success: true,
        message: '專案已刪除'
      }
    } catch (error) {
      fastify.log.error(error)
      return reply.status(500).send({
        success: false,
        message: 'Failed to delete project'
      })
    }
  })

  // GET /api/projects/:id/history - Get project edit history
  fastify.get('/:id/history', async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params

      const sql = `
        SELECT * FROM EditHistory 
        WHERE EntityType = 'project' AND EntityId = ?
        ORDER BY Timestamp DESC
        LIMIT 50
      `
      const history = queryAll(sql, [id])

      return {
        success: true,
        data: history
      }
    } catch (error) {
      fastify.log.error(error)
      return reply.status(500).send({
        success: false,
        message: 'Failed to get project history'
      })
    }
  })
}
