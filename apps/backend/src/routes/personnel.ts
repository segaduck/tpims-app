import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify'
import { queryAll, queryOne } from '../database/index.js'
import { z } from 'zod'

const personnelFilterSchema = z.object({
  keyword: z.string().optional(),
  departmentCode: z.string().optional(),
  isActive: z.coerce.boolean().optional()
})

interface PersonnelRow {
  Id: number
  EmployeeId: string
  Name: string
  DepartmentCode: string
  DepartmentName: string
  Title: string | null
  Email: string | null
  Extension: string | null
  WorkLocation: string | null
  HireDate: string | null
  IsActive: number
  CreatedAt: string
  UpdatedAt: string
}

export async function personnelRoutes(fastify: FastifyInstance) {
  // GET /api/personnel - List personnel
  fastify.get('/', async (request: FastifyRequest) => {
    try {
      const query = personnelFilterSchema.parse(request.query)
      const { keyword, departmentCode, isActive } = query

      let whereClause = 'WHERE 1=1'
      const params: unknown[] = []

      if (keyword) {
        whereClause += ' AND (p.Name LIKE ? OR p.EmployeeId LIKE ?)'
        params.push(`%${keyword}%`, `%${keyword}%`)
      }

      if (departmentCode) {
        whereClause += ' AND p.DepartmentCode = ?'
        params.push(departmentCode)
      }

      if (isActive !== undefined) {
        whereClause += ' AND p.IsActive = ?'
        params.push(isActive ? 1 : 0)
      } else {
        // Default to active only
        whereClause += ' AND p.IsActive = 1'
      }

      const sql = `
        SELECT 
          p.*,
          d.Name as DepartmentName
        FROM Personnel p
        LEFT JOIN Departments d ON p.DepartmentCode = d.Code
        ${whereClause}
        ORDER BY d.SortOrder, p.Name
      `

      const personnel = queryAll<PersonnelRow>(sql, params)

      return {
        success: true,
        data: personnel.map((p) => ({
          id: p.Id,
          employeeId: p.EmployeeId,
          name: p.Name,
          departmentCode: p.DepartmentCode,
          departmentName: p.DepartmentName,
          title: p.Title,
          email: p.Email,
          extension: p.Extension,
          workLocation: p.WorkLocation,
          hireDate: p.HireDate,
          isActive: Boolean(p.IsActive)
        }))
      }
    } catch (error) {
      fastify.log.error(error)
      return {
        success: false,
        data: [],
        message: error instanceof Error ? error.message : 'Failed to get personnel'
      }
    }
  })

  // GET /api/personnel/:id - Get personnel by ID
  fastify.get('/:id', async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    const { id } = request.params

    const sql = `
      SELECT 
        p.*,
        d.Name as DepartmentName
      FROM Personnel p
      LEFT JOIN Departments d ON p.DepartmentCode = d.Code
      WHERE p.Id = ? OR p.EmployeeId = ?
    `
    const person = queryOne<PersonnelRow>(sql, [id, id])

    if (!person) {
      return reply.status(404).send({
        success: false,
        message: 'Personnel not found'
      })
    }

    return {
      success: true,
      data: {
        id: person.Id,
        employeeId: person.EmployeeId,
        name: person.Name,
        departmentCode: person.DepartmentCode,
        departmentName: person.DepartmentName,
        title: person.Title,
        email: person.Email,
        extension: person.Extension,
        workLocation: person.WorkLocation,
        hireDate: person.HireDate,
        isActive: Boolean(person.IsActive)
      }
    }
  })

  // GET /api/personnel/by-department/:code - Get personnel by department
  fastify.get('/by-department/:code', async (request: FastifyRequest<{ Params: { code: string } }>) => {
    const { code } = request.params

    const sql = `
      SELECT 
        p.*,
        d.Name as DepartmentName
      FROM Personnel p
      LEFT JOIN Departments d ON p.DepartmentCode = d.Code
      WHERE p.DepartmentCode = ? AND p.IsActive = 1
      ORDER BY p.Name
    `
    const personnel = queryAll<PersonnelRow>(sql, [code])

    return {
      success: true,
      data: personnel.map((p) => ({
        id: p.Id,
        employeeId: p.EmployeeId,
        name: p.Name,
        departmentCode: p.DepartmentCode,
        departmentName: p.DepartmentName,
        title: p.Title,
        email: p.Email,
        extension: p.Extension
      }))
    }
  })
}
