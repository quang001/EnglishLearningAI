export const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'English Learning Platform API',
    version: '1.0.0',
    description: 'Backend API for vocabulary learning, SRS review, AI learning features, community, ranking and media.'
  },
  servers: [{ url: '/api' }, { url: '/api/v1' }],
  tags: [
    { name: 'Auth' },
    { name: 'Topics' },
    { name: 'Sets' },
    { name: 'Study' },
    { name: 'AI' },
    { name: 'Community' },
    { name: 'Ranking' },
    { name: 'Notifications' },
    { name: 'Media' },
    { name: 'Monitoring' }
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
  paths: {
    '/auth/register': { post: { tags: ['Auth'], summary: 'Register a new account' } },
    '/auth/login': { post: { tags: ['Auth'], summary: 'Login and receive access/refresh tokens' } },
    '/auth/refresh': { post: { tags: ['Auth'], summary: 'Rotate refresh token and receive a new access token' } },
    '/auth/forgot-password': { post: { tags: ['Auth'], summary: 'Request a password reset email' } },
    '/auth/reset-password': { post: { tags: ['Auth'], summary: 'Reset password with a one-time token' } },
    '/auth/verify-email': { post: { tags: ['Auth'], summary: 'Verify email with a one-time token' } },
    '/auth/verify-email/request': { post: { tags: ['Auth'], summary: 'Request email verification', security: [{ bearerAuth: [] }] } },
    '/auth/logout': { post: { tags: ['Auth'], summary: 'Logout current session', security: [{ bearerAuth: [] }] } },
    '/auth/me': { get: { tags: ['Auth'], summary: 'Get current user', security: [{ bearerAuth: [] }] } },
    '/auth/sessions': { get: { tags: ['Auth'], summary: 'List active/revoked sessions', security: [{ bearerAuth: [] }] } },
    '/auth/sessions/{sessionId}': { delete: { tags: ['Auth'], summary: 'Revoke a session', security: [{ bearerAuth: [] }] } },
    '/topics': { get: { tags: ['Topics'], summary: 'List learning topics' } },
    '/topics/{topicId}/vocabulary': { get: { tags: ['Topics'], summary: 'List topic vocabulary' } },
    '/sets': {
      get: { tags: ['Sets'], summary: 'List vocabulary sets' },
      post: { tags: ['Sets'], summary: 'Create vocabulary set', security: [{ bearerAuth: [] }] }
    },
    '/study/due': { get: { tags: ['Study'], summary: 'List due review cards', security: [{ bearerAuth: [] }] } },
    '/study/stats': { get: { tags: ['Study'], summary: 'Get learning stats', security: [{ bearerAuth: [] }] } },
    '/ai/study-plan': { get: { tags: ['AI'], summary: 'Get AI personalized study plan', security: [{ bearerAuth: [] }] } },
    '/ai/explain-word': { post: { tags: ['AI'], summary: 'Explain an English word', security: [{ bearerAuth: [] }] } },
    '/ai/examples': { post: { tags: ['AI'], summary: 'Generate vocabulary examples', security: [{ bearerAuth: [] }] } },
    '/ai/flashcards': { post: { tags: ['AI'], summary: 'Generate flashcards from words or a topic', security: [{ bearerAuth: [] }] } },
    '/ai/quiz': { post: { tags: ['AI'], summary: 'Generate quiz questions from words or a topic', security: [{ bearerAuth: [] }] } },
    '/community/posts': {
      get: { tags: ['Community'], summary: 'List community posts' },
      post: { tags: ['Community'], summary: 'Create community post', security: [{ bearerAuth: [] }] }
    },
    '/ranking': { get: { tags: ['Ranking'], summary: 'Get leaderboard ranking' } },
    '/notifications': { get: { tags: ['Notifications'], summary: 'Get notifications', security: [{ bearerAuth: [] }] } },
    '/notifications/read': { post: { tags: ['Notifications'], summary: 'Mark notifications as read', security: [{ bearerAuth: [] }] } },
    '/media/image': { post: { tags: ['Media'], summary: 'Upload image metadata and data URL', security: [{ bearerAuth: [] }] } },
    '/metrics': { get: { tags: ['Monitoring'], summary: 'Prometheus metrics' } }
  }
};
