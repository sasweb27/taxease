# TaxEase Hosting Guide

This guide covers both **local development** and **production domain hosting** options.

## 🏠 Local Hosting

Run TaxEase locally for development and testing.

### Quick Start

```bash
# Run on default port (8000)
./serve-local.sh

# Run on custom port
./serve-local.sh 3000
```

Then open your browser to: `http://localhost:8000`

### Manual Options

If the script doesn't work, you can use any of these methods:

#### Python 3
```bash
cd web
python3 -m http.server 8000
```

#### Python 2
```bash
cd web
python -m SimpleHTTPServer 8000
```

#### Node.js (http-server)
```bash
npx -y http-server web -p 8000 -o
```

#### PHP
```bash
cd web
php -S localhost:8000
```

---

## 🌐 Domain Hosting (Production)

### Option 1: Surge.sh (Free, Fast Setup)

**Prerequisites:** Node.js installed

```bash
# Deploy to default domain
./deploy.sh surge

# Deploy to custom domain
./deploy.sh surge your-custom-domain.surge.sh
```

**Features:**
- Free HTTPS
- Custom domains supported
- Instant deployments
- No account required for basic use

### Option 2: Netlify (Recommended for Production)

**Prerequisites:** Node.js installed, Netlify account (free)

```bash
# One-time setup: Login to Netlify
npm install -g netlify-cli
netlify login

# Deploy
./deploy.sh netlify
```

**Or via Netlify Dashboard:**
1. Go to https://app.netlify.com
2. Drag and drop the `web/` folder
3. Site is live instantly!

**Features:**
- Free tier with generous limits
- Continuous deployment from Git
- Custom domains
- Form handling
- Serverless functions support

### Option 3: Vercel

**Prerequisites:** Node.js installed, Vercel account (free)

```bash
# One-time setup: Login to Vercel
npm install -g vercel
vercel login

# Deploy
./deploy.sh vercel
```

**Features:**
- Free tier
- Automatic HTTPS
- Edge functions
- Git integration

### Option 4: GitHub Pages

1. Create a repository on GitHub
2. Push the `web/` folder contents to the repository
3. Go to Settings → Pages
4. Select source branch (usually `main` or `gh-pages`)
5. Your site will be available at: `https://yourusername.github.io/repo-name`

### Option 5: Firebase Hosting

```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login
firebase login

# Initialize (if not already done)
firebase init hosting

# Deploy
firebase deploy --only hosting
```

### Option 6: Traditional Web Server (Apache/Nginx)

1. Build or copy the `web/` folder to your server
2. Point your web server document root to the `web/` folder
3. Configure your domain DNS to point to your server IP

**Nginx example:**
```nginx
server {
    listen 80;
    server_name yourdomain.com;
    root /path/to/TaxEase/web;
    index index.html;
    
    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

---

## 🔧 Configuration

### Environment Variables

For production, you may need to configure:
- Supabase URL and keys
- API endpoints
- Domain-specific settings

These can be set in:
- Build-time environment variables (for static builds)
- Runtime configuration in `app.js`

### Custom Domain Setup

1. **Get your domain** from a registrar (Namecheap, Google Domains, etc.)

2. **Point DNS:**
   - For Surge: Add CNAME record pointing to `na-west1.surge.sh`
   - For Netlify: Add DNS records as shown in Netlify dashboard
   - For Vercel: Add DNS records as shown in Vercel dashboard

3. **SSL Certificate:** Most platforms provide automatic HTTPS

---

## 📝 Recommended Setup

For **development**: Use `./serve-local.sh`

For **production**: 
- **Free option**: Surge.sh (fastest setup)
- **Best option**: Netlify (best features and reliability)
- **Enterprise**: Traditional web server with your own domain

---

## 🚀 Quick Deploy Commands

```bash
# Local
./serve-local.sh

# Surge
./deploy.sh surge

# Netlify
./deploy.sh netlify

# Vercel
./deploy.sh vercel
```

---

## 📦 Building Flutter Web App (Future)

When you're ready to deploy the full Flutter app:

```bash
# Install Flutter (if not already)
# Then build for web
flutter build web

# Deploy the build/web folder instead of web/
./deploy.sh surge your-domain.surge.sh --dir=build/web
```

---

## 🔒 Security Notes

- Always use HTTPS in production
- Configure CORS properly for API endpoints
- Set up proper CSP headers if needed
- Keep dependencies updated

