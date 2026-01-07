import Fastify from 'fastify'
import cors from '@fastify/cors'
import helmet from '@fastify/helmet'
import sensible from '@fastify/sensible'
import swagger from '@fastify/swagger'
import swaggerUi from '@fastify/swagger-ui'
import { config } from 'dotenv'

// Load environment variables
config()

// Import routes
import { projectRoutes } from './routes/projects.js'
import { categoryRoutes } from './routes/categories.js'
import { personnelRoutes } from './routes/personnel.js'
import { departmentRoutes } from './routes/departments.js'

// Import database
import { initDatabase } from './database/index.js'

const server = Fastify({
  logger: {
    level: process.env.LOG_LEVEL || 'info',
    transport: {
      target: 'pino-pretty',
      options: {
        translateTime: 'HH:MM:ss Z',
        ignore: 'pid,hostname'
      }
    }
  }
})

async function start() {
  try {
    // Initialize database
    await initDatabase()
    server.log.info('Database initialized')

    // Register plugins
    await server.register(cors, {
      origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
      credentials: true
    })

    await server.register(helmet, {
      contentSecurityPolicy: false // Disable for dev
    })

    await server.register(sensible)

    // Swagger documentation
    await server.register(swagger, {
      openapi: {
        info: {
          title: 'TPIMS API',
          description: 'Track & Power Information Management System API',
          version: '1.0.0'
        },
        servers: [
          { url: 'http://localhost:3000', description: 'Development server' }
        ],
        tags: [
          { name: 'Projects', description: 'Project management endpoints' },
          { name: 'Categories', description: 'Project category endpoints' },
          { name: 'Personnel', description: 'Personnel management endpoints' },
          { name: 'Departments', description: 'Department endpoints' }
        ]
      }
    })

    await server.register(swaggerUi, {
      routePrefix: '/docs',
      uiConfig: {
        docExpansion: 'list',
        deepLinking: false
      }
    })

    // Register routes
    await server.register(projectRoutes, { prefix: '/api/projects' })
    await server.register(categoryRoutes, { prefix: '/api/categories' })
    await server.register(personnelRoutes, { prefix: '/api/personnel' })
    await server.register(departmentRoutes, { prefix: '/api/departments' })

    // Health check
    server.get('/api/health', async () => {
      return { status: 'ok', timestamp: new Date().toISOString() }
    })

    // Start server
    const port = parseInt(process.env.PORT || '3000', 10)
    const host = process.env.HOST || '0.0.0.0'

    await server.listen({ port, host })
    server.log.info(`Server running at http://${host}:${port}`)
    server.log.info(`API documentation at http://${host}:${port}/docs`)
  } catch (err) {
    server.log.error(err)
    process.exit(1)
  }
}

start()
