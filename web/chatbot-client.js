/**
 * TaxEase Chatbot Client
 * Connects frontend to Python chatbot backend API
 */

// Default API URL - update this with your deployed backend URL
const CHATBOT_API_URL = window.TAXEASE_CHATBOT_API || 'http://localhost:8000/api/chat';

class TaxEaseChatbotClient {
  constructor(apiUrl = CHATBOT_API_URL) {
    this.apiUrl = apiUrl;
    this.userId = this.generateUserId();
    this.sessionId = this.generateSessionId();
    this.conversationHistory = [];
  }

  /**
   * Generate or retrieve user ID
   */
  generateUserId() {
    let userId = localStorage.getItem('taxease_user_id');
    if (!userId) {
      userId = 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
      localStorage.setItem('taxease_user_id', userId);
    }
    return userId;
  }

  /**
   * Generate or retrieve session ID
   */
  generateSessionId() {
    let sessionId = sessionStorage.getItem('taxease_session_id');
    if (!sessionId) {
      sessionId = 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
      sessionStorage.setItem('taxease_session_id', sessionId);
    }
    return sessionId;
  }

  /**
   * Send a message to the chatbot
   * @param {string} message - User's message
   * @returns {Promise<Object>} Chatbot response
   */
  async sendMessage(message) {
    try {
      // Add to local history
      this.conversationHistory.push({
        role: 'user',
        content: message,
        timestamp: new Date().toISOString()
      });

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

      const data = await response.json();

      // Add to local history
      this.conversationHistory.push({
        role: 'assistant',
        content: data.text,
        timestamp: new Date().toISOString(),
        sources: data.sources || [],
        chips: data.chips || [],
      });

      return data;

    } catch (error) {
      console.error('Chatbot API error:', error);

      // Return friendly error message
      const errorResponse = {
        text: "⚠️ I'm having trouble connecting to the server right now. Please try again in a moment.\n\nIf this persists, the backend might not be running.",
        sources: [],
        chips: [
          '"Calculate tax on R600,000"',
          '"VAT on R10,000"',
          '"Filing deadline"'
        ],
        error: error.message,
      };

      this.conversationHistory.push({
        role: 'assistant',
        content: errorResponse.text,
        timestamp: new Date().toISOString(),
        error: true,
      });

      return errorResponse;
    }
  }

  /**
   * Reset the conversation (start fresh)
   */
  async resetConversation() {
    try {
      // Generate new session ID
      const newSessionId = 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
      sessionStorage.setItem('taxease_session_id', newSessionId);
      this.sessionId = newSessionId;

      // Clear local history
      this.conversationHistory = [];

      // Call backend reset endpoint if available
      const resetUrl = this.apiUrl.replace('/chat', '/chat/reset');
      await fetch(`${resetUrl}?session_id=${this.sessionId}`, {
        method: 'POST',
      });

      return { success: true };

    } catch (error) {
      console.error('Error resetting conversation:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Get conversation status
   */
  async getStatus() {
    try {
      const statusUrl = this.apiUrl.replace('/chat', `/chat/status/${this.sessionId}`);
      const response = await fetch(statusUrl);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();

    } catch (error) {
      console.error('Error getting conversation status:', error);
      return null;
    }
  }

  /**
   * Get conversation history
   */
  getHistory() {
    return this.conversationHistory;
  }

  /**
   * Check if backend is available
   */
  async healthCheck() {
    try {
      const healthUrl = this.apiUrl.replace('/api/chat', '/api/health');
      const response = await fetch(healthUrl);

      if (!response.ok) {
        return { healthy: false, status: response.status };
      }

      const data = await response.json();
      return { healthy: true, ...data };

    } catch (error) {
      return { healthy: false, error: error.message };
    }
  }
}

// Export for use in other scripts
if (typeof window !== 'undefined') {
  window.TaxEaseChatbotClient = TaxEaseChatbotClient;
}

// Also support ES6 module export
if (typeof module !== 'undefined' && module.exports) {
  module.exports = TaxEaseChatbotClient;
}
