"""
ResponseCoordinator — the async pipeline orchestrator.

Executes the four-stage Methodical Reply Strategy:
  1. Intent Classification
  2. Tax-Rule Validation
  3. Contextual Memory Retrieval
  4. Formatted Response Generation

Each stage is wrapped in an error boundary so that a failure in one stage
produces a graceful fallback instead of crashing the entire pipeline.
"""

from __future__ import annotations

import asyncio
import logging
import time
import uuid
from typing import Any, Optional

from .models.context import QueryContext
from .models.entities import ExtractedEntities
from .models.intent import ClassificationResult, Intent
from .models.response import EngineResponse
from .pipeline.intent_classifier import IntentClassifier
from .pipeline.tax_validator import TaxValidator, ValidationResult
from .pipeline.memory_retriever import MemoryRetriever
from .pipeline.response_formatter import ResponseFormatter
from .repositories.knowledge_repo import KnowledgeRepository
from .repositories.template_repo import TemplateRepository
from .repositories.source_code_repo import SourceCodeRepository

logger = logging.getLogger("taxease.response_engine")


class ResponseCoordinator:
    """Orchestrates the Methodical Reply Strategy pipeline.

    Usage::

        coordinator = ResponseCoordinator()
        response = await coordinator.handle_query(
            user_id="user-123",
            query="Tax on R600,000",
            context={"session_id": "sess-abc"},
        )
        print(response.text)
    """

    def __init__(self) -> None:
        # --- Pipeline stages ---
        self._classifier = IntentClassifier()
        self._validator = TaxValidator()
        self._memory = MemoryRetriever()

        # --- Repository layer ---
        self._knowledge_repo = KnowledgeRepository()
        self._template_repo = TemplateRepository()
        self._source_code_repo = SourceCodeRepository()

        # --- Response formatter (needs repos) ---
        self._formatter = ResponseFormatter(
            templates=self._template_repo,
            knowledge=self._knowledge_repo,
            source_codes=self._source_code_repo,
        )

    # ==================================================================
    # Public API
    # ==================================================================

    async def handle_query(
        self,
        user_id: str,
        query: str,
        context: Optional[dict[str, Any]] = None,
    ) -> EngineResponse:
        """Execute the full 4-stage pipeline and return a response.

        Parameters
        ----------
        user_id : str
            Unique user or session identifier.
        query : str
            The raw user message.
        context : dict, optional
            Additional metadata (account_id, tax_year, session_id).

        Returns
        -------
        EngineResponse
            Always returns a valid response — never throws.
        """
        ctx = QueryContext(
            account_id=context.get("account_id") if context else None,
            tax_year=context.get("tax_year") if context else None,
            session_id=context.get("session_id", user_id) if context else user_id,
        )
        session_id = ctx.session_id or user_id
        request_id = uuid.uuid4().hex[:8]
        start = time.perf_counter()

        logger.info("[%s] Query received from %s: %s", request_id, user_id, query[:120])

        try:
            # ── Stage 1: Intent Classification ──────────────────────
            classification, entities = await self._stage_classify(query, request_id)

            # ── Stage 2: Tax-Rule Validation ────────────────────────
            validation = await self._stage_validate(classification, entities, request_id)

            # ── Stage 3: Contextual Memory Retrieval ────────────────
            entities = await self._stage_memory(
                session_id, query, entities, ctx, request_id,
            )

            # ── Stage 4: Formatted Response Generation ──────────────
            response = await self._stage_format(
                classification, entities, validation, query, request_id,
            )

            # Record assistant response in session
            self._memory.record_response(session_id, response.text)

            elapsed = (time.perf_counter() - start) * 1000
            logger.info("[%s] Pipeline complete in %.1fms  intent=%s", request_id, elapsed, classification.intent.value)

            return response

        except Exception as exc:
            logger.exception("[%s] Unhandled pipeline error", request_id)
            return self._emergency_fallback(str(exc))

    # ==================================================================
    # Pipeline stages (each wrapped in a safe boundary)
    # ==================================================================

    async def _stage_classify(
        self, query: str, rid: str,
    ) -> tuple[ClassificationResult, ExtractedEntities]:
        """Stage 1: Intent classification + entity extraction."""
        try:
            classification = await asyncio.to_thread(self._classifier.classify, query)
            entities = await asyncio.to_thread(self._classifier.extract_entities, query)
            logger.debug("[%s] S1 → intent=%s conf=%.2f", rid, classification.intent.value, classification.confidence)
            return classification, entities
        except Exception as exc:
            logger.warning("[%s] S1 error: %s — falling back to GENERAL", rid, exc)
            return (
                ClassificationResult(intent=Intent.GENERAL, confidence=0.0),
                ExtractedEntities(),
            )

    async def _stage_validate(
        self,
        classification: ClassificationResult,
        entities: ExtractedEntities,
        rid: str,
    ) -> ValidationResult:
        """Stage 2: Tax-rule validation."""
        try:
            validation = await asyncio.to_thread(
                self._validator.validate, classification, entities,
            )
            if not validation.is_valid:
                logger.debug("[%s] S2 → missing %s", rid, validation.missing_fields)
            return validation
        except Exception as exc:
            logger.warning("[%s] S2 error: %s — skipping validation", rid, exc)
            return ValidationResult(is_valid=True, adjusted_entities=entities)

    async def _stage_memory(
        self,
        session_id: str,
        query: str,
        entities: ExtractedEntities,
        ctx: QueryContext,
        rid: str,
    ) -> ExtractedEntities:
        """Stage 3: Contextual memory merge."""
        try:
            merged = await asyncio.to_thread(
                self._memory.merge_context, session_id, query, entities, ctx,
            )
            logger.debug("[%s] S3 → context merged (amount=%.0f)", rid, merged.best_amount)
            return merged
        except Exception as exc:
            logger.warning("[%s] S3 error: %s — using raw entities", rid, exc)
            return entities

    async def _stage_format(
        self,
        classification: ClassificationResult,
        entities: ExtractedEntities,
        validation: ValidationResult,
        raw_text: str,
        rid: str,
    ) -> EngineResponse:
        """Stage 4: Response formatting."""
        try:
            # If validation says we're missing required data, show the prompt
            prompt_id = validation.prompt_template if not validation.is_valid else None

            # Special case: FAQ / Two-Pot should search by raw text
            if (
                classification.intent in (Intent.FAQ, Intent.TWO_POT)
                and prompt_id is None
            ):
                response = await asyncio.to_thread(
                    self._formatter._handle_faq_by_text, raw_text,
                )
            else:
                response = await asyncio.to_thread(
                    self._formatter.format, classification, entities, prompt_id,
                )

            logger.debug("[%s] S4 → response len=%d sources=%s", rid, len(response.text), response.sources)
            return response

        except Exception as exc:
            logger.warning("[%s] S4 error: %s — emergency fallback", rid, exc)
            return self._emergency_fallback(str(exc))

    # ==================================================================
    # Fallback
    # ==================================================================

    @staticmethod
    def _emergency_fallback(error_detail: str = "") -> EngineResponse:
        """Last-resort response — still helpful, never says 'I can't help'."""
        return EngineResponse(
            text=(
                "⚠️ **Something went wrong**\n\n"
                "I encountered an unexpected issue, but I'm still here to help!\n\n"
                "**Try asking:**\n"
                '• "Tax on R600,000 income"\n'
                '• "VAT on R10,000"\n'
                '• "When is the filing deadline?"\n\n'
                "I'll do my best to assist. 😊"
            ),
            sources=[],
            error=error_detail or None,
            chips=['"Tax on R500,000"', '"Filing deadline"', '"VAT on R10,000"'],
        )
