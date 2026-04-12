import { FastifyPluginAsync } from 'fastify';

export const deadlinesRoutes: FastifyPluginAsync = async (app) => {
  app.get('/', async () => {
    return { module: 'deadlines', status: 'active' };
  });
};
