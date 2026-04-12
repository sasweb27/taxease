import { FastifyPluginAsync } from 'fastify';

export const billingRoutes: FastifyPluginAsync = async (app) => {
  app.get('/', async () => {
    return { module: 'billing', status: 'active' };
  });
};
