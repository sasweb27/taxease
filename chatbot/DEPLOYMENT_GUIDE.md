# TaxEase Chatbot Deployment Guide

## 🎯 Deployment Architecture

Since the chatbot is a **Python FastAPI backend**, it cannot run directly on Surge.sh (which only hosts static files). Here's the recommended deployment strategy:

### Option 1: Split Architecture (Recommended)
- **Frontend**: Deploy to Surge.sh (static HTML/JS)
- **Backend API**: Deploy to a Python-compatible platform

### Option 2: Serverless Functions
- Deploy backend as serverless functions (Vercel, Netlify Functions)

---

## 🚀 Deployment Options

### Option A: Backend on Railway.app (Free Tier Available)

#### 1. Install Railway CLI
```bash
npm install -g @railway/cli
```

#### 2. Login to Railway
```bash
railway login
```

#### 3. Deploy Backend
```bash
cd /Users/shaybagaria/SASWEB/TaxEase/chatbot/backend
railway init
railway up
```

#### 4. Get Backend URL
Railway will provide a URL like: `https://taxease-chatbot-production.up.railway.app`

---

### Option B: Backend on Render.com (Free Tier Available)

#### 1. Create `requirements.txt`
```bash
cd /Users/shaybagaria/SASWEB/TaxEase/chatbot/backend
cat > requirements.txt << EOF
fastapi==0.109.0
uvicorn[standard]==0.27.0
pydantic==2.6.0
python-multipart==0.0.9
EOF
```

#### 2. Create `render.yaml`
```yaml
services:
  - type: web
    name: taxease-chatbot
    env: python
    buildCommand: pip install -r requirements.txt
    startCommand: uvicorn api.chatbot_api:app --host 0.0.0.0 --port $PORT
    envVars:
      - key: PYTHON_VERSION
        value: 3.11
```

#### 3. Deploy
- Go to [render.com](https://render.com)
- Connect your GitHub repo
- Deploy from `chatbot/backend` directory

---

### Option C: Backend on Heroku

#### 1. Create `Procfile`
```bash
cd /Users/shaybagaria/SASWEB/TaxEase/chatbot/backend
echo "web: uvicorn api.chatbot_api:app --host 0.0.0.0 --port \$PORT" > Procfile
```

#### 2. Create `runtime.txt`
```bash
echo "python-3.11" > runtime.txt
```

#### 3. Deploy
```bash
heroku login
heroku create taxease-chatbot
git init
git add .
git commit -m "Deploy chatbot"
git push heroku main
```

---

### Option D: Backend on PythonAnywhere (Free Tier)

1. Sign up at [pythonanywhere.com](https://www.pythonanywhere.com)
2. Upload code via File Manager
3. Configure WSGI to run FastAPI
4. Your API will be at: `https://yourusername.pythonanywhere.com`

---

### Option E: Backend on Vercel (Serverless Functions)

#### 1. Create `vercel.json` in chatbot/backend
```json
{
  "builds": [
    {
      "src": "api/chatbot_api.py",
      "use": "@vercel/python"
    }
  ],
  "routes": [
    {
      "src": "/api/(.*)",
      "dest": "api/chatbot_api.py"
    }
  ]
}
```

#### 2. Deploy
```bash
cd /Users/shaybagaria/SASWEB/TaxEase/chatbot/backend
vercel
```

---

## 📦 Frontend Deployment (Surge.sh)

Once you have the backend URL, update the frontend to use it:

### 1. Create Frontend Integration

Create `/Users/shaybagaria/SASWEB/TaxEase/web/chatbot-client.js`:

```javascript
// TaxEase Chatbot Client
const CHATBOT_API_URL = 'https://your-backend-url.com/api/chat';

class TaxEaseChatbotClient {
  constructor(apiUrl = CHATBOT_API_URL) {
    this.apiUrl = apiUrl;
    this.userId = this.generateUserId();
    this.sessionId = this.generateSessionId();
  }

  generateUserId() {
    return localStorage.getItem('taxease_user_id') ||
           this.createAndStoreId('taxease_user_id');
  }

  generateSessionId() {
    return sessionStorage.getItem('taxease_session_id') ||
           this.createAndStoreId('taxease_session_id', sessionStorage);
  }

  createAndStoreId(key, storage = localStorage) {
    const id = 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    storage.setItem(key, id);
    return id;
  }

  async sendMessage(message) {
    try {
      const response = await fetch(this.apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_id: this.userId,
          session_id: this.sessionId,
          message: message,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Chatbot API error:', error);
      return {
        text: "I'm having trouble connecting right now. Please try again in a moment.",
        sources: [],
        chips: [],
        error: error.message,
      };
    }
  }

  async resetConversation() {
    this.sessionId = this.createAndStoreId('taxease_session_id', sessionStorage);
  }
}

// Export for use in other scripts
window.TaxEaseChatbotClient = TaxEaseChatbotClient;
```

### 2. Update index.html to use new chatbot

Add to `/Users/shaybagaria/SASWEB/TaxEase/web/index.html`:

```html
<!-- Add before closing </body> -->
<script src="chatbot-client.js"></script>
<script>
  // Initialize chatbot
  const chatbot = new TaxEaseChatbotClient('https://your-backend-url.com/api/chat');

  // Example: Hook into existing chat interface
  async function sendChatMessage(message) {
    const response = await chatbot.sendMessage(message);
    displayChatResponse(response);
  }

  function displayChatResponse(response) {
    // Display response.text in your UI
    console.log('Bot:', response.text);

    // Show sources if available
    if (response.sources.length > 0) {
      console.log('Sources:', response.sources);
    }

    // Show suggested chips
    if (response.chips.length > 0) {
      console.log('Suggestions:', response.chips);
    }
  }
</script>
```

### 3. Deploy Frontend to Surge.sh

```bash
cd /Users/shaybagaria/SASWEB/TaxEase
./deploy.sh surge taxease.surge.sh
```

---

## 🔧 Complete Deployment Script

Create `/Users/shaybagaria/SASWEB/TaxEase/deploy-full.sh`:

```bash
#!/bin/bash
# Complete TaxEase Deployment (Frontend + Backend)

echo "🚀 TaxEase Full Stack Deployment"
echo "=================================="

# Step 1: Deploy Backend (choose platform)
BACKEND_PLATFORM=${1:-render}

echo "📦 Step 1: Deploying Backend to $BACKEND_PLATFORM..."

case $BACKEND_PLATFORM in
  railway)
    cd chatbot/backend
    railway up
    BACKEND_URL=$(railway status --json | jq -r '.url')
    ;;

  render)
    echo "⚠️  Please deploy backend manually to Render.com"
    echo "   Then run: ./deploy-full.sh frontend <backend-url>"
    exit 0
    ;;

  skip)
    BACKEND_URL=${2:-"http://localhost:8000"}
    echo "⏭️  Skipping backend deployment, using: $BACKEND_URL"
    ;;

  *)
    echo "❌ Unknown platform. Options: railway, render, skip"
    exit 1
    ;;
esac

echo "✅ Backend URL: $BACKEND_URL"

# Step 2: Update Frontend with Backend URL
echo ""
echo "📝 Step 2: Updating frontend configuration..."

cat > web/chatbot-config.js << EOF
// Auto-generated chatbot configuration
window.TAXEASE_CHATBOT_API = '$BACKEND_URL/api/chat';
EOF

echo "✅ Frontend configured with backend URL"

# Step 3: Deploy Frontend to Surge
echo ""
echo "🌐 Step 3: Deploying frontend to Surge.sh..."

./deploy.sh surge taxease.surge.sh

echo ""
echo "✅ Deployment Complete!"
echo "=================================="
echo "Frontend: https://taxease.surge.sh"
echo "Backend:  $BACKEND_URL"
echo ""
echo "Next steps:"
echo "1. Visit https://taxease.surge.sh"
echo "2. Test the chatbot"
echo "3. Check logs if needed"
```

---

## 🎯 Quick Start (Recommended Path)

### For Testing/Development:
```bash
# Terminal 1: Start backend locally
cd /Users/shaybagaria/SASWEB/TaxEase/chatbot/backend
python3 -m api.chatbot_api

# Terminal 2: Deploy frontend
cd /Users/shaybagaria/SASWEB/TaxEase
./deploy.sh surge taxease.surge.sh
```

Frontend will be at: `https://taxease.surge.sh`
Backend (local): `http://localhost:8000`

**Note**: Frontend won't be able to reach localhost backend. For testing, use ngrok:

```bash
# Terminal 3: Expose local backend
ngrok http 8000
```

Then update frontend to use ngrok URL.

---

### For Production:

**Option 1 - Easiest (Render.com):**

1. Create `requirements.txt` (see above)
2. Push code to GitHub
3. Deploy on Render.com
4. Get backend URL
5. Update frontend config
6. Deploy frontend to Surge

**Option 2 - Free Tier (Railway):**

```bash
# Install Railway CLI
npm install -g @railway/cli

# Deploy backend
cd chatbot/backend
railway login
railway init
railway up

# Get URL and deploy frontend
railway status
./deploy-full.sh skip <railway-url>
```

---

## 📊 Environment Variables

For production, set these in your backend platform:

```bash
ENVIRONMENT=production
LOG_LEVEL=INFO
SESSION_TTL=1800
CORS_ORIGINS=https://taxease.surge.sh
```

---

## 🔒 Security Considerations

1. **CORS**: Configure backend to only accept requests from `taxease.surge.sh`
2. **Rate Limiting**: Add rate limiting to prevent abuse
3. **API Keys**: Consider adding API authentication
4. **HTTPS**: Ensure backend uses HTTPS

---

## 📈 Monitoring

### Backend Monitoring
- Use platform's built-in logs (Railway, Render, etc.)
- Check `/api/health` endpoint regularly
- Monitor response times

### Frontend Monitoring
- Use browser console to debug
- Check Network tab for API calls
- Monitor user experience

---

## 🆘 Troubleshooting

### "Backend not reachable" error:
1. Check backend URL is correct
2. Verify CORS settings
3. Check backend logs
4. Test backend directly: `curl https://your-backend-url.com/api/health`

### "Frontend not updating":
1. Clear browser cache
2. Do a hard refresh (Cmd+Shift+R)
3. Check if Surge deployment succeeded

### "Chatbot not responding":
1. Check browser console for errors
2. Verify backend is running
3. Test backend API directly
4. Check network requests in DevTools

---

## 📚 Next Steps

1. Choose a backend hosting platform
2. Deploy backend and get URL
3. Update frontend with backend URL
4. Deploy frontend to Surge.sh
5. Test end-to-end
6. Set up monitoring
7. Configure custom domain (optional)

For detailed backend documentation, see [CHATBOT_README.md](CHATBOT_README.md)
