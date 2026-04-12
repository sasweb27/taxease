import fastify, { FastifyInstance } from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import fjwt from '@fastify/jwt';
import { config } from './config';
import { logger } from './shared/logger';
import { z } from 'zod';

// Module Imports
import { healthRoutes } from './modules/health';
import { aiRoutes } from './modules/ai/routes';
import { authRoutes } from './modules/auth/routes';
import { databasePlugin } from './database';
import { authenticateHook } from './middleware/auth';

export const buildApp = async (): Promise<FastifyInstance> => {
    const app = fastify({
        logger: logger as any,
        disableRequestLogging: true,
        requestIdHeader: 'x-request-id',
        requestIdLogLabel: 'requestId',
    });

    // Security & Core Middleware
    await app.register(helmet);
    await app.register(cors, {
        origin: true,
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Bypass-Tunnel-Reminder']
    });

    // JWT Plugin
    await app.register(fjwt, {
        secret: config.jwt.secret,
    });

    // Decorate with authenticate method for protected routes
    app.decorate('authenticate', authenticateHook);

    // Registration of domain modules
    await app.register(databasePlugin);
    await app.register(healthRoutes, { prefix: '/health' });
    await app.register(aiRoutes, { prefix: '/api/v1/ai' });
    await app.register(authRoutes, { prefix: '/api/v1/auth' });

    // Global Error Handler
    app.setErrorHandler((error, request, reply) => {
        logger.error({ err: error }, 'Unhandled Error');

        if (error instanceof z.ZodError) {
            return reply.status(400).send({
                error: 'Validation Error',
                details: error.format()
            });
        }

        reply.status(500).send({ error: 'Internal Server Error' });
    });

    return app;
};

const start = async () => {
    try {
        const app = await buildApp();
        await app.listen({ port: config.port, host: '0.0.0.0' });
        logger.info(`Server listening on port ${config.port}`);
    } catch (err) {
        logger.error(err);
        process.exit(1);
    }
};

if (require.main === module) {
    start();
}
