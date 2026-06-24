import swaggerJSDoc from 'swagger-jsdoc';

export const swaggerSpec = swaggerJSDoc({
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Booking API',
      version: '1.0.0',
      description: 'API онлайн-букинга: пользователи, объекты, бронирования, отзывы, оплата, уведомления.',
    },
    servers: [
      { url: 'http://localhost:3000', description: 'Local' },
      { url: 'https://your-backend.up.railway.app', description: 'Production (Railway)' },
    ],
    components: {
      securitySchemes: {
        BearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      },
      schemas: {
        RegisterRequest: {
          type: 'object',
          required: ['email', 'password', 'name'],
          properties: {
            email: { type: 'string', format: 'email' },
            password: { type: 'string', minLength: 6 },
            name: { type: 'string' },
          },
        },
        LoginRequest: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: { type: 'string', format: 'email' },
            password: { type: 'string' },
          },
        },
        AuthResponse: {
          type: 'object',
          properties: {
            accessToken: { type: 'string' },
            refreshToken: { type: 'string' },
            user: { $ref: '#/components/schemas/UserDto' },
          },
        },
        UserDto: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            email: { type: 'string' },
            name: { type: 'string' },
            role: { type: 'string', enum: ['USER', 'ADMIN', 'OWNER'] },
          },
        },
        ListingDto: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            title: { type: 'string' },
            description: { type: 'string' },
            price: { type: 'number' },
            isActive: { type: 'boolean' },
            ownerId: { type: 'string' },
            categoryId: { type: 'string' },
          },
        },
        CreateListingRequest: {
          type: 'object',
          required: ['title', 'description', 'price', 'categoryId'],
          properties: {
            title: { type: 'string' },
            description: { type: 'string' },
            price: { type: 'number' },
            categoryId: { type: 'string' },
          },
        },
        BookingDto: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            userId: { type: 'string' },
            listingId: { type: 'string' },
            dateFrom: { type: 'string', format: 'date-time' },
            dateTo: { type: 'string', format: 'date-time' },
            status: { type: 'string', enum: ['PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED'] },
            totalPrice: { type: 'number' },
          },
        },
        CreateBookingRequest: {
          type: 'object',
          required: ['listingId', 'dateFrom', 'dateTo'],
          properties: {
            listingId: { type: 'string' },
            dateFrom: { type: 'string', format: 'date' },
            dateTo: { type: 'string', format: 'date' },
          },
        },
      },
    },
  },
  apis: ['./src/routes/*.ts', './dist/routes/*.js'],
});
