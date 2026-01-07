import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify'
import { queryAll, queryOne, execute } from '../database/index.js'
import { z } from 'zod'

const createCategorySchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  sortOrder: z.number().int().optional()
})

const updateCategorySchema = createCategorySchema.partial().extend({
  isActive: z.boolean().optional()
})

interface CategoryRow {
  Id: number
  Name: string
  Description: string | null
  Color: string
  SortOrder: number
  IsActive: number
  CreatedAt: string
  UpdatedAt: string
  ProjectCount?: number
}

export async function categoryRoutes(fastify: FastifyInstance) {
  // GET /api/categories - List all categories
  fastify.get('/', async () => {
    const sql = `
      SELECT 
        c.*,
        COUNT(pcm.ProjectId) as ProjectCount
      FROM ProjectCategories c
      LEFT JOIN ProjectCategoryMapping pcm ON c.Id = pcm.CategoryId
      WHERE c.IsActive = 1
      GROUP BY c.Id
      ORDER BY c.SortOrder, c.Name
    `
    const categories = queryAll<CategoryRow>(sql)

    return {
      success: true,
      data: categories.map((c) => ({
        id: c.Id,
        name: c.Name,
        description: c.Description,
        color: c.Color,
        sortOrder: c.SortOrder,
        isActive: Boolean(c.IsActive),
        projectCount: c.ProjectCount || 0,
        createdAt: c.CreatedAt,
        updatedAt: c.UpdatedAt
      }))
    }
  })

  // GET /api/categories/:id - Get category by ID
  fastify.get('/:id', async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    const { id } = request.params

    const sql = `
      SELECT 
        c.*,
        COUNT(pcm.ProjectId) as ProjectCount
      FROM ProjectCategories c
      LEFT JOIN ProjectCategoryMapping pcm ON c.Id = pcm.CategoryId
      WHERE c.Id = ?
      GROUP BY c.Id
    `
    const category = queryOne<CategoryRow>(sql, [id])

    if (!category) {
      return reply.status(404).send({
        success: false,
        message: 'Category not found'
      })
    }

    return {
      success: true,
      data: {
        id: category.Id,
        name: category.Name,
        description: category.Description,
        color: category.Color,
        sortOrder: category.SortOrder,
        isActive: Boolean(category.IsActive),
        projectCount: category.ProjectCount || 0,
        createdAt: category.CreatedAt,
        updatedAt: category.UpdatedAt
      }
    }
  })

  // POST /api/categories - Create new category
  fastify.post('/', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const body = createCategorySchema.parse(request.body)

      // Check for duplicate name
      const existing = queryOne<{ Id: number }>('SELECT Id FROM ProjectCategories WHERE Name = ?', [body.name])
      if (existing) {
        return reply.status(400).send({
          success: false,
          message: '類別名稱已存在'
        })
      }

      // Get max sort order
      const maxOrder = queryOne<{ max: number }>('SELECT MAX(SortOrder) as max FROM ProjectCategories')
      const sortOrder = body.sortOrder ?? (maxOrder?.max || 0) + 1

      const result = execute(
        `INSERT INTO ProjectCategories (Name, Description, Color, SortOrder, IsActive)
         VALUES (?, ?, ?, ?, 1)`,
        [body.name, body.description || null, body.color, sortOrder]
      )

      return reply.status(201).send({
        success: true,
        data: { id: result.lastInsertRowid },
        message: '類別已建立'
      })
    } catch (error) {
      fastify.log.error(error)
      return reply.status(400).send({
        success: false,
        message: error instanceof Error ? error.message : 'Failed to create category'
      })
    }
  })

  // PUT /api/categories/:id - Update category
  fastify.put('/:id', async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params
      const body = updateCategorySchema.parse(request.body)

      const existing = queryOne<{ Id: number }>('SELECT Id FROM ProjectCategories WHERE Id = ?', [id])
      if (!existing) {
        return reply.status(404).send({
          success: false,
          message: 'Category not found'
        })
      }

      // Check for duplicate name
      if (body.name) {
        const duplicate = queryOne<{ Id: number }>(
          'SELECT Id FROM ProjectCategories WHERE Name = ? AND Id != ?',
          [body.name, id]
        )
        if (duplicate) {
          return reply.status(400).send({
            success: false,
            message: '類別名稱已存在'
          })
        }
      }

      const updates: string[] = []
      const params: unknown[] = []

      if (body.name !== undefined) {
        updates.push('Name = ?')
        params.push(body.name)
      }
      if (body.description !== undefined) {
        updates.push('Description = ?')
        params.push(body.description)
      }
      if (body.color !== undefined) {
        updates.push('Color = ?')
        params.push(body.color)
      }
      if (body.sortOrder !== undefined) {
        updates.push('SortOrder = ?')
        params.push(body.sortOrder)
      }
      if (body.isActive !== undefined) {
        updates.push('IsActive = ?')
        params.push(body.isActive ? 1 : 0)
      }

      if (updates.length > 0) {
        updates.push("UpdatedAt = datetime('now')")
        params.push(id)

        execute(`UPDATE ProjectCategories SET ${updates.join(', ')} WHERE Id = ?`, params)
      }

      return {
        success: true,
        message: '類別已更新'
      }
    } catch (error) {
      fastify.log.error(error)
      return reply.status(400).send({
        success: false,
        message: error instanceof Error ? error.message : 'Failed to update category'
      })
    }
  })

  // DELETE /api/categories/:id - Delete category
  fastify.delete('/:id', async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    const { id } = request.params

    const existing = queryOne<{ Id: number }>('SELECT Id FROM ProjectCategories WHERE Id = ?', [id])
    if (!existing) {
      return reply.status(404).send({
        success: false,
        message: 'Category not found'
      })
    }

    // Check if category is in use
    const inUse = queryOne<{ count: number }>(
      'SELECT COUNT(*) as count FROM ProjectCategoryMapping WHERE CategoryId = ?',
      [id]
    )

    if (inUse && inUse.count > 0) {
      return reply.status(400).send({
        success: false,
        message: `此類別已被 ${inUse.count} 個專案使用，無法刪除`
      })
    }

    execute('DELETE FROM ProjectCategories WHERE Id = ?', [id])

    return {
      success: true,
      message: '類別已刪除'
    }
  })
}
