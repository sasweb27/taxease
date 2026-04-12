import { db } from '../../database';
import { users, emailVerificationTokens } from '../../database/schema';
import { eq, and, gt } from 'drizzle-orm';
import { randomBytes } from 'crypto';
import bcrypt from 'bcrypt';
import { logger } from '../../shared/logger';
import { EmailService } from '../email/service';

const emailService = new EmailService();
const SALT_ROUNDS = 12;
const VERIFICATION_TOKEN_EXPIRY_HOURS = 24;

export class AuthService {
    /**
     * Register a new user account.
     * - Hashes password with bcrypt
     * - Creates user row
     * - Generates email verification token
     * - Sends verification email
     */
    async register(data: {
        email: string;
        password: string;
        firstName: string;
        lastName: string;
    }) {
        // Check if email already exists
        const existing = await db
            .select({ id: users.id })
            .from(users)
            .where(eq(users.email, data.email.toLowerCase()))
            .limit(1);

        if (existing.length > 0) {
            throw new AppError('An account with this email already exists', 409);
        }

        // Hash password
        const passwordHash = await bcrypt.hash(data.password, SALT_ROUNDS);

        // Create user
        const [user] = await db
            .insert(users)
            .values({
                email: data.email.toLowerCase(),
                passwordHash,
                firstName: data.firstName,
                lastName: data.lastName,
                role: 'user',
                isVerified: false,
            })
            .returning();

        // Generate verification token
        const token = randomBytes(32).toString('hex');
        const expiresAt = new Date();
        expiresAt.setHours(expiresAt.getHours() + VERIFICATION_TOKEN_EXPIRY_HOURS);

        await db.insert(emailVerificationTokens).values({
            userId: user.id,
            token,
            expiresAt,
        });

        // Send verification email
        const name = data.firstName || 'there';
        await emailService.sendVerificationEmail(data.email, name, token);

        logger.info({ userId: user.id, email: data.email }, 'New user registered');

        return {
            userId: user.id,
            email: user.email,
            message: 'Account created. Please check your email to verify your account.',
        };
    }

    /**
     * Login with email and password.
     * Returns a JWT payload (signed by the route handler via Fastify JWT).
     */
    async login(email: string, password: string) {
        const [user] = await db
            .select()
            .from(users)
            .where(eq(users.email, email.toLowerCase()))
            .limit(1);

        if (!user) {
            throw new AppError('Invalid email or password', 401);
        }

        // Verify password
        const isValid = await bcrypt.compare(password, user.passwordHash);
        if (!isValid) {
            throw new AppError('Invalid email or password', 401);
        }

        // Check if email is verified
        if (!user.isVerified) {
            throw new AppError(
                'Please verify your email before logging in. Check your inbox for the verification link.',
                403,
                'email_not_verified'
            );
        }

        // Return user payload for JWT signing (route handler signs the token)
        return {
            userId: user.id,
            email: user.email,
            role: user.role,
            firstName: user.firstName,
            lastName: user.lastName,
        };
    }

    /**
     * Verify email using the token from the verification email.
     */
    async verifyEmail(token: string) {
        // Find valid, unused token that hasn't expired
        const [tokenRecord] = await db
            .select()
            .from(emailVerificationTokens)
            .where(
                and(
                    eq(emailVerificationTokens.token, token),
                    gt(emailVerificationTokens.expiresAt, new Date())
                )
            )
            .limit(1);

        if (!tokenRecord) {
            throw new AppError('Invalid or expired verification token', 400);
        }

        if (tokenRecord.usedAt) {
            throw new AppError('This verification link has already been used', 400);
        }

        // Mark token as used
        await db
            .update(emailVerificationTokens)
            .set({ usedAt: new Date() })
            .where(eq(emailVerificationTokens.id, tokenRecord.id));

        // Mark user as verified
        const [user] = await db
            .update(users)
            .set({ isVerified: true, updatedAt: new Date() })
            .where(eq(users.id, tokenRecord.userId))
            .returning();

        // Send welcome email
        const name = user.firstName || 'there';
        await emailService.sendWelcomeEmail(user.email, name);

        logger.info({ userId: user.id }, 'Email verified successfully');

        return {
            message: 'Email verified successfully! You can now log in.',
            userId: user.id,
        };
    }

    /**
     * Resend verification email for users who haven't verified yet.
     */
    async resendVerification(email: string) {
        const [user] = await db
            .select()
            .from(users)
            .where(eq(users.email, email.toLowerCase()))
            .limit(1);

        if (!user) {
            // Don't reveal if email exists or not
            return { message: 'If an account exists with this email, a verification email has been sent.' };
        }

        if (user.isVerified) {
            return { message: 'This email is already verified. You can log in.' };
        }

        // Generate new token
        const token = randomBytes(32).toString('hex');
        const expiresAt = new Date();
        expiresAt.setHours(expiresAt.getHours() + VERIFICATION_TOKEN_EXPIRY_HOURS);

        await db.insert(emailVerificationTokens).values({
            userId: user.id,
            token,
            expiresAt,
        });

        // Send verification email
        const name = user.firstName || 'there';
        await emailService.sendVerificationEmail(email, name, token);

        return { message: 'If an account exists with this email, a verification email has been sent.' };
    }

    /**
     * Get the current user's profile.
     */
    async me(userId: string) {
        const [user] = await db
            .select({
                id: users.id,
                email: users.email,
                firstName: users.firstName,
                lastName: users.lastName,
                role: users.role,
                isVerified: users.isVerified,
                createdAt: users.createdAt,
            })
            .from(users)
            .where(eq(users.id, userId))
            .limit(1);

        if (!user) {
            throw new AppError('User not found', 404);
        }

        return user;
    }
}

/**
 * Custom application error with HTTP status code support.
 */
export class AppError extends Error {
    statusCode: number;
    code?: string;

    constructor(message: string, statusCode: number = 500, code?: string) {
        super(message);
        this.statusCode = statusCode;
        this.code = code;
        this.name = 'AppError';
    }
}
