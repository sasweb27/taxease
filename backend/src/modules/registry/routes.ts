import { FastifyPluginAsync } from 'fastify';

export const registryRoutes: FastifyPluginAsync = async (app) => {
  app.get('/', async () => {
    return { module: 'registry', status: 'active' };
  });
};
