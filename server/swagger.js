
import swaggerJsdoc from 'swagger-jsdoc'

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'BookVault REST API',
      version: '1.0.0',
      description: 'API documentation for the BookVault Library Management System'
    },
    servers: [
      {
        url: 'https://bookvault-o568.onrender.com',
        description: 'Render production server'
      },
      {
        url: 'http://localhost:5000',
        description: 'Local development server'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT'
        }
      }
    },
    security: [{ bearerAuth: [] }]
  },
  apis: ['./index.js']
}

const swaggerSpec = swaggerJsdoc(options)

export default swaggerSpec
