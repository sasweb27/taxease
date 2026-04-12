import nodemailer from 'nodemailer';
import { config } from '../../config';
import { logger } from '../../shared/logger';
import {
    verificationEmailTemplate,
    welcomeEmailTemplate,
    passwordResetEmailTemplate,
} from './templates';

let transporter: nodemailer.Transporter;

/**
 * Initialize the email transporter.
 * In development with no SMTP_USER set, auto-creates an Ethereal test account.
 */
async function getTransporter(): Promise<nodemailer.Transporter> {
    if (transporter) return transporter;

    // If no SMTP user is configured, create an Ethereal test account for dev
    if (!config.smtp.user) {
        const testAccount = await nodemailer.createTestAccount();
        logger.info(
            {
                user: testAccount.user,
                pass: testAccount.pass,
                web: testAccount.web,
            },
            '📧 Ethereal test email account created. View sent emails at: https://ethereal.email/login'
        );

        transporter = nodemailer.createTransport({
            host: 'smtp.ethereal.email',
            port: 587,
            secure: false,
            auth: {
                user: testAccount.user,
                pass: testAccount.pass,
            },
        });
    } else {
        transporter = nodemailer.createTransport({
            host: config.smtp.host,
            port: config.smtp.port,
            secure: config.smtp.port === 465,
            auth: {
                user: config.smtp.user,
                pass: config.smtp.pass,
            },
        });
    }

    return transporter;
}

export class EmailService {
    /**
     * Send the email verification email with a styled HTML template.
     */
    async sendVerificationEmail(to: string, name: string, token: string): Promise<void> {
        const verifyUrl = `${config.appUrl}/api/v1/auth/verify-email?token=${token}`;
        const html = verificationEmailTemplate(name, verifyUrl, token);

        await this.send({
            to,
            subject: 'Verify your TaxEase account',
            html,
        });

        logger.info({ to }, '📧 Verification email sent');
    }

    /**
     * Send the welcome email after successful verification.
     */
    async sendWelcomeEmail(to: string, name: string): Promise<void> {
        const loginUrl = `${config.appUrl}`;
        const html = welcomeEmailTemplate(name, loginUrl);

        await this.send({
            to,
            subject: 'Welcome to TaxEase! 🎉',
            html,
        });

        logger.info({ to }, '📧 Welcome email sent');
    }

    /**
     * Send password reset email (future use).
     */
    async sendPasswordResetEmail(to: string, name: string, token: string): Promise<void> {
        const resetUrl = `${config.appUrl}/reset-password?token=${token}`;
        const html = passwordResetEmailTemplate(name, resetUrl);

        await this.send({
            to,
            subject: 'Reset your TaxEase password',
            html,
        });

        logger.info({ to }, '📧 Password reset email sent');
    }

    /**
     * Internal send method — handles transporter init and Ethereal preview URLs.
     */
    private async send(options: { to: string; subject: string; html: string }): Promise<void> {
        try {
            const transport = await getTransporter();
            const info = await transport.sendMail({
                from: `"TaxEase" <${config.smtp.from}>`,
                to: options.to,
                subject: options.subject,
                html: options.html,
            });

            // If using Ethereal, log the preview URL
            const previewUrl = nodemailer.getTestMessageUrl(info);
            if (previewUrl) {
                logger.info({ previewUrl }, '🔗 Preview email at Ethereal');
            }
        } catch (error) {
            logger.error({ error, to: options.to }, '❌ Failed to send email');
            throw new Error(`Failed to send email to ${options.to}`);
        }
    }
}
