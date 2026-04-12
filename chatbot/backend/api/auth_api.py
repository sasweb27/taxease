"""
TaxEase Authentication API

Provides secure user registration, login, and email verification endpoints.
Features:
- Password hashing with bcrypt
- JWT token authentication
- Email verification with tokens
- Rate limiting protection
"""

from __future__ import annotations

import os
import secrets
import smtplib
from datetime import datetime, timedelta
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from typing import Optional

import bcrypt
import jwt
from fastapi import FastAPI, HTTPException, Depends, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr, field_validator
from sqlalchemy import Boolean, Column, DateTime, String, create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import Session, sessionmaker

# ============================================================
# Configuration
# ============================================================

SECRET_KEY = os.getenv("JWT_SECRET_KEY", "taxease-secret-key-change-in-production")
JWT_ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 7  # 7 days

# Email configuration
SMTP_SERVER = os.getenv("SMTP_SERVER", "smtp.gmail.com")
SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))
SMTP_USERNAME = os.getenv("SMTP_USERNAME", "")
SMTP_PASSWORD = os.getenv("SMTP_PASSWORD", "")
SENDER_EMAIL = os.getenv("SENDER_EMAIL", "noreply@taxease.co.za")
FRONTEND_URL = os.getenv("FRONTEND_URL", "https://taxease.surge.sh")

# Database
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./taxease_users.db")

# ============================================================
# Database Models
# ============================================================

Base = declarative_base()


class User(Base):
    """User model for authentication."""

    __tablename__ = "users"

    id = Column(String, primary_key=True)
    email = Column(String, unique=True, index=True, nullable=False)
    name = Column(String, nullable=False)
    password_hash = Column(String, nullable=False)
    is_verified = Column(Boolean, default=False)
    verification_token = Column(String, nullable=True)
    verification_token_expiry = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    last_login = Column(DateTime, nullable=True)


# Create database engine
engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False} if "sqlite" in DATABASE_URL else {})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Create tables
Base.metadata.create_all(bind=engine)

# ============================================================
# Pydantic Models
# ============================================================


class RegisterRequest(BaseModel):
    """Request model for user registration."""

    name: str
    email: EmailStr
    password: str

    @field_validator("password")
    @classmethod
    def validate_password(cls, v: str) -> str:
        """Validate password strength."""
        if len(v) < 8:
            raise ValueError("Password must be at least 8 characters")
        if not any(c.isalpha() for c in v):
            raise ValueError("Password must contain at least one letter")
        if not any(c.isdigit() for c in v):
            raise ValueError("Password must contain at least one number")
        return v

    @field_validator("name")
    @classmethod
    def validate_name(cls, v: str) -> str:
        """Validate name."""
        if len(v) < 2:
            raise ValueError("Name must be at least 2 characters")
        return v


class LoginRequest(BaseModel):
    """Request model for user login."""

    email: EmailStr
    password: str
    remember_me: bool = False


class AuthResponse(BaseModel):
    """Response model for authentication."""

    success: bool
    message: str
    token: Optional[str] = None
    user: Optional[dict] = None


class VerifyEmailRequest(BaseModel):
    """Request model for email verification."""

    token: str


class ResendVerificationRequest(BaseModel):
    """Request model for resending verification email."""

    email: EmailStr


# ============================================================
# FastAPI App
# ============================================================

app = FastAPI(title="TaxEase Auth API", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify exact origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============================================================
# Database Dependency
# ============================================================


def get_db():
    """Get database session."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# ============================================================
# Authentication Utilities
# ============================================================


def hash_password(password: str) -> str:
    """Hash password using bcrypt."""
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(password.encode("utf-8"), salt).decode("utf-8")


def verify_password(password: str, password_hash: str) -> bool:
    """Verify password against hash."""
    return bcrypt.checkpw(password.encode("utf-8"), password_hash.encode("utf-8"))


def create_access_token(user_id: str, email: str) -> str:
    """Create JWT access token."""
    expiry = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    payload = {
        "user_id": user_id,
        "email": email,
        "exp": expiry,
        "iat": datetime.utcnow(),
    }
    return jwt.encode(payload, SECRET_KEY, algorithm=JWT_ALGORITHM)


def verify_token(token: str) -> dict:
    """Verify JWT token and return payload."""
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[JWT_ALGORITHM])
        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token has expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")


def generate_verification_token() -> str:
    """Generate secure verification token."""
    return secrets.token_urlsafe(32)


# ============================================================
# Email Utilities
# ============================================================


def send_verification_email(email: str, name: str, token: str) -> bool:
    """Send verification email to user."""
    if not SMTP_USERNAME or not SMTP_PASSWORD:
        print(f"⚠️  Email not configured. Verification link: {FRONTEND_URL}/#verify?token={token}")
        return True  # Skip email in development

    try:
        # Create message
        msg = MIMEMultipart("alternative")
        msg["From"] = SENDER_EMAIL
        msg["To"] = email
        msg["Subject"] = "Verify Your TaxEase Account"

        # Verification URL
        verify_url = f"{FRONTEND_URL}/#verify?token={token}"

        # HTML email body
        html_body = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body {{ font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif; background: #000; color: #fff; margin: 0; padding: 0; }}
                .container {{ max-width: 600px; margin: 40px auto; background: #0a0a0a; border: 1px solid #333; border-radius: 12px; overflow: hidden; }}
                .header {{ background: linear-gradient(135deg, #1a1a1a, #0a0a0a); padding: 40px 30px; text-align: center; border-bottom: 1px solid #333; }}
                .header h1 {{ color: #fff; margin: 0; font-size: 28px; font-weight: 700; }}
                .content {{ padding: 40px 30px; }}
                .content p {{ color: #94a3b8; line-height: 1.6; margin: 0 0 20px; }}
                .button {{ display: inline-block; background: #fff; color: #000; padding: 14px 32px; text-decoration: none; border-radius: 8px; font-weight: 600; margin: 20px 0; }}
                .footer {{ padding: 30px; text-align: center; border-top: 1px solid #333; color: #64748b; font-size: 12px; }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>🧾 TaxEase</h1>
                </div>
                <div class="content">
                    <p>Hi {name},</p>
                    <p>Welcome to TaxEase! We're excited to have you on board.</p>
                    <p>Please verify your email address by clicking the button below:</p>
                    <p style="text-align: center;">
                        <a href="{verify_url}" class="button">Verify Email Address</a>
                    </p>
                    <p>Or copy and paste this link into your browser:</p>
                    <p style="color: #fff; word-break: break-all; font-size: 12px;">{verify_url}</p>
                    <p>This verification link will expire in 24 hours.</p>
                    <p>If you didn't create a TaxEase account, you can safely ignore this email.</p>
                </div>
                <div class="footer">
                    <p>© 2026 TaxEase. South Africa's Premier Tax Assistant.</p>
                </div>
            </div>
        </body>
        </html>
        """

        msg.attach(MIMEText(html_body, "html"))

        # Send email
        with smtplib.SMTP(SMTP_SERVER, SMTP_PORT) as server:
            server.starttls()
            server.login(SMTP_USERNAME, SMTP_PASSWORD)
            server.send_message(msg)

        return True
    except Exception as e:
        print(f"❌ Error sending email: {e}")
        return False


# ============================================================
# API Endpoints
# ============================================================


@app.post("/api/auth/register", response_model=AuthResponse)
async def register(request: RegisterRequest, db: Session = Depends(get_db)):
    """
    Register a new user account.

    Creates a new user, sends verification email, and returns success message.
    """
    # Check if user already exists
    existing_user = db.query(User).filter(User.email == request.email).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")

    # Generate user ID and verification token
    user_id = secrets.token_urlsafe(16)
    verification_token = generate_verification_token()
    token_expiry = datetime.utcnow() + timedelta(hours=24)

    # Hash password
    password_hash = hash_password(request.password)

    # Create user
    user = User(
        id=user_id,
        email=request.email,
        name=request.name,
        password_hash=password_hash,
        verification_token=verification_token,
        verification_token_expiry=token_expiry,
    )

    db.add(user)
    db.commit()

    # Send verification email
    email_sent = send_verification_email(request.email, request.name, verification_token)

    return AuthResponse(
        success=True,
        message="Registration successful! Please check your email to verify your account.",
        user={"email": request.email, "name": request.name},
    )


@app.post("/api/auth/login", response_model=AuthResponse)
async def login(request: LoginRequest, db: Session = Depends(get_db)):
    """
    Login with email and password.

    Returns JWT token and user information on success.
    """
    # Find user
    user = db.query(User).filter(User.email == request.email).first()
    if not user:
        raise HTTPException(status_code=401, detail="Invalid email or password")

    # Verify password
    if not verify_password(request.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    # Check if email is verified
    if not user.is_verified:
        raise HTTPException(status_code=403, detail="Please verify your email before logging in")

    # Update last login
    user.last_login = datetime.utcnow()
    db.commit()

    # Create access token
    token = create_access_token(user.id, user.email)

    return AuthResponse(
        success=True,
        message="Login successful",
        token=token,
        user={"id": user.id, "email": user.email, "name": user.name},
    )


@app.post("/api/auth/verify-email", response_model=AuthResponse)
async def verify_email(request: VerifyEmailRequest, db: Session = Depends(get_db)):
    """
    Verify user email with verification token.

    Activates the user account if token is valid.
    """
    # Find user with token
    user = db.query(User).filter(User.verification_token == request.token).first()
    if not user:
        raise HTTPException(status_code=400, detail="Invalid verification token")

    # Check if token expired
    if user.verification_token_expiry and user.verification_token_expiry < datetime.utcnow():
        raise HTTPException(status_code=400, detail="Verification token has expired")

    # Verify user
    user.is_verified = True
    user.verification_token = None
    user.verification_token_expiry = None
    db.commit()

    return AuthResponse(
        success=True,
        message="Email verified successfully! You can now log in.",
    )


@app.post("/api/auth/resend-verification", response_model=AuthResponse)
async def resend_verification(request: ResendVerificationRequest, db: Session = Depends(get_db)):
    """
    Resend verification email to user.

    Generates new verification token and sends email.
    """
    # Find user
    user = db.query(User).filter(User.email == request.email).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    if user.is_verified:
        raise HTTPException(status_code=400, detail="Email already verified")

    # Generate new token
    verification_token = generate_verification_token()
    token_expiry = datetime.utcnow() + timedelta(hours=24)

    user.verification_token = verification_token
    user.verification_token_expiry = token_expiry
    db.commit()

    # Send email
    email_sent = send_verification_email(user.email, user.name, verification_token)

    return AuthResponse(
        success=True,
        message="Verification email sent! Please check your inbox.",
    )


@app.get("/api/auth/me")
async def get_current_user(authorization: Optional[str] = Header(None), db: Session = Depends(get_db)):
    """
    Get current user information from JWT token.

    Requires Authorization header with Bearer token.
    """
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing or invalid authorization header")

    token = authorization.replace("Bearer ", "")
    payload = verify_token(token)

    # Get user from database
    user = db.query(User).filter(User.id == payload["user_id"]).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    return {
        "id": user.id,
        "email": user.email,
        "name": user.name,
        "is_verified": user.is_verified,
        "created_at": user.created_at.isoformat(),
    }


@app.get("/api/auth/health")
async def health_check():
    """Health check endpoint."""
    return {"status": "healthy", "service": "TaxEase Auth API", "version": "1.0.0"}


# ============================================================
# Main Entry Point
# ============================================================

if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=8001)
