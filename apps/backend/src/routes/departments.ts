import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify'
import { queryAll, queryOne } from '../database/index.js'

interface DepartmentRow {
  Id: number
  Code: string
  Name: string
  FullName: string
  ParentCode: string | null
  SortOrder: number
  IsActive: number
  CreatedAt: string
  UpdatedAt: string
  PersonnelCount?: number
}

export async function departmentRoutes(fastify: FastifyInstance) {
  // GET /api/departments - List all departments
  fastify.get('/', async () => {
    const sql = `
      SELECT 
        d.*,
        COUNT(p.Id) as PersonnelCount
      FROM Departments d
      LEFT JOIN Personnel p ON d.Code = p.DepartmentCode AND p.IsActive = 1
      WHERE d.IsActive = 1
      GROUP BY d.Id
      ORDER BY d.SortOrder
    `
    const departments = queryAll<DepartmentRow>(sql)

    return {
      success: true,
      data: departments.map((d) => ({
        id: d.Id,
        code: d.Code,
        name: d.Name,
        fullName: d.FullName,
        parentCode: d.ParentCode,
        sortOrder: d.SortOrder,
        isActive: Boolean(d.IsActive),
        personnelCount: d.PersonnelCount || 0
      }))
    }
  })

  // GET /api/departments/tree - Get departments as tree structure
  fastify.get('/tree', async () => {
    const sql = `
      SELECT * FROM Departments WHERE IsActive = 1 ORDER BY SortOrder
    `
    const departments = queryAll<DepartmentRow>(sql)

    // Build tree structure
    const rootDepts = departments.filter((d) => !d.ParentCode)
    const childDepts = departments.filter((d) => d.ParentCode)

    const tree = rootDepts.map((parent) => ({
      id: parent.Id,
      code: parent.Code,
      name: parent.Name,
      fullName: parent.FullName,
      children: childDepts
        .filter((child) => child.ParentCode === parent.Code)
        .map((child) => ({
          id: child.Id,
          code: child.Code,
          name: child.Name,
          fullName: child.FullName
        }))
    }))

    return {
      success: true,
      data: tree
    }
  })

  // GET /api/departments/:code - Get department by code
  fastify.get('/:code', async (request: FastifyRequest<{ Params: { code: string } }>, reply: FastifyReply) => {
    const { code } = request.params

    const sql = `
      SELECT 
        d.*,
        COUNT(p.Id) as PersonnelCount
      FROM Departments d
      LEFT JOIN Personnel p ON d.Code = p.DepartmentCode AND p.IsActive = 1
      WHERE d.Code = ?
      GROUP BY d.Id
    `
    const department = queryOne<DepartmentRow>(sql, [code])

    if (!department) {
      return reply.status(404).send({
        success: false,
        message: 'Department not found'
      })
    }

    return {
      success: true,
      data: {
        id: department.Id,
        code: department.Code,
        name: department.Name,
        fullName: department.FullName,
        parentCode: department.ParentCode,
        sortOrder: department.SortOrder,
        isActive: Boolean(department.IsActive),
        personnelCount: department.PersonnelCount || 0
      }
    }
  })
}
