"""
TaxEase Chatbot API — FastAPI endpoints for conversational tax assistance.

This module provides REST API endpoints for the TaxEase chatbot,
supporting multi-turn conversations with intelligent follow-up questions.
"""

import logging
from typing import Any, Dict, List, Optional

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from ..logic.chatbot import TaxEaseChatbot

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)

logger = logging.getLogger("taxease.api")

# ══════════════════════════════════════════════════════════════════
# FastAPI App
# ══════════════════════════════════════════════════════════════════

app = FastAPI(
    title="TaxEase Chatbot API",
    description="Intelligent conversational tax assistant for South African tax queries",
    version="2.0.0",
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Configure appropriately for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ══════════════════════════════════════════════════════════════════
# Global Chatbot Instance
# ══════════════════════════════════════════════════════════════════

chatbot = TaxEaseChatbot()

# ══════════════════════════════════════════════════════════════════
# Request/Response Models
# ══════════════════════════════════════════════════════════════════


class ChatMessage(BaseModel):
    """A single chat message from the user."""

    message: str = Field(..., description="The user's message", min_length=1)
    user_id: str = Field(..., description="Unique user identifier")
    session_id: Optional[str] = Field(
        None,
        description="Session ID (defaults to user_id if not provided)"
    )
    context: Optional[Dict[str, Any]] = Field(
        None,
        description="Additional context (account_id, tax_year, etc.)"
    )


class ChatResponse(BaseModel):
    """Response from the chatbot."""

    text: str = Field(..., description="The chatbot's response text")
    sources: List[str] = Field(
        default_factory=list,
        description="Sources cited in the response"
    )
    chips: List[str] = Field(
        default_factory=list,
        description="Suggested follow-up queries"
    )
    data: Optional[Dict[str, Any]] = Field(
        None,
        description="Structured data (e.g., calculation results)"
    )
    error: Optional[str] = Field(
        None,
        description="Error message if something went wrong"
    )


class ConversationStatusResponse(BaseModel):
    """Status of a conversation session."""

    exists: bool = Field(..., description="Whether the conversation exists")
    conversation_id: Optional[str] = Field(
        None,
        description="Unique conversation identifier"
    )
    state: Optional[str] = Field(None, description="Current conversation state")
    intent: Optional[str] = Field(None, description="Current intent")
    message_count: Optional[int] = Field(None, description="Number of messages")
    waiting_for_answer: Optional[bool] = Field(
        None,
        description="Whether waiting for user answer"
    )
    age_seconds: Optional[float] = Field(
        None,
        description="Seconds since last activity"
    )


class HealthResponse(BaseModel):
    """Health check response."""

    status: str
    version: str
    chatbot_initialized: bool


# ══════════════════════════════════════════════════════════════════
# API Endpoints
# ══════════════════════════════════════════════════════════════════


@app.post("/api/chat", response_model=ChatResponse)
async def chat_endpoint(request: ChatMessage):
    """
    Main chat endpoint - send a message and get a response.

    This endpoint handles multi-turn conversations with context.
    The chatbot will ask follow-up questions when it needs more information.

    Example:
    ```json
    {
      "user_id": "user-123",
      "session_id": "session-abc",
      "message": "I want to calculate tax on my income"
    }
    ```
    """
    try:
        logger.info(
            f"Chat request from user={request.user_id}, "
            f"session={request.session_id or 'default'}"
        )

        response = await chatbot.chat(
            user_id=request.user_id,
            message=request.message,
            session_id=request.session_id,
            context=request.context,
        )

        return ChatResponse(
            text=response.text,
            sources=response.sources,
            chips=response.chips if hasattr(response, 'chips') else [],
            data=response.data if hasattr(response, 'data') else None,
            error=response.error if hasattr(response, 'error') else None,
        )

    except Exception as exc:
        logger.exception("Error processing chat request")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to process message: {str(exc)}"
        )


@app.post("/api/chat/reset")
async def reset_conversation(user_id: str, session_id: Optional[str] = None):
    """
    Reset a conversation session.

    This clears all conversation history and context for the given session.

    Parameters:
    - user_id: The user identifier
    - session_id: The session to reset (defaults to user_id)
    """
    try:
        session_id = session_id or user_id
        await chatbot.reset_conversation(session_id=session_id)

        logger.info(f"Conversation reset for session={session_id}")

        return {
            "status": "success",
            "message": f"Conversation reset for session {session_id}"
        }

    except Exception as exc:
        logger.exception("Error resetting conversation")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to reset conversation: {str(exc)}"
        )


@app.get("/api/chat/status/{session_id}", response_model=ConversationStatusResponse)
async def get_conversation_status(session_id: str):
    """
    Get the status of a conversation session.

    Returns information about the conversation state, intent,
    message count, and whether it's waiting for a response.
    """
    try:
        status = chatbot.get_conversation_status(session_id=session_id)

        return ConversationStatusResponse(**status)

    except Exception as exc:
        logger.exception("Error getting conversation status")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to get status: {str(exc)}"
        )


@app.get("/api/health", response_model=HealthResponse)
async def health_check():
    """
    Health check endpoint.

    Returns the status of the chatbot service.
    """
    return HealthResponse(
        status="healthy",
        version="2.0.0",
        chatbot_initialized=chatbot is not None,
    )


@app.get("/")
async def root():
    """Root endpoint with API information."""
    return {
        "name": "TaxEase Chatbot API",
        "version": "2.0.0",
        "description": "Intelligent conversational tax assistant",
        "endpoints": {
            "chat": "/api/chat",
            "reset": "/api/chat/reset",
            "status": "/api/chat/status/{session_id}",
            "health": "/api/health",
        },
        "docs": "/docs",
    }


# ══════════════════════════════════════════════════════════════════
# Startup/Shutdown Events
# ══════════════════════════════════════════════════════════════════


@app.on_event("startup")
async def startup_event():
    """Run on application startup."""
    logger.info("TaxEase Chatbot API starting up...")
    logger.info("Chatbot initialized and ready for conversations!")


@app.on_event("shutdown")
async def shutdown_event():
    """Run on application shutdown."""
    logger.info("TaxEase Chatbot API shutting down...")


# ══════════════════════════════════════════════════════════════════
# Main Entry Point (for running directly)
# ══════════════════════════════════════════════════════════════════

if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "chatbot_api:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info",
    )
