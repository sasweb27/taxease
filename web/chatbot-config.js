/**
 * TaxEase Chatbot Configuration
 *
 * Update TAXEASE_CHATBOT_API with your deployed backend URL
 */

// IMPORTANT: Update this URL when you deploy the backend
// Options:
// - Local development: 'http://localhost:8000/api/chat'
// - Railway: 'https://your-app.railway.app/api/chat'
// - Render: 'https://your-app.onrender.com/api/chat'
// - Vercel: 'https://your-app.vercel.app/api/chat'

window.TAXEASE_CHATBOT_API = 'http://localhost:8000/api/chat';

// For production, use your actual backend URL:
// window.TAXEASE_CHATBOT_API = 'https://taxease-chatbot.railway.app/api/chat';

console.log('TaxEase Chatbot configured with API:', window.TAXEASE_CHATBOT_API);
