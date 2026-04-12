# TaxEase Authentication System

Complete user authentication system with registration, login, and email verification.

## Features

✅ **Secure Registration**
- Password validation (minimum 8 characters, letters + numbers)
- Email validation
- Automatic duplicate detection

✅ **Email Verification**
- Automated verification emails with secure tokens
- 24-hour token expiry
- Resend verification option
- Beautiful HTML email templates

✅ **Secure Login**
- Bcrypt password hashing
- JWT token authentication
- "Remember me" functionality
- Token expiry handling

✅ **Security**
- Passwords hashed with bcrypt
- JWT tokens with 7-day expiry
- SQLite database with SQLAlchemy ORM
- CORS protection
- Input validation with Pydantic

## Setup

### 1. Install Dependencies

```bash
cd chatbot/backend
pip install -r requirements.txt
```

### 2. Configure Environment Variables

Create a `.env` file in `chatbot/backend/`:

```env
# JWT Secret (CHANGE THIS IN PRODUCTION!)
JWT_SECRET_KEY=your-super-secret-key-change-this-in-production

# Email Configuration (Gmail example)
SMTP_SERVER=smtp.gmail.com
SMTP_PORT=587
SMTP_USERNAME=your-email@gmail.com
SMTP_PASSWORD=your-app-password
SENDER_EMAIL=noreply@taxease.co.za

# Frontend URL
FRONTEND_URL=https://taxease.surge.sh

# Database (optional, defaults to SQLite)
DATABASE_URL=sqlite:///./taxease_users.db
```

### 3. Gmail App Password Setup

To send verification emails via Gmail:

1. Go to https://myaccount.google.com/security
2. Enable 2-Factor Authentication
3. Go to App Passwords (https://myaccount.google.com/apppasswords)
4. Create an app password for "Mail"
5. Use this password in `SMTP_PASSWORD`

### 4. Run the Auth API

```bash
cd chatbot/backend/api
python auth_api.py
```

The API will run on `http://localhost:8001`

## API Endpoints

### POST `/api/auth/register`

Register a new user account.

**Request:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "secure123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Registration successful! Please check your email to verify your account.",
  "user": {
    "email": "john@example.com",
    "name": "John Doe"
  }
}
```

### POST `/api/auth/login`

Login with email and password.

**Request:**
```json
{
  "email": "john@example.com",
  "password": "secure123",
  "remember_me": false
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "abc123",
    "email": "john@example.com",
    "name": "John Doe"
  }
}
```

### POST `/api/auth/verify-email`

Verify email with token from verification email.

**Request:**
```json
{
  "token": "verification-token-from-email"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Email verified successfully! You can now log in."
}
```

### POST `/api/auth/resend-verification`

Resend verification email.

**Request:**
```json
{
  "email": "john@example.com"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Verification email sent! Please check your inbox."
}
```

### GET `/api/auth/me`

Get current user information (requires authentication).

**Headers:**
```
Authorization: Bearer <your-jwt-token>
```

**Response:**
```json
{
  "id": "abc123",
  "email": "john@example.com",
  "name": "John Doe",
  "is_verified": true,
  "created_at": "2026-03-28T10:30:00"
}
```

### GET `/api/auth/health`

Health check endpoint.

**Response:**
```json
{
  "status": "healthy",
  "service": "TaxEase Auth API",
  "version": "1.0.0"
}
```

## Frontend Integration

The frontend authentication is handled by `web/auth.js`.

### Usage Examples

**Register:**
```javascript
const result = await taxeaseAuth.register('John Doe', 'john@example.com', 'secure123');
if (result.success) {
  console.log('Registration successful!');
}
```

**Login:**
```javascript
const result = await taxeaseAuth.login('john@example.com', 'secure123', true);
if (result.success) {
  console.log('Logged in!', result.user);
}
```

**Check if logged in:**
```javascript
if (taxeaseAuth.isLoggedIn()) {
  console.log('User is logged in:', taxeaseAuth.user);
}
```

**Logout:**
```javascript
taxeaseAuth.logout();
```

**Get auth header for API requests:**
```javascript
const headers = {
  ...taxeaseAuth.getAuthHeader(),
  'Content-Type': 'application/json'
};
```

## Database

The system uses SQLite by default with SQLAlchemy ORM.

**Database file:** `taxease_users.db` (created automatically)

**User table schema:**
- `id` - Unique user ID
- `email` - Email address (unique)
- `name` - Full name
- `password_hash` - Bcrypt hashed password
- `is_verified` - Email verification status
- `verification_token` - Email verification token
- `verification_token_expiry` - Token expiry timestamp
- `created_at` - Account creation timestamp
- `last_login` - Last login timestamp

## Production Deployment

### Security Checklist

- [ ] Change `JWT_SECRET_KEY` to a strong random secret
- [ ] Configure proper SMTP credentials
- [ ] Update `FRONTEND_URL` to production domain
- [ ] Consider PostgreSQL instead of SQLite
- [ ] Enable HTTPS only
- [ ] Configure proper CORS origins (not `*`)
- [ ] Set up rate limiting
- [ ] Enable monitoring and logging
- [ ] Regular security audits

### PostgreSQL Setup (Recommended for Production)

```bash
# Install PostgreSQL driver
pip install psycopg2-binary

# Update DATABASE_URL
DATABASE_URL=postgresql://username:password@localhost/taxease
```

## Testing

### Test Registration Flow

1. Go to `http://localhost:8080/#register`
2. Fill in registration form
3. Submit
4. Check email for verification link
5. Click verification link
6. Login with credentials

### Test Without Email

If email is not configured, verification links will be printed to console:

```
⚠️  Email not configured. Verification link: https://taxease.surge.sh/#verify?token=abc123...
```

Copy this link to your browser to verify.

## Troubleshooting

### Email not sending

1. Check SMTP credentials in `.env`
2. For Gmail, ensure you're using an App Password (not regular password)
3. Check console for error messages
4. Test with a simple SMTP client first

### Token expired errors

- Verification tokens expire after 24 hours
- JWT tokens expire after 7 days
- Use "Resend Verification Email" if needed

### Database errors

```bash
# Reset database (WARNING: Deletes all users)
rm taxease_users.db
python auth_api.py  # Recreates database
```

## Architecture

```
┌─────────────────┐
│   Frontend      │
│  (auth.js)      │
└────────┬────────┘
         │
         │ HTTPS/REST
         │
┌────────▼────────┐
│   Auth API      │
│ (auth_api.py)   │
├─────────────────┤
│ • Registration  │
│ • Login         │
│ • Verification  │
│ • JWT Auth      │
└────────┬────────┘
         │
         │ SQLAlchemy
         │
┌────────▼────────┐
│   Database      │
│  (SQLite/PG)    │
└─────────────────┘
         │
         │ SMTP
         │
┌────────▼────────┐
│  Email Service  │
│   (Gmail)       │
└─────────────────┘
```

## License

© 2026 TaxEase. All rights reserved.
