import { FastifyRequest, FastifyReply } from 'fastify';

// Extend Fastify types for JWT and authenticate decorator
declare module 'fastify' {
    interface FastifyInstance {
        authenticate: (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
    }
}

declare module '@fastify/jwt' {
    interface FastifyJWT {
        payload: {
            userId: string;
            email: string;
            role: string;
        };
        user: {
            userId: string;
            email: string;
            role: string;
        };
    }
}

/**
 * JWT Authentication middleware.
 * Verifies the Authorization: Bearer <token> header and attaches user to request.
 */
export const authenticateHook = async (request: FastifyRequest, reply: FastifyReply) => {
    try {
        await request.jwtVerify();
    } catch (err) {
        return reply.status(401).send({
            error: 'Unauthorized',
            message: 'Invalid or missing authentication token',
        });
    }
};

/**
 * Role-based authorization middleware factory.
 * Usage: { preHandler: [app.authenticate, requireRole('admin')] }
 */
export const requireRole = (...roles: string[]) => {
    return async (request: FastifyRequest, reply: FastifyReply) => {
        const user = request.user;
        if (!user || !roles.includes(user.role)) {
            return reply.status(403).send({
                error: 'Forbidden',
                message: `This action requires one of: ${roles.join(', ')}`,
            });
        }
    };
};
