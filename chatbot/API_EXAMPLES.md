# TaxEase Chatbot API - Usage Examples

Complete examples for integrating the TaxEase chatbot into your application.

## 🚀 Starting the Server

```bash
cd /Users/shaybagaria/SASWEB/TaxEase/chatbot/backend
python3 -m api.chatbot_api
```

Server will start on `http://localhost:8000`

Access interactive docs at `http://localhost:8000/docs`

---

## 📡 REST API Examples

### 1. Simple Query (Complete Information)

**Request:**
```bash
curl -X POST http://localhost:8000/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "user-123",
    "message": "Calculate tax on R600,000 income, I am 45 years old"
  }'
```

**Response:**
```json
{
  "text": "📊 Personal Income Tax Calculation (2026)\n\nOn a taxable income of R600,000, your estimated annual tax is R128,549.00 (R10,712.42/month). Effective rate: 21.4%.\n\n📌 Assumptions:\n• No pension/retirement fund deduction applied\n• No medical tax credits applied",
  "sources": ["SARS PAYE Tables 2026", "Income Tax Act"],
  "chips": ["Add my age", "I have 3 medical members", "VAT on R10,000"],
  "data": {
    "type": "pit",
    "final_amounts": {
      "gross_tax": 152866.64,
      "net_tax": 128549.0,
      "monthly_paye": 10712.42
    }
  },
  "error": null
}
```

---

### 2. Multi-Turn Conversation

#### Turn 1: Initial Query

**Request:**
```bash
curl -X POST http://localhost:8000/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "user-456",
    "session_id": "session-abc",
    "message": "I want to calculate my income tax"
  }'
```

**Response:**
```json
{
  "text": "What's your annual income (before tax)?",
  "sources": [],
  "chips": [
    "\"Tax on R600,000 income\"",
    "\"I earn R50,000 per month, I'm 45 years old\"",
    "\"Calculate tax for R800,000 with 3 medical members\""
  ],
  "data": null,
  "error": null
}
```

#### Turn 2: Provide Income

**Request:**
```bash
curl -X POST http://localhost:8000/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "user-456",
    "session_id": "session-abc",
    "message": "R800,000"
  }'
```

**Response:**
```json
{
  "text": "How old are you? (This affects your tax rebates)\n\n💡 I have the amount: R800,000.00",
  "sources": [],
  "chips": [
    "\"Tax on R600,000 income\"",
    "\"I earn R50,000 per month, I'm 45 years old\"",
    "\"Calculate tax for R800,000 with 3 medical members\""
  ],
  "data": null,
  "error": null
}
```

#### Turn 3: Provide Age

**Request:**
```bash
curl -X POST http://localhost:8000/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "user-456",
    "session_id": "session-abc",
    "message": "I am 52 years old"
  }'
```

**Response:**
```json
{
  "text": "📊 Personal Income Tax Calculation (2026)\n\nOn a taxable income of R800,000, your estimated annual tax is R208,549.00 (R17,379.08/month). Effective rate: 26.1%.",
  "sources": ["SARS PAYE Tables 2026", "Income Tax Act"],
  "chips": ["Add medical aid members", "VAT on R10,000", "When is the filing deadline?"],
  "data": {
    "type": "pit",
    "final_amounts": {
      "gross_tax": 232866.64,
      "net_tax": 208549.0,
      "monthly_paye": 17379.08
    }
  },
  "error": null
}
```

---

### 3. VAT Calculation

**Request:**
```bash
curl -X POST http://localhost:8000/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "user-789",
    "message": "Add VAT to R10,000"
  }'
```

**Response:**
```json
{
  "text": "📉 VAT Calculation\n\nR10,000.00 excl. → R11,500.00 incl. (R1,500.00 VAT)",
  "sources": ["Value-Added Tax Act"],
  "chips": ["Remove VAT from R11,500", "Add VAT to R10,000"],
  "data": {
    "type": "vat",
    "final_amounts": {
      "exclusive": 10000.0,
      "inclusive": 11500.0,
      "vat": 1500.0
    }
  },
  "error": null
}
```

---

### 4. Check Conversation Status

**Request:**
```bash
curl -X GET http://localhost:8000/api/chat/status/session-abc
```

**Response:**
```json
{
  "exists": true,
  "conversation_id": "f8a3d2c1",
  "state": "completed",
  "intent": "calculate_pit",
  "message_count": 6,
  "waiting_for_answer": false,
  "age_seconds": 45.3
}
```

---

### 5. Reset Conversation

**Request:**
```bash
curl -X POST "http://localhost:8000/api/chat/reset?session_id=session-abc"
```

**Response:**
```json
{
  "status": "success",
  "message": "Conversation reset for session session-abc"
}
```

---

### 6. Health Check

**Request:**
```bash
curl -X GET http://localhost:8000/api/health
```

**Response:**
```json
{
  "status": "healthy",
  "version": "2.0.0",
  "chatbot_initialized": true
}
```

---

## 🐍 Python SDK Examples

### Example 1: Simple Query

```python
import asyncio
from logic.chatbot import TaxEaseChatbot

async def main():
    chatbot = TaxEaseChatbot()

    response = await chatbot.chat(
        user_id="user-123",
        message="Calculate tax on R600,000 income, I'm 45"
    )

    print("Response:", response.text)
    print("Sources:", response.sources)
    print("Suggestions:", response.chips)

asyncio.run(main())
```

---

### Example 2: Multi-Turn Conversation

```python
import asyncio
from logic.chatbot import TaxEaseChatbot

async def main():
    chatbot = TaxEaseChatbot()
    session_id = "my-session"

    # Turn 1
    r1 = await chatbot.chat(
        user_id="user-456",
        session_id=session_id,
        message="I want to calculate my tax"
    )
    print("Bot:", r1.text)

    # Turn 2
    r2 = await chatbot.chat(
        user_id="user-456",
        session_id=session_id,
        message="R800,000"
    )
    print("Bot:", r2.text)

    # Turn 3
    r3 = await chatbot.chat(
        user_id="user-456",
        session_id=session_id,
        message="52"
    )
    print("Bot:", r3.text)
    print("Final calculation:", r3.data)

asyncio.run(main())
```

---

### Example 3: Context Retention

```python
import asyncio
from logic.chatbot import TaxEaseChatbot

async def main():
    chatbot = TaxEaseChatbot()
    session_id = "context-session"

    # Provide context
    r1 = await chatbot.chat(
        user_id="user-789",
        session_id=session_id,
        message="My income is R450,000 and I'm 38 years old"
    )
    print("Bot:", r1.text)

    # Later, ask about tax (bot remembers context)
    r2 = await chatbot.chat(
        user_id="user-789",
        session_id=session_id,
        message="What's my tax?"
    )
    print("Bot:", r2.text)

asyncio.run(main())
```

---

### Example 4: Check Conversation Status

```python
import asyncio
from logic.chatbot import TaxEaseChatbot

async def main():
    chatbot = TaxEaseChatbot()
    session_id = "status-session"

    # Have a conversation
    await chatbot.chat(
        user_id="user-101",
        session_id=session_id,
        message="Calculate tax on R500,000"
    )

    # Check status
    status = chatbot.get_conversation_status(session_id)
    print("Conversation exists:", status['exists'])
    print("Current state:", status['state'])
    print("Intent:", status['intent'])
    print("Message count:", status['message_count'])
    print("Waiting for answer:", status['waiting_for_answer'])

asyncio.run(main())
```

---

### Example 5: Reset Conversation

```python
import asyncio
from logic.chatbot import TaxEaseChatbot

async def main():
    chatbot = TaxEaseChatbot()
    session_id = "reset-session"

    # Have a conversation
    await chatbot.chat(
        user_id="user-202",
        session_id=session_id,
        message="My income is R700,000"
    )

    # Reset
    await chatbot.reset_conversation(session_id)
    print("Conversation reset!")

    # Start fresh
    r = await chatbot.chat(
        user_id="user-202",
        session_id=session_id,
        message="Calculate my tax"
    )
    print("Bot:", r.text)  # Will ask for income again

asyncio.run(main())
```

---

## 🌐 JavaScript/TypeScript Examples

### Example 1: Simple Fetch

```javascript
async function calculateTax() {
  const response = await fetch('http://localhost:8000/api/chat', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      user_id: 'user-123',
      message: 'Calculate tax on R600,000 income, I am 45',
    }),
  });

  const data = await response.json();
  console.log('Response:', data.text);
  console.log('Sources:', data.sources);
}

calculateTax();
```

---

### Example 2: Multi-Turn with Axios

```javascript
const axios = require('axios');

async function conversation() {
  const baseURL = 'http://localhost:8000/api/chat';
  const sessionId = 'session-xyz';
  const userId = 'user-456';

  // Turn 1
  let response = await axios.post(baseURL, {
    user_id: userId,
    session_id: sessionId,
    message: 'I want to calculate my tax',
  });
  console.log('Bot:', response.data.text);

  // Turn 2
  response = await axios.post(baseURL, {
    user_id: userId,
    session_id: sessionId,
    message: 'R800,000',
  });
  console.log('Bot:', response.data.text);

  // Turn 3
  response = await axios.post(baseURL, {
    user_id: userId,
    session_id: sessionId,
    message: '52',
  });
  console.log('Bot:', response.data.text);
  console.log('Calculation:', response.data.data);
}

conversation();
```

---

### Example 3: React Component

```jsx
import React, { useState } from 'react';
import axios from 'axios';

function TaxChatbot() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sessionId] = useState(`session-${Date.now()}`);

  const sendMessage = async () => {
    if (!input.trim()) return;

    // Add user message
    setMessages(prev => [...prev, { role: 'user', text: input }]);

    // Send to API
    const response = await axios.post('http://localhost:8000/api/chat', {
      user_id: 'user-123',
      session_id: sessionId,
      message: input,
    });

    // Add bot response
    setMessages(prev => [...prev, {
      role: 'bot',
      text: response.data.text,
      chips: response.data.chips
    }]);

    setInput('');
  };

  return (
    <div>
      <div className="messages">
        {messages.map((msg, i) => (
          <div key={i} className={msg.role}>
            <p>{msg.text}</p>
            {msg.chips && (
              <div className="chips">
                {msg.chips.map((chip, j) => (
                  <button key={j} onClick={() => setInput(chip)}>
                    {chip}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      <input
        value={input}
        onChange={e => setInput(e.target.value)}
        onKeyPress={e => e.key === 'Enter' && sendMessage()}
      />
      <button onClick={sendMessage}>Send</button>
    </div>
  );
}

export default TaxChatbot;
```

---

## 📱 Mobile App Examples (Flutter/Dart)

```dart
import 'package:http/http.dart' as http;
import 'dart:convert';

class TaxChatbotService {
  final String baseUrl = 'http://localhost:8000/api/chat';

  Future<Map<String, dynamic>> sendMessage({
    required String userId,
    required String sessionId,
    required String message,
  }) async {
    final response = await http.post(
      Uri.parse(baseUrl),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({
        'user_id': userId,
        'session_id': sessionId,
        'message': message,
      }),
    );

    return jsonDecode(response.body);
  }

  Future<void> resetConversation(String sessionId) async {
    await http.post(
      Uri.parse('$baseUrl/reset?session_id=$sessionId'),
    );
  }
}

// Usage
void main() async {
  final service = TaxChatbotService();

  final response = await service.sendMessage(
    userId: 'user-123',
    sessionId: 'session-abc',
    message: 'Calculate tax on R600,000',
  );

  print('Bot: ${response['text']}');
}
```

---

## 🔧 Advanced Usage

### Error Handling

```python
async def safe_chat(chatbot, user_id, message):
    try:
        response = await chatbot.chat(
            user_id=user_id,
            message=message,
        )

        if response.error:
            print(f"Warning: {response.error}")

        return response

    except Exception as e:
        print(f"Error: {e}")
        return None
```

### Context Injection

```python
response = await chatbot.chat(
    user_id="user-123",
    message="Calculate my tax",
    context={
        "account_id": "acc-456",
        "tax_year": "2026",
    }
)
```

### Batch Processing

```python
async def process_batch(chatbot, queries):
    results = []

    for query in queries:
        response = await chatbot.chat(
            user_id=query['user_id'],
            session_id=query['session_id'],
            message=query['message'],
        )
        results.append(response)

    return results
```

---

## 📊 Response Format

All chat responses follow this format:

```typescript
interface ChatResponse {
  text: string;              // Main response text (Markdown)
  sources: string[];         // Sources cited (e.g., "SARS PAYE Tables 2026")
  chips: string[];          // Suggested follow-up queries
  data: object | null;      // Structured calculation data
  error: string | null;     // Error message if something went wrong
}
```

---

## 🎯 Common Patterns

### 1. Always use session_id for multi-turn
```python
session_id = f"user-{user_id}-{timestamp}"
```

### 2. Check conversation status before long operations
```python
status = chatbot.get_conversation_status(session_id)
if status['waiting_for_answer']:
    # User needs to provide info
```

### 3. Reset when switching topics
```python
await chatbot.reset_conversation(session_id)
```

### 4. Use chips for UI suggestions
```javascript
response.chips.forEach(chip => {
  // Display as clickable buttons
});
```

---

**For more examples, see [QUICK_START.md](QUICK_START.md) and [CHATBOT_README.md](CHATBOT_README.md)**
