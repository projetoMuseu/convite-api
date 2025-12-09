import swaggerJsdoc from 'swagger-jsdoc';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Event Invitation API',
      version: '1.0.0',
      description: `
        API completa para sistema de convites de eventos com:
        - Confirmação única de presença
        - QR Code de acesso
        - Controle de acompanhantes
        - Painel administrativo
        - Autenticação JWT e Google OAuth
      `,
      contact: {
        name: 'Suporte',
        email: 'suporte@eventinvitation.com',
      },
    },
    servers: [
      {
        url: 'http://localhost:3333',
        description: 'Servidor de Desenvolvimento',
      },
      {
        url: 'https://api.seudominio.com',
        description: 'Servidor de Produção',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Insira o token JWT obtido no login ou registro',
        },
      },
      schemas: {
        Error: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false,
            },
            message: {
              type: 'string',
              example: 'Mensagem de erro',
            },
          },
        },
        User: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              format: 'uuid',
            },
            name: {
              type: 'string',
            },
            email: {
              type: 'string',
              format: 'email',
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
            },
          },
        },
        Event: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              format: 'uuid',
            },
            name: {
              type: 'string',
            },
            description: {
              type: 'string',
              nullable: true,
            },
            date: {
              type: 'string',
              format: 'date-time',
            },
            time: {
              type: 'string',
              example: '18:00',
            },
            location: {
              type: 'string',
            },
            slug: {
              type: 'string',
            },
            userId: {
              type: 'string',
              format: 'uuid',
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
            },
          },
        },
        Guest: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              format: 'uuid',
            },
            name: {
              type: 'string',
            },
            email: {
              type: 'string',
              format: 'email',
              nullable: true,
            },
            phone: {
              type: 'string',
              nullable: true,
            },
            code: {
              type: 'string',
              example: 'XLR8',
            },
            status: {
              type: 'string',
              enum: ['PENDING', 'CONFIRMED', 'DECLINED'],
            },
            eventId: {
              type: 'string',
              format: 'uuid',
            },
            confirmedAt: {
              type: 'string',
              format: 'date-time',
              nullable: true,
            },
            checkedInAt: {
              type: 'string',
              format: 'date-time',
              nullable: true,
            },
            companionId: {
              type: 'string',
              format: 'uuid',
              nullable: true,
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
            },
          },
        },
      },
    },
    tags: [
      {
        name: 'Auth',
        description: 'Autenticação e gerenciamento de usuários',
      },
      {
        name: 'Events',
        description: 'Gerenciamento de eventos (requer autenticação)',
      },
      {
        name: 'Guests',
        description: 'Gerenciamento de convidados (requer autenticação)',
      },
      {
        name: 'Public',
        description: 'Endpoints públicos (sem autenticação)',
      },
    ],
  },
  apis: ['./src/routes/*.ts'], // Arquivos que contêm anotações do Swagger
};

export const swaggerSpec = swaggerJsdoc(options);