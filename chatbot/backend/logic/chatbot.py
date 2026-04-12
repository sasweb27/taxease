"""
TaxEase Intelligent Chatbot — the main conversational interface.

This is the complete chatbot framework that:
- Handles multi-turn conversations with context
- Asks intelligent follow-up questions when information is missing
- Performs accurate tax calculations using the SARS engine
- Provides helpful, conversational responses
- Tracks conversation state across sessions
"""

from __future__ import annotations

import asyncio
import logging
import time
from typing import Any, Optional

from .conversation.question_generator import QuestionGenerator
from .conversation.state_manager import (
    ConversationContext,
    ConversationState,
    ConversationStateManager,
)
from .models.entities import ExtractedEntities
from .models.intent import ClassificationResult, Intent
from .models.response import EngineResponse
from .pipeline.intent_classifier import IntentClassifier
from .pipeline.memory_retriever import MemoryRetriever
from .pipeline.response_formatter import ResponseFormatter
from .pipeline.tax_validator import TaxValidator
from .repositories.knowledge_repo import KnowledgeRepository
from .repositories.source_code_repo import SourceCodeRepository
from .repositories.template_repo import TemplateRepository
from .services.tax_engine import SARSTaxEngine

logger = logging.getLogger("taxease.chatbot")


class TaxEaseChatbot:
    """
    Main chatbot interface - handles complete conversational tax assistance.

    Features:
    - Multi-turn conversations with context memory
    - Intelligent follow-up questions for missing information
    - Accurate SARS-compliant tax calculations
    - Natural, helpful responses
    - Session management with 30-minute TTL

    Usage:
        chatbot = TaxEaseChatbot()
        response = await chatbot.chat(
            user_id="user-123",
            session_id="session-abc",
            message="I want to calculate tax on my income"
        )
        print(response.text)
    """

    def __init__(self) -> None:
        # Core components
        self._classifier = IntentClassifier()
        self._validator = TaxValidator()
        self._memory = MemoryRetriever()

        # Repositories
        self._knowledge_repo = KnowledgeRepository()
        self._template_repo = TemplateRepository()
        self._source_code_repo = SourceCodeRepository()

        # Response formatter
        self._formatter = ResponseFormatter(
            templates=self._template_repo,
            knowledge=self._knowledge_repo,
            source_codes=self._source_code_repo,
        )

        # Tax engine
        self._engine = SARSTaxEngine()

        # Conversation management (NEW!)
        self._conversation_manager = ConversationStateManager(ttl_seconds=1800)
        self._question_generator = QuestionGenerator()

        logger.info("TaxEase Chatbot initialized - ready for conversations!")

    # ══════════════════════════════════════════════════════════════
    # Public API
    # ══════════════════════════════════════════════════════════════

    async def chat(
        self,
        user_id: str,
        message: str,
        session_id: Optional[str] = None,
        context: Optional[dict[str, Any]] = None,
    ) -> EngineResponse:
        """
        Main chat interface - handles a single message in a conversation.

        Parameters
        ----------
        user_id : str
            Unique user identifier
        message : str
            The user's message
        session_id : str, optional
            Session identifier (defaults to user_id)
        context : dict, optional
            Additional context (account_id, tax_year, etc.)

        Returns
        -------
        EngineResponse
            The chatbot's response with text, sources, and suggestions
        """
        session_id = session_id or user_id
        start_time = time.perf_counter()

        logger.info(
            f"[{session_id}] New message from {user_id}: {message[:100]}"
        )

        try:
            # Get or create conversation context
            conversation = self._conversation_manager.get_or_create_conversation(
                session_id=session_id,
                user_id=user_id,
            )

            # Add user message to history
            conversation.add_message("user", message)

            # Process the message
            response = await self._process_message(
                conversation=conversation,
                message=message,
                context=context or {},
            )

            # Add response to history
            conversation.add_message("assistant", response.text)

            elapsed_ms = (time.perf_counter() - start_time) * 1000
            logger.info(
                f"[{session_id}] Response generated in {elapsed_ms:.1f}ms - "
                f"state={conversation.state.value}"
            )

            return response

        except Exception as exc:
            logger.exception(f"[{session_id}] Error processing message")
            return self._emergency_fallback(str(exc))

    async def reset_conversation(self, session_id: str) -> None:
        """Reset/clear a conversation session."""
        # Remove from state manager (will auto-create new one on next message)
        if session_id in self._conversation_manager._session_to_conversation:
            conversation_id = self._conversation_manager._session_to_conversation[session_id]
            if conversation_id in self._conversation_manager._conversations:
                del self._conversation_manager._conversations[conversation_id]
            del self._conversation_manager._session_to_conversation[session_id]

        logger.info(f"[{session_id}] Conversation reset")

    def get_conversation_status(self, session_id: str) -> dict[str, Any]:
        """Get the current status of a conversation."""
        if session_id not in self._conversation_manager._session_to_conversation:
            return {"exists": False}

        conversation_id = self._conversation_manager._session_to_conversation[session_id]
        conversation = self._conversation_manager._conversations.get(conversation_id)

        if not conversation:
            return {"exists": False}

        return {
            "exists": True,
            "conversation_id": conversation.conversation_id,
            "state": conversation.state.value,
            "intent": conversation.current_intent.value if conversation.current_intent else None,
            "message_count": len(conversation.messages),
            "waiting_for_answer": conversation.is_waiting_for_answer(),
            "age_seconds": conversation.age_seconds(),
        }

    # ══════════════════════════════════════════════════════════════
    # Core Processing Logic
    # ══════════════════════════════════════════════════════════════

    async def _process_message(
        self,
        conversation: ConversationContext,
        message: str,
        context: dict[str, Any],
    ) -> EngineResponse:
        """Process a message within a conversation context."""

        # ─────────────────────────────────────────────────────────
        # Step 1: Classify intent and extract entities
        # ─────────────────────────────────────────────────────────
        classification, entities = await self._classify_and_extract(message)

        logger.debug(
            f"[{conversation.session_id}] Intent: {classification.intent.value}, "
            f"confidence: {classification.confidence:.2f}"
        )

        # ─────────────────────────────────────────────────────────
        # Step 2: Check if we're waiting for an answer
        # ─────────────────────────────────────────────────────────
        if conversation.is_waiting_for_answer():
            return await self._handle_answer(
                conversation=conversation,
                message=message,
                new_entities=entities,
                context=context,
            )

        # ─────────────────────────────────────────────────────────
        # Step 3: Handle social intents (greetings, thanks, etc.)
        # ─────────────────────────────────────────────────────────
        if classification.intent in (Intent.GREETING, Intent.GENERAL):
            # For greetings or general queries without computational intent
            if entities.best_amount <= 0 and not entities.source_codes:
                response = self._formatter._handle_social(
                    classification.intent, entities
                )
                conversation.state = ConversationState.INITIAL
                return response

        # ─────────────────────────────────────────────────────────
        # Step 4: Update conversation with new intent and entities
        # ─────────────────────────────────────────────────────────
        self._conversation_manager.update_conversation(
            conversation_id=conversation.conversation_id,
            new_entities=entities,
            new_intent=classification.intent,
        )

        # ─────────────────────────────────────────────────────────
        # Step 5: Check if we have enough information
        # ─────────────────────────────────────────────────────────
        field_name, question = self._question_generator.generate_question(
            intent=classification.intent,
            entities=conversation.entities,
        )

        if field_name and question:
            # We need more information - ask a follow-up question
            self._conversation_manager.set_pending_question(
                conversation_id=conversation.conversation_id,
                field_name=field_name,
                question_text=question,
                intent=classification.intent,
            )

            # Add helpful context
            response_text = f"{question}\n\n"

            # Add what we know so far if relevant
            if conversation.entities.best_amount > 0:
                response_text += f"💡 I have the amount: R{conversation.entities.best_amount:,.2f}\n"

            if conversation.entities.age is not None:
                response_text += f"💡 I have your age: {conversation.entities.age}\n"

            # Get suggestions
            chips = self._question_generator.get_suggestions_for_intent(
                classification.intent
            )

            return EngineResponse(
                text=response_text.strip(),
                sources=[],
                chips=chips,
            )

        # ─────────────────────────────────────────────────────────
        # Step 6: We have enough info - validate and compute
        # ─────────────────────────────────────────────────────────
        return await self._compute_response(
            conversation=conversation,
            classification=classification,
            context=context,
        )

    async def _handle_answer(
        self,
        conversation: ConversationContext,
        message: str,
        new_entities: ExtractedEntities,
        context: dict[str, Any],
    ) -> EngineResponse:
        """Handle user's answer to a pending question."""
        pending = conversation.pending_question

        if not pending:
            # Shouldn't happen, but handle gracefully
            return await self._process_message(conversation, message, context)

        logger.debug(
            f"[{conversation.session_id}] Processing answer for field: {pending.field_name}"
        )

        # Update entities with the answer
        self._conversation_manager.update_conversation(
            conversation_id=conversation.conversation_id,
            new_entities=new_entities,
        )

        # Clear the pending question
        self._conversation_manager.clear_pending_question(
            conversation.conversation_id
        )

        # Check if we now have enough information
        field_name, question = self._question_generator.generate_question(
            intent=pending.intent,
            entities=conversation.entities,
        )

        if field_name and question:
            # Still missing something - ask another question
            self._conversation_manager.set_pending_question(
                conversation_id=conversation.conversation_id,
                field_name=field_name,
                question_text=question,
                intent=pending.intent,
            )

            chips = self._question_generator.get_suggestions_for_intent(
                pending.intent
            )

            return EngineResponse(
                text=question,
                sources=[],
                chips=chips,
            )

        # We have everything - compute!
        classification = ClassificationResult(
            intent=pending.intent,
            confidence=1.0,
            matched_patterns=[],
        )

        return await self._compute_response(
            conversation=conversation,
            classification=classification,
            context=context,
        )

    async def _compute_response(
        self,
        conversation: ConversationContext,
        classification: ClassificationResult,
        context: dict[str, Any],
    ) -> EngineResponse:
        """Compute the final response using all available information."""

        # Validate the data
        validation = await asyncio.to_thread(
            self._validator.validate,
            classification,
            conversation.entities,
        )

        if not validation.is_valid:
            # Validation failed - ask for missing info
            field_name, question = self._question_generator.generate_question(
                intent=classification.intent,
                entities=conversation.entities,
            )

            if field_name and question:
                self._conversation_manager.set_pending_question(
                    conversation_id=conversation.conversation_id,
                    field_name=field_name,
                    question_text=question,
                    intent=classification.intent,
                )

                chips = self._question_generator.get_suggestions_for_intent(
                    classification.intent
                )

                return EngineResponse(
                    text=question,
                    sources=[],
                    chips=chips,
                )

        # Format and generate response
        response = await asyncio.to_thread(
            self._formatter.format,
            classification,
            conversation.entities,
            validation.prompt_template if not validation.is_valid else None,
        )

        # Store result and mark conversation as completed
        self._conversation_manager.store_result(
            conversation_id=conversation.conversation_id,
            result=response.data if hasattr(response, 'data') else None,
        )

        # Add contextual follow-up suggestions
        response.chips = self._generate_contextual_chips(
            intent=classification.intent,
            entities=conversation.entities,
        )

        return response

    async def _classify_and_extract(
        self, message: str
    ) -> tuple[ClassificationResult, ExtractedEntities]:
        """Classify intent and extract entities from message."""
        classification = await asyncio.to_thread(
            self._classifier.classify, message
        )
        entities = await asyncio.to_thread(
            self._classifier.extract_entities, message
        )

        return classification, entities

    # ══════════════════════════════════════════════════════════════
    # Helper Methods
    # ══════════════════════════════════════════════════════════════

    def _generate_contextual_chips(
        self,
        intent: Intent,
        entities: ExtractedEntities,
    ) -> list[str]:
        """Generate contextual follow-up suggestions."""
        chips = []

        # If we just did a calculation, suggest related ones
        if intent == Intent.CALCULATE_PIT:
            chips.extend([
                '"Add medical aid members"',
                '"VAT on R10,000"',
                '"When is the filing deadline?"',
            ])
        elif intent == Intent.CALCULATE_VAT:
            chips.extend([
                '"Tax on my income"',
                '"Remove VAT from R11,500"',
                '"CGT on R500,000"',
            ])
        elif intent == Intent.CALCULATE_CGT:
            chips.extend([
                '"Transfer duty on R2M"',
                '"Tax on R600,000"',
                '"Primary residence exclusion"',
            ])
        elif intent == Intent.FAQ:
            chips.extend([
                '"Tax on R500,000"',
                '"VAT on R10,000"',
                '"Calculate CGT"',
            ])
        else:
            # Default suggestions
            chips.extend([
                '"Tax on R600,000"',
                '"VAT on R10,000"',
                '"Filing deadline"',
            ])

        return chips[:3]  # Limit to 3 chips

    @staticmethod
    def _emergency_fallback(error_detail: str = "") -> EngineResponse:
        """Last-resort response when something goes wrong."""
        return EngineResponse(
            text=(
                "⚠️ **Something went wrong**\n\n"
                "I encountered an unexpected issue, but I'm still here to help!\n\n"
                "**Try asking:**\n"
                '• "Tax on R600,000 income"\n'
                '• "VAT on R10,000"\n'
                '• "When is the filing deadline?"\n\n'
                "Let me know how I can assist you. 😊"
            ),
            sources=[],
            error=error_detail or None,
            chips=['"Tax on R500,000"', '"Filing deadline"', '"VAT on R10,000"'],
        )
