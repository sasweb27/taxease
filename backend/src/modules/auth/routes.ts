import { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { AuthService, AppError } from './service';

const authService = new AuthService();

// --- Validation Schemas ---
const registerSchema = z.object({
    email: z.string().email('Invalid email address'),
    password: z
        .string()
        .min(8, 'Password must be at least 8 characters')
        .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
        .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
        .regex(/[0-9]/, 'Password must contain at least one number'),
    firstName: z.string().min(1, 'First name is required').max(100),
    lastName: z.string().min(1, 'Last name is required').max(100),
});

const loginSchema = z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(1, 'Password is required'),
});

const resendSchema = z.object({
    email: z.string().email('Invalid email address'),
});

export const authRoutes: FastifyPluginAsync = async (app) => {
    /**
     * POST /register
     * Create a new account and send verification email.
     */
    app.post('/register', async (request, reply) => {
        try {
            const body = registerSchema.parse(request.body);
            const result = await authService.register(body);
            return reply.status(201).send(result);
        } catch (error) {
            return handleError(error, reply);
        }
    });

    /**
     * POST /login
     * Authenticate with email/password and receive a JWT.
     */
    app.post('/login', async (request, reply) => {
        try {
            const body = loginSchema.parse(request.body);
            const payload = await authService.login(body.email, body.password);

            // Sign JWT with Fastify JWT plugin
            const token = app.jwt.sign(
                {
                    userId: payload.userId,
                    email: payload.email,
                    role: payload.role,
                },
                { expiresIn: '7d' }
            );

            return reply.send({
                token,
                user: {
                    id: payload.userId,
                    email: payload.email,
                    firstName: payload.firstName,
                    lastName: payload.lastName,
                    role: payload.role,
                },
            });
        } catch (error) {
            return handleError(error, reply);
        }
    });

    /**
     * GET /verify-email?token=...
     * Verify the user's email address.
     */
    app.get('/verify-email', async (request, reply) => {
        try {
            const { token } = request.query as { token?: string };
            if (!token) {
                return reply.status(400).send({ error: 'Missing verification token' });
            }

            const result = await authService.verifyEmail(token);
            return reply.send(result);
        } catch (error) {
            return handleError(error, reply);
        }
    });

    /**
     * POST /resend-verification
     * Resend the verification email.
     */
    app.post('/resend-verification', async (request, reply) => {
        try {
            const body = resendSchema.parse(request.body);
            const result = await authService.resendVerification(body.email);
            return reply.send(result);
        } catch (error) {
            return handleError(error, reply);
        }
    });

    /**
     * GET /me
     * Get the authenticated user's profile (JWT required).
     */
    app.get('/me', {
        preHandler: [app.authenticate],
    }, async (request, reply) => {
        try {
            const { userId } = request.user as { userId: string };
            const profile = await authService.me(userId);
            return reply.send(profile);
        } catch (error) {
            return handleError(error, reply);
        }
    });
};

/**
 * Centralized error handler for auth routes.
 */
function handleError(error: unknown, reply: any) {
    if (error instanceof z.ZodError) {
        return reply.status(400).send({
            error: 'Validation Error',
            details: error.errors.map((e) => ({
                field: e.path.join('.'),
                message: e.message,
            })),
        });
    }

    if (error instanceof AppError) {
        return reply.status(error.statusCode).send({
            error: error.message,
            ...(error.code && { code: error.code }),
        });
    }

    // Unexpected error
    return reply.status(500).send({ error: 'Internal Server Error' });
}
