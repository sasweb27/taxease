import { FastifyPluginAsync } from 'fastify';

export const notificationsRoutes: FastifyPluginAsync = async (app) => {
  app.get('/', async () => {
    return { module: 'notifications', status: 'active' };
  });
};
