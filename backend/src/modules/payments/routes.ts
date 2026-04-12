import { FastifyPluginAsync } from 'fastify';

export const paymentsRoutes: FastifyPluginAsync = async (app) => {
  app.get('/', async () => {
    return { module: 'payments', status: 'active' };
  });
};
