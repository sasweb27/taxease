"""
Conversation State Manager — tracks multi-turn conversations and manages context.

This module handles:
- Tracking conversation state across multiple turns
- Managing pending questions and expected responses
- Merging new information into existing context
- Determining when enough information is available
"""

from __future__ import annotations

import time
import uuid
from dataclasses import dataclass, field
from enum import Enum
from typing import Any, Optional

from ..models.intent import Intent
from ..models.entities import ExtractedEntities


class ConversationState(Enum):
    """Represents the current state of a conversation."""

    INITIAL = "initial"  # Just started
    GATHERING_INFO = "gathering_info"  # Collecting required information
    READY_TO_COMPUTE = "ready_to_compute"  # Have all needed info
    COMPLETED = "completed"  # Task completed
    CLARIFYING = "clarifying"  # Asking for clarification
    ERROR = "error"  # Something went wrong


@dataclass
class PendingQuestion:
    """Represents a question waiting for an answer."""

    question_id: str
    field_name: str  # e.g., "income", "age", "property_value"
    question_text: str
    intent: Intent
    asked_at: float = field(default_factory=time.time)
    attempts: int = 0


@dataclass
class ConversationContext:
    """Complete context for an ongoing conversation."""

    conversation_id: str
    session_id: str
    user_id: str

    # Current state
    state: ConversationState = ConversationState.INITIAL
    current_intent: Optional[Intent] = None

    # Accumulated entities
    entities: ExtractedEntities = field(default_factory=ExtractedEntities)

    # Conversation history
    messages: list[dict[str, str]] = field(default_factory=list)

    # Questions and waiting for answers
    pending_question: Optional[PendingQuestion] = None

    # Metadata
    created_at: float = field(default_factory=time.time)
    updated_at: float = field(default_factory=time.time)

    # Result storage
    last_result: Optional[Any] = None

    def add_message(self, role: str, content: str) -> None:
        """Add a message to conversation history."""
        self.messages.append({
            "role": role,
            "content": content,
            "timestamp": time.time()
        })
        self.updated_at = time.time()

    def is_waiting_for_answer(self) -> bool:
        """Check if we're waiting for user to answer a question."""
        return self.pending_question is not None

    def clear_pending_question(self) -> None:
        """Clear the pending question."""
        self.pending_question = None

    def age_seconds(self) -> float:
        """Return how long since last update."""
        return time.time() - self.updated_at


class ConversationStateManager:
    """Manages conversation state across multiple user sessions."""

    def __init__(self, ttl_seconds: int = 1800):  # 30 minutes default
        self._conversations: dict[str, ConversationContext] = {}
        self._session_to_conversation: dict[str, str] = {}
        self._ttl_seconds = ttl_seconds

    # ──────────────────────────────────────────────────────────────
    # Public API
    # ──────────────────────────────────────────────────────────────

    def get_or_create_conversation(
        self,
        session_id: str,
        user_id: str,
    ) -> ConversationContext:
        """Get existing conversation or create a new one."""
        # Check if we have an active conversation for this session
        conversation_id = self._session_to_conversation.get(session_id)

        if conversation_id and conversation_id in self._conversations:
            ctx = self._conversations[conversation_id]

            # Check if conversation is expired
            if ctx.age_seconds() > self._ttl_seconds:
                # Start fresh
                return self._create_new_conversation(session_id, user_id)

            return ctx

        return self._create_new_conversation(session_id, user_id)

    def update_conversation(
        self,
        conversation_id: str,
        new_entities: Optional[ExtractedEntities] = None,
        new_intent: Optional[Intent] = None,
        new_state: Optional[ConversationState] = None,
    ) -> ConversationContext:
        """Update conversation with new information."""
        ctx = self._conversations.get(conversation_id)

        if not ctx:
            raise ValueError(f"Conversation {conversation_id} not found")

        # Merge entities
        if new_entities:
            ctx.entities = self._merge_entities(ctx.entities, new_entities)

        # Update intent
        if new_intent:
            ctx.current_intent = new_intent

        # Update state
        if new_state:
            ctx.state = new_state

        ctx.updated_at = time.time()

        return ctx

    def set_pending_question(
        self,
        conversation_id: str,
        field_name: str,
        question_text: str,
        intent: Intent,
    ) -> None:
        """Set a pending question for the conversation."""
        ctx = self._conversations.get(conversation_id)

        if not ctx:
            raise ValueError(f"Conversation {conversation_id} not found")

        ctx.pending_question = PendingQuestion(
            question_id=str(uuid.uuid4())[:8],
            field_name=field_name,
            question_text=question_text,
            intent=intent,
        )
        ctx.state = ConversationState.GATHERING_INFO
        ctx.updated_at = time.time()

    def clear_pending_question(self, conversation_id: str) -> None:
        """Clear any pending question."""
        ctx = self._conversations.get(conversation_id)

        if ctx:
            ctx.clear_pending_question()
            ctx.updated_at = time.time()

    def store_result(self, conversation_id: str, result: Any) -> None:
        """Store the result of a calculation/query."""
        ctx = self._conversations.get(conversation_id)

        if ctx:
            ctx.last_result = result
            ctx.state = ConversationState.COMPLETED
            ctx.updated_at = time.time()

    def cleanup_expired(self) -> int:
        """Remove expired conversations."""
        expired = [
            cid for cid, ctx in self._conversations.items()
            if ctx.age_seconds() > self._ttl_seconds
        ]

        for cid in expired:
            ctx = self._conversations[cid]
            # Clean up session mapping
            if ctx.session_id in self._session_to_conversation:
                del self._session_to_conversation[ctx.session_id]
            # Remove conversation
            del self._conversations[cid]

        return len(expired)

    # ──────────────────────────────────────────────────────────────
    # Internal helpers
    # ──────────────────────────────────────────────────────────────

    def _create_new_conversation(
        self,
        session_id: str,
        user_id: str,
    ) -> ConversationContext:
        """Create a new conversation context."""
        conversation_id = str(uuid.uuid4())

        ctx = ConversationContext(
            conversation_id=conversation_id,
            session_id=session_id,
            user_id=user_id,
        )

        self._conversations[conversation_id] = ctx
        self._session_to_conversation[session_id] = conversation_id

        return ctx

    @staticmethod
    def _merge_entities(
        existing: ExtractedEntities,
        new: ExtractedEntities,
    ) -> ExtractedEntities:
        """Merge new entities into existing ones, preferring new values."""
        merged = ExtractedEntities()

        # Amounts - prefer new if available, otherwise keep old
        merged.best_amount = new.best_amount if new.best_amount > 0 else existing.best_amount
        merged.amounts = new.amounts if new.amounts else existing.amounts

        # Age
        merged.age = new.age if new.age is not None else existing.age

        # Medical members
        merged.medical_members = (
            new.medical_members
            if new.medical_members is not None
            else existing.medical_members
        )

        # Year
        merged.year = new.year or existing.year

        # Province
        merged.province = new.province or existing.province

        # Entity type
        merged.entity_type = new.entity_type or existing.entity_type

        # VAT direction
        merged.vat_direction = new.vat_direction or existing.vat_direction

        # Pension deduction
        merged.pension_deduction = (
            new.pension_deduction
            if new.pension_deduction is not None
            else existing.pension_deduction
        )

        # Flags
        merged.is_primary_residence = (
            new.is_primary_residence or existing.is_primary_residence
        )
        merged.is_small_business = (
            new.is_small_business or existing.is_small_business
        )

        # User name
        merged.user_name = new.user_name or existing.user_name

        # Lists - combine unique values
        merged.source_codes = list(set(existing.source_codes + new.source_codes))
        merged.tax_ref_numbers = list(set(existing.tax_ref_numbers + new.tax_ref_numbers))
        merged.percentages = new.percentages if new.percentages else existing.percentages

        # Municipality
        merged.municipality = new.municipality or existing.municipality

        return merged
