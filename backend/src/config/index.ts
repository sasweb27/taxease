import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

const configSchema = z.object({
    env: z.enum(['development', 'production', 'test']).default('development'),
    port: z.coerce.number().default(3000),
    db: z.object({
        connectionString: z.string().min(1, 'DATABASE_URL is required'),
        maxConnections: z.coerce.number().default(20),
    }),
    jwt: z.object({
        secret: z.string().min(1, 'JWT_SECRET is required'),
        expiresIn: z.string().default('7d'),
    }),
    smtp: z.object({
        host: z.string().default('smtp.ethereal.email'),
        port: z.coerce.number().default(587),
        user: z.string().default(''),
        pass: z.string().default(''),
        from: z.string().default('noreply@taxease.co.za'),
    }),
    appUrl: z.string().default('http://localhost:3000'),
    logLevel: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
});

const parseConfig = () => {
    const parsed = configSchema.safeParse({
        env: process.env.NODE_ENV,
        port: process.env.PORT,
        db: {
            connectionString: process.env.DATABASE_URL,
            maxConnections: process.env.DB_MAX_CONNECTIONS,
        },
        jwt: {
            secret: process.env.JWT_SECRET,
            expiresIn: process.env.JWT_EXPIRES_IN,
        },
        smtp: {
            host: process.env.SMTP_HOST,
            port: process.env.SMTP_PORT,
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
            from: process.env.SMTP_FROM,
        },
        appUrl: process.env.APP_URL,
        logLevel: process.env.LOG_LEVEL,
    });

    if (!parsed.success) {
        console.error('Invalid configuration:', parsed.error.format());
        process.exit(1);
    }

    return parsed.data;
};

export const config = parseConfig();
export type Config = z.infer<typeof configSchema>;
