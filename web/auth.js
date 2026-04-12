/**
 * TaxEase Authentication Client
 *
 * Handles user registration, login, email verification, and session management.
 * Uses localStorage for the static demo. When a real backend is deployed,
 * set TaxEaseAuth.API_URL to the backend URL and it will use the API instead.
 */

class TaxEaseAuth {
    constructor() {
        // Set to your deployed backend URL to use the real API, e.g.:
        // 'https://api.taxease.co.za/api/v1/auth'
        // Leave empty string to use localStorage-based demo mode.
        this.apiUrl = '';

        this.token = localStorage.getItem('taxease_token');
        this.user = JSON.parse(localStorage.getItem('taxease_user') || 'null');
    }

    /**
     * Check if we're in demo mode (no backend configured)
     */
    get isDemoMode() {
        return !this.apiUrl;
    }

    // ========================================================
    // CORE AUTH METHODS (Demo mode with localStorage fallback)
    // ========================================================

    /**
     * Register a new user account
     */
    async register(name, email, password) {
        if (this.isDemoMode) {
            return this._demoRegister(name, email, password);
        }

        try {
            const [firstName, ...lastParts] = name.split(' ');
            const lastName = lastParts.join(' ') || '';

            const response = await fetch(`${this.apiUrl}/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password, firstName, lastName }),
            });

            const data = await response.json();
            if (!response.ok) throw new Error(data.error || data.detail || 'Registration failed');

            return { success: true, message: data.message || 'Account created! Check your email to verify.', email };
        } catch (error) {
            console.error('Registration error:', error);
            return { success: false, message: error.message };
        }
    }

    /**
     * Login with email and password
     */
    async login(email, password, rememberMe = false) {
        if (this.isDemoMode) {
            return this._demoLogin(email, password);
        }

        try {
            const response = await fetch(`${this.apiUrl}/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });

            const data = await response.json();
            if (!response.ok) throw new Error(data.error || data.detail || 'Login failed');

            this.token = data.token;
            this.user = data.user;
            localStorage.setItem('taxease_token', data.token);
            localStorage.setItem('taxease_user', JSON.stringify(data.user));

            return { success: true, message: 'Login successful', user: data.user };
        } catch (error) {
            console.error('Login error:', error);
            return { success: false, message: error.message };
        }
    }

    /**
     * Verify email with token
     */
    async verifyEmail(token) {
        if (this.isDemoMode) {
            return this._demoVerifyEmail(token);
        }

        try {
            const response = await fetch(`${this.apiUrl}/verify-email?token=${token}`);
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || data.detail || 'Verification failed');
            return { success: true, message: data.message };
        } catch (error) {
            console.error('Verification error:', error);
            return { success: false, message: error.message };
        }
    }

    /**
     * Resend verification email
     */
    async resendVerification(email) {
        if (this.isDemoMode) {
            return this._demoResendVerification(email);
        }

        try {
            const response = await fetch(`${this.apiUrl}/resend-verification`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email }),
            });

            const data = await response.json();
            if (!response.ok) throw new Error(data.error || data.detail || 'Failed to resend verification email');
            return { success: true, message: data.message };
        } catch (error) {
            console.error('Resend verification error:', error);
            return { success: false, message: error.message };
        }
    }

    /**
     * Get current user information
     */
    async getCurrentUser() {
        if (this.isDemoMode) {
            return this.user;
        }

        if (!this.token) return null;

        try {
            const response = await fetch(`${this.apiUrl}/me`, {
                headers: { 'Authorization': `Bearer ${this.token}` },
            });

            if (!response.ok) {
                this.logout();
                return null;
            }

            const user = await response.json();
            this.user = user;
            localStorage.setItem('taxease_user', JSON.stringify(user));
            return user;
        } catch (error) {
            console.error('Get current user error:', error);
            return null;
        }
    }

    /**
     * Logout user
     */
    logout() {
        this.token = null;
        this.user = null;
        localStorage.removeItem('taxease_token');
        localStorage.removeItem('taxease_user');
    }

    /**
     * Check if user is logged in
     */
    isLoggedIn() {
        return !!this.token && !!this.user;
    }

    /**
     * Get authorization header for API requests
     */
    getAuthHeader() {
        if (!this.token) return {};
        return { 'Authorization': `Bearer ${this.token}` };
    }

    // ========================================================
    // DEMO MODE: localStorage-based account management
    // ========================================================

    _getAccounts() {
        try {
            return JSON.parse(localStorage.getItem('taxease_accounts') || '{}');
        } catch {
            return {};
        }
    }

    _saveAccounts(accounts) {
        localStorage.setItem('taxease_accounts', JSON.stringify(accounts));
    }

    _demoRegister(name, email, password) {
        // Simulate processing delay
        const accounts = this._getAccounts();
        const emailLower = email.toLowerCase();

        // Check duplicate
        if (accounts[emailLower]) {
            return { success: false, message: 'An account with this email already exists.' };
        }

        // Validate password
        if (password.length < 8) {
            return { success: false, message: 'Password must be at least 8 characters.' };
        }

        // Create account
        accounts[emailLower] = {
            id: 'user_' + Date.now(),
            name: name,
            email: emailLower,
            // In demo mode we store a simple hash — NOT secure, just for demo functionality
            passwordHash: this._simpleHash(password),
            isVerified: true, // Auto-verify in demo mode
            createdAt: new Date().toISOString(),
        };

        this._saveAccounts(accounts);

        // Auto-login after registration in demo mode
        const user = {
            id: accounts[emailLower].id,
            name: accounts[emailLower].name,
            email: accounts[emailLower].email,
        };
        this.token = 'demo_token_' + Date.now();
        this.user = user;
        localStorage.setItem('taxease_token', this.token);
        localStorage.setItem('taxease_user', JSON.stringify(user));

        return {
            success: true,
            message: '✅ Account created successfully! You are now logged in.',
            email: emailLower,
            autoLogin: true,
        };
    }

    _demoLogin(email, password) {
        const accounts = this._getAccounts();
        const emailLower = email.toLowerCase();
        const account = accounts[emailLower];

        if (!account) {
            return { success: false, message: 'Invalid email or password.' };
        }

        if (account.passwordHash !== this._simpleHash(password)) {
            return { success: false, message: 'Invalid email or password.' };
        }

        // Set session
        const user = {
            id: account.id,
            name: account.name,
            email: account.email,
        };
        this.token = 'demo_token_' + Date.now();
        this.user = user;
        localStorage.setItem('taxease_token', this.token);
        localStorage.setItem('taxease_user', JSON.stringify(user));

        return { success: true, message: 'Login successful!', user };
    }

    _demoVerifyEmail(_token) {
        return { success: true, message: 'Email verified successfully (demo mode).' };
    }

    _demoResendVerification(_email) {
        return { success: true, message: 'Verification email sent (demo mode).' };
    }

    /**
     * Simple string hash for demo passwords. NOT cryptographically secure.
     * Only used for localStorage demo mode.
     */
    _simpleHash(str) {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash; // Convert to 32-bit integer
        }
        return 'demo_' + Math.abs(hash).toString(36);
    }
}

// Initialize auth client
const taxeaseAuth = new TaxEaseAuth();

// ============================================================
// UI Event Handlers
// ============================================================

document.addEventListener('DOMContentLoaded', () => {
    // Registration form
    const registerForm = document.getElementById('register-form');
    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const name = document.getElementById('register-name').value.trim();
            const email = document.getElementById('register-email').value.trim();
            const password = document.getElementById('register-password').value;
            const passwordConfirm = document.getElementById('register-password-confirm').value;

            const errorDiv = document.getElementById('register-error');
            const successDiv = document.getElementById('register-success');
            const submitBtn = document.getElementById('register-submit-btn');

            // Hide previous messages
            errorDiv.classList.add('hidden');
            successDiv.classList.add('hidden');

            // Validate passwords match
            if (password !== passwordConfirm) {
                errorDiv.textContent = 'Passwords do not match';
                errorDiv.classList.remove('hidden');
                return;
            }

            // Validate password strength
            if (password.length < 8) {
                errorDiv.textContent = 'Password must be at least 8 characters';
                errorDiv.classList.remove('hidden');
                return;
            }

            // Disable submit button
            submitBtn.disabled = true;
            submitBtn.textContent = 'Creating Account...';

            // Small delay for UX feel
            await new Promise(r => setTimeout(r, 800));

            // Register user
            const result = await taxeaseAuth.register(name, email, password);

            // Re-enable submit button
            submitBtn.disabled = false;
            submitBtn.textContent = 'Create Account';

            if (result.success) {
                successDiv.textContent = result.message;
                successDiv.classList.remove('hidden');
                registerForm.reset();

                // If auto-login (demo mode), go straight to dashboard
                if (result.autoLogin) {
                    setTimeout(() => {
                        window.location.hash = 'dashboard';
                        updateUIForLoggedInUser(taxeaseAuth.user);
                    }, 1500);
                } else {
                    // Redirect to verification page after 2 seconds
                    setTimeout(() => {
                        const verifyEmailEl = document.getElementById('verify-email-address');
                        if (verifyEmailEl) verifyEmailEl.textContent = email;
                        window.location.hash = 'verify-email';
                    }, 2000);
                }
            } else {
                errorDiv.textContent = result.message;
                errorDiv.classList.remove('hidden');
            }
        });
    }

    // Login form
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const email = document.getElementById('login-email').value.trim();
            const password = document.getElementById('login-password').value;
            const rememberMe = document.getElementById('login-remember')?.checked || false;

            const errorDiv = document.getElementById('login-error');
            const submitBtn = document.getElementById('login-submit-btn');

            // Hide previous error
            errorDiv.classList.add('hidden');

            // Disable submit button
            submitBtn.disabled = true;
            submitBtn.textContent = 'Signing In...';

            // Small delay for UX feel
            await new Promise(r => setTimeout(r, 600));

            // Login user
            const result = await taxeaseAuth.login(email, password, rememberMe);

            // Re-enable submit button
            submitBtn.disabled = false;
            submitBtn.textContent = 'Sign In';

            if (result.success) {
                // Redirect to dashboard
                window.location.hash = 'dashboard';
                updateUIForLoggedInUser(result.user);
            } else {
                errorDiv.textContent = result.message;
                errorDiv.classList.remove('hidden');
            }
        });
    }

    // Resend verification button
    const resendBtn = document.getElementById('resend-verification-btn');
    if (resendBtn) {
        resendBtn.addEventListener('click', async () => {
            const emailEl = document.getElementById('verify-email-address');
            const email = emailEl ? emailEl.textContent : '';

            if (!email) {
                alert('Email address not found. Please try registering again.');
                return;
            }

            resendBtn.disabled = true;
            resendBtn.textContent = 'Sending...';

            const result = await taxeaseAuth.resendVerification(email);

            resendBtn.disabled = false;
            resendBtn.textContent = 'Resend Verification Email';

            if (result.success) {
                alert(result.message);
            } else {
                alert('Error: ' + result.message);
            }
        });
    }

    // Check for verification token in URL
    const hash = window.location.hash;
    if (hash.startsWith('#verify?token=')) {
        const token = hash.replace('#verify?token=', '');
        verifyEmailToken(token);
    }

    // Check authentication state on page load
    checkAuthState();
});

/**
 * Verify email token from URL
 */
async function verifyEmailToken(token) {
    const result = await taxeaseAuth.verifyEmail(token);

    if (result.success) {
        alert('✅ ' + result.message);
        window.location.hash = 'login';
    } else {
        alert('❌ ' + result.message);
        window.location.hash = 'register';
    }
}

/**
 * Check authentication state and update UI
 */
async function checkAuthState() {
    if (taxeaseAuth.isLoggedIn()) {
        // Verify token is still valid
        const user = await taxeaseAuth.getCurrentUser();

        if (user) {
            // User is logged in - update UI
            updateUIForLoggedInUser(user);
        } else {
            // Token expired - show login
            updateUIForLoggedOutUser();
        }
    } else {
        updateUIForLoggedOutUser();
    }
}

/**
 * Update UI for logged-in user
 */
function updateUIForLoggedInUser(user) {
    console.log('User logged in:', user);

    // Update the settings gear to show logged-in state
    const headerStatus = document.querySelector('header .flex.items-center.gap-2');
    if (headerStatus) {
        const existingBadge = document.getElementById('user-badge');
        if (!existingBadge && user) {
            const badge = document.createElement('span');
            badge.id = 'user-badge';
            badge.className = 'text-[8px] font-bold tracking-widest uppercase text-green-400';
            badge.textContent = user.name || user.email || 'USER';
            headerStatus.parentNode.insertBefore(badge, headerStatus);
        }
    }
}

/**
 * Update UI for logged-out user
 */
function updateUIForLoggedOutUser() {
    // Remove user badge if exists
    const badge = document.getElementById('user-badge');
    if (badge) badge.remove();
}

// Export for use in other scripts
window.taxeaseAuth = taxeaseAuth;
