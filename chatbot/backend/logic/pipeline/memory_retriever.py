"""
Stage 3 — Contextual Memory Retrieval.

Session-based memory with 30-minute TTL.  Merges prior context (income, age,
medical, location) with the current query so multi-turn conversations work.
"""

from __future__ import annotations

import time
from typing import Optional

from ..models.context import QueryContext, SessionMemory, SESSION_TTL_SECONDS
from ..models.entities import ExtractedEntities


class MemoryRetriever:
    """Stage 3: Retrieve and merge session context with extracted entities."""

    def __init__(self) -> None:
        self._sessions: dict[str, SessionMemory] = {}

    # ------------------------------------------------------------------
    # Public API
    # ------------------------------------------------------------------

    def get_session(self, session_id: str) -> SessionMemory:
        """Get or create a session, expiring stale ones."""
        session = self._sessions.get(session_id)
        if session is None or session.is_expired():
            session = SessionMemory()
            self._sessions[session_id] = session
        return session

    def merge_context(
        self,
        session_id: str,
        query: str,
        entities: ExtractedEntities,
        context: QueryContext,
    ) -> ExtractedEntities:
        """Merge session memory into the current entities.

        Previous income/age/medical/location are carried forward when not
        re-supplied, giving the chatbot conversational continuity.
        """
        session = self.get_session(session_id)

        # --- Carry forward from session if not in current entities ---
        if entities.best_amount <= 0 and session.last_income:
            entities.best_amount = session.last_income

        if entities.age is None and session.last_age:
            entities.age = session.last_age

        if entities.medical_members is None and session.last_medical_members:
            entities.medical_members = session.last_medical_members

        if entities.province is None and session.province:
            entities.province = session.province

        if entities.user_name is None and session.user_name:
            entities.user_name = session.user_name

        # Tax year from context
        if entities.year is None and context.tax_year:
            entities.year = context.tax_year

        # --- Update session with new data from this query ---
        if entities.best_amount > 0:
            session.last_income = entities.best_amount

        if entities.age is not None:
            session.last_age = entities.age

        if entities.medical_members is not None:
            session.last_medical_members = entities.medical_members

        if entities.province:
            session.province = entities.province

        if entities.user_name:
            session.user_name = entities.user_name

        session.add_message(query)

        return entities

    def record_response(self, session_id: str, response_text: str) -> None:
        """Record the assistant's response in session history."""
        session = self.get_session(session_id)
        session.add_message(f"[Assistant]: {response_text[:200]}")

    # ------------------------------------------------------------------
    # Maintenance
    # ------------------------------------------------------------------

    def cleanup_expired(self) -> int:
        """Remove expired sessions.  Returns the count of removed sessions."""
        expired = [sid for sid, s in self._sessions.items() if s.is_expired()]
        for sid in expired:
            del self._sessions[sid]
        return len(expired)
