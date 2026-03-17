import swaggerJsdoc from 'swagger-jsdoc';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'WorkSmart HR API',
      version: '1.0.0',
      description: 'Authentication & Tenant Management API'
    },
    components: {
      securitySchemes: {
        // For protected routes — Bearer token
        BearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT'
        },
        // For tenant resolution — x-tenant-id header
        TenantHeader: {
          type: 'apiKey',
          in: 'header',
          name: 'x-tenant-id',
          description: 'Your organisation tenant ID (required for all tenant-scoped endpoints when testing locally)'
        }
      }
    },
    // Apply both security schemes globally across all endpoints
    security: [
      { TenantHeader: [] }
    ]
  },
  apis: ['./src/routes/*.js']
};

export const swaggerSpec = swaggerJsdoc(options);