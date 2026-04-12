/**
 * TaxEase Email Templates
 * Styled HTML email templates with modern design
 */

const baseStyles = `
  body { margin: 0; padding: 0; background-color: #f4f7fa; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; }
  .container { max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 24px rgba(0,0,0,0.08); }
  .header { background: linear-gradient(135deg, #1a365d 0%, #2563eb 100%); padding: 40px 32px; text-align: center; }
  .header h1 { color: #ffffff; margin: 0; font-size: 28px; font-weight: 700; letter-spacing: -0.5px; }
  .header p { color: rgba(255,255,255,0.85); margin: 8px 0 0; font-size: 14px; }
  .body { padding: 40px 32px; }
  .body h2 { color: #1a365d; font-size: 22px; margin: 0 0 16px; }
  .body p { color: #4a5568; font-size: 15px; line-height: 1.7; margin: 0 0 16px; }
  .btn { display: inline-block; background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%); color: #ffffff !important; text-decoration: none; padding: 14px 36px; border-radius: 8px; font-weight: 600; font-size: 15px; margin: 8px 0 24px; }
  .btn:hover { background: linear-gradient(135deg, #1d4ed8 0%, #1e40af 100%); }
  .code-box { background: #f0f4ff; border: 2px dashed #2563eb; border-radius: 8px; padding: 16px; text-align: center; margin: 16px 0 24px; }
  .code-box code { font-size: 28px; font-weight: 700; color: #1a365d; letter-spacing: 4px; }
  .footer { background: #f8fafc; padding: 24px 32px; text-align: center; border-top: 1px solid #e2e8f0; }
  .footer p { color: #94a3b8; font-size: 12px; margin: 0; line-height: 1.6; }
`;

const wrapTemplate = (content: string): string => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>${baseStyles}</style>
</head>
<body>
  <div style="padding: 24px 16px;">
    <div class="container">
      <div class="header">
        <h1>TaxEase</h1>
        <p>Smart Municipal Billing &amp; Tax Management</p>
      </div>
      ${content}
    </div>
  </div>
</body>
</html>
`;

export const verificationEmailTemplate = (name: string, verifyUrl: string, token: string): string => {
  return wrapTemplate(`
    <div class="body">
      <h2>Welcome, ${name}! 👋</h2>
      <p>Thanks for creating your TaxEase account. To get started, please verify your email address by clicking the button below.</p>
      <div style="text-align: center;">
        <a href="${verifyUrl}" class="btn">Verify My Email</a>
      </div>
      <p>Or copy and paste this link into your browser:</p>
      <p style="word-break: break-all; font-size: 13px; color: #2563eb;">${verifyUrl}</p>
      <div class="code-box">
        <p style="margin: 0 0 8px; font-size: 13px; color: #64748b;">Your verification token:</p>
        <code>${token}</code>
      </div>
      <p style="font-size: 13px; color: #94a3b8;">This link expires in 24 hours. If you didn't create an account, you can safely ignore this email.</p>
    </div>
    <div class="footer">
      <p>&copy; ${new Date().getFullYear()} TaxEase. All rights reserved.<br/>South Africa's Smart Municipal Billing Platform</p>
    </div>
  `);
};

export const welcomeEmailTemplate = (name: string, loginUrl: string): string => {
  return wrapTemplate(`
    <div class="body">
      <h2>You're All Set, ${name}! 🎉</h2>
      <p>Your email has been verified and your TaxEase account is ready to go. Here's what you can do now:</p>
      <ul style="color: #4a5568; font-size: 15px; line-height: 2; padding-left: 20px;">
        <li>📄 Upload and manage your municipal bills</li>
        <li>🔍 Get AI-powered bill analysis and overcharge detection</li>
        <li>📊 Track your rates, water, and electricity usage</li>
        <li>⚖️ File objections with guided step-by-step assistance</li>
      </ul>
      <div style="text-align: center;">
        <a href="${loginUrl}" class="btn">Go to Dashboard</a>
      </div>
    </div>
    <div class="footer">
      <p>&copy; ${new Date().getFullYear()} TaxEase. All rights reserved.<br/>South Africa's Smart Municipal Billing Platform</p>
    </div>
  `);
};

export const passwordResetEmailTemplate = (name: string, resetUrl: string): string => {
  return wrapTemplate(`
    <div class="body">
      <h2>Password Reset Request</h2>
      <p>Hi ${name}, we received a request to reset your password. Click the button below to choose a new password.</p>
      <div style="text-align: center;">
        <a href="${resetUrl}" class="btn">Reset Password</a>
      </div>
      <p>Or copy and paste this link into your browser:</p>
      <p style="word-break: break-all; font-size: 13px; color: #2563eb;">${resetUrl}</p>
      <p style="font-size: 13px; color: #94a3b8;">This link expires in 1 hour. If you didn't request a password reset, you can safely ignore this email — your password won't be changed.</p>
    </div>
    <div class="footer">
      <p>&copy; ${new Date().getFullYear()} TaxEase. All rights reserved.<br/>South Africa's Smart Municipal Billing Platform</p>
    </div>
  `);
};
