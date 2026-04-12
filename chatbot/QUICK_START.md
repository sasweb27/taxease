# TaxEase Chatbot - Quick Start Guide

## 🚀 Get Started in 5 Minutes

### 1. Run the Interactive Demo

```bash
cd /Users/shaybagaria/SASWEB/TaxEase/chatbot/backend
python3 demo_chatbot.py
```

This opens an interactive terminal where you can chat with the bot!

**Try these queries:**
- "Calculate tax on R600,000 income"
- "I want to calculate my tax" (it will ask follow-up questions)
- "Add VAT to R10,000"
- "When is the filing deadline?"
- "What is source code 3601?"

### 2. Run Predefined Scenarios

```bash
python3 demo_chatbot.py --scenarios
```

This runs 8 predefined scenarios showcasing all capabilities.

### 3. Start the API Server

```bash
cd /Users/shaybagaria/SASWEB/TaxEase/chatbot/backend
python3 -m api.chatbot_api
```

Then open your browser to `http://localhost:8000/docs` for interactive API documentation.

### 4. Test with cURL

```bash
# Simple query
curl -X POST http://localhost:8000/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "demo-user",
    "message": "Calculate tax on R600,000 income, I am 45"
  }'

# Multi-turn conversation
curl -X POST http://localhost:8000/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "demo-user",
    "session_id": "my-session",
    "message": "I want to calculate my tax"
  }'

# Continue the conversation
curl -X POST http://localhost:8000/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "demo-user",
    "session_id": "my-session",
    "message": "R800,000"
  }'
```

### 5. Use in Python Code

```python
import asyncio
from logic.chatbot import TaxEaseChatbot

async def main():
    chatbot = TaxEaseChatbot()

    # Single query
    response = await chatbot.chat(
        user_id="user-123",
        message="Calculate tax on R600,000 income, I'm 45"
    )
    print(response.text)

    # Multi-turn
    session_id = "session-abc"

    r1 = await chatbot.chat(
        user_id="user-123",
        session_id=session_id,
        message="I want to calculate my tax"
    )
    print(r1.text)  # Bot asks: "What's your annual income?"

    r2 = await chatbot.chat(
        user_id="user-123",
        session_id=session_id,
        message="R800,000"
    )
    print(r2.text)  # Bot asks: "How old are you?"

    r3 = await chatbot.chat(
        user_id="user-123",
        session_id=session_id,
        message="52"
    )
    print(r3.text)  # Bot provides tax calculation

asyncio.run(main())
```

### 6. Run Tests

```bash
cd /Users/shaybagaria/SASWEB/TaxEase/chatbot/backend/logic
python3 -m pytest tests/test_chatbot.py -v
```

## 📚 What Can It Do?

### Tax Calculations
- **Income Tax**: `"Tax on R600,000 income"`
- **VAT**: `"Add VAT to R10,000"` or `"Remove VAT from R11,500"`
- **Capital Gains**: `"CGT on R500,000 gain"`
- **Transfer Duty**: `"Transfer duty on R2.5M property"`
- **Corporate Tax**: `"Corporate tax on R5M income"`

### Information Queries
- **Deadlines**: `"When is the filing deadline?"`
- **Rebates**: `"What are tax rebates?"`
- **Source Codes**: `"What is source code 3601?"`
- **Procedures**: `"How do I get a tax clearance?"`

### Multi-Turn Conversations
Just start vague and let the bot ask questions:
- `"I need help with my taxes"`
- `"Help me with VAT"`
- `"I want to calculate something"`

## 🎯 Key Features

✅ **Intelligent Follow-Up Questions** - Bot asks what it needs
✅ **Context Memory** - Remembers info across conversation
✅ **Natural Language** - Understands various phrasings
✅ **Accurate Calculations** - 100% SARS-compliant
✅ **Source Citations** - Shows where info comes from
✅ **Helpful Suggestions** - Provides "chips" for next queries

## 🔧 Configuration

### Change Session Timeout
Edit `logic/conversation/state_manager.py`:
```python
ConversationStateManager(ttl_seconds=3600)  # 1 hour instead of 30 min
```

### Add Custom Tax Year
Edit `logic/services/tax_engine.py`:
```python
_TAX_YEARS: dict[str, dict[str, Any]] = {
    "2027": {
        "brackets": [...],
        # Add new tax year data
    }
}
```

## 🐛 Troubleshooting

### Import Errors
Make sure you're in the right directory:
```bash
cd /Users/shaybagaria/SASWEB/TaxEase/chatbot/backend
```

### Module Not Found
Add current directory to Python path:
```python
import sys
sys.path.insert(0, '.')
```

### Port Already in Use
Change the port in `api/chatbot_api.py`:
```python
uvicorn.run(app, host="0.0.0.0", port=8001)  # Use 8001 instead
```

## 📖 Full Documentation

See [CHATBOT_README.md](CHATBOT_README.md) for complete documentation including:
- Architecture details
- API reference
- Customization guide
- Testing strategies
- Performance metrics
- Security considerations

## 💡 Example Conversations

### Scenario 1: Complete Info
```
User: Calculate tax on R600,000 income, I'm 45
Bot:  [Shows detailed tax calculation with breakdown]
```

### Scenario 2: Guided Conversation
```
User: Help me calculate my tax
Bot:  What's your annual income (before tax)?
User: R500,000
Bot:  How old are you? (This affects your tax rebates)
User: 38
Bot:  [Shows detailed tax calculation]
```

### Scenario 3: Context Retention
```
User: My income is R450,000
Bot:  Got it! Your income is R450,000. Would you like me to calculate your tax?
User: Yes
Bot:  How old are you? (This affects your tax rebates)
User: 52
Bot:  [Shows detailed tax calculation]
```

## 🎓 Next Steps

1. **Explore the Interactive Demo** - Get a feel for the chatbot
2. **Try the API** - Integrate into your application
3. **Read Full Docs** - Learn about architecture and customization
4. **Run Tests** - See comprehensive test coverage
5. **Customize** - Add your own intents and calculations

---

**Need Help?** See [CHATBOT_README.md](CHATBOT_README.md) for detailed documentation.
