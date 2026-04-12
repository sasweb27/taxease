import { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';

const healthResponseSchema = z.object({
    status: z.string(),
    timestamp: z.string(),
    version: z.string(),
});

export const healthRoutes: FastifyPluginAsync = async (app) => {
    app.get('/', async () => {
        return {
            status: 'ok',
            timestamp: new Date().toISOString(),
            version: '1.0.0',
        };
    });
};
