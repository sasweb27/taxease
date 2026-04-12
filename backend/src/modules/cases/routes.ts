import { FastifyPluginAsync } from 'fastify';

export const casesRoutes: FastifyPluginAsync = async (app) => {
  app.get('/', async () => {
    return { module: 'cases', status: 'active' };
  });
};
