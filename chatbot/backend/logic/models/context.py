"""
Session memory and query-context models.
"""

from __future__ import annotations

import time
from dataclasses import dataclass, field
from typing import Optional


SESSION_TTL_SECONDS: int = 30 * 60  # 30 minutes


@dataclass
class SessionMemory:
    """Per-user conversational context with a 30-minute TTL."""

    last_income: Optional[float] = None
    last_age: Optional[int] = None
    last_medical_members: Optional[int] = None
    location: Optional[str] = None
    province: Optional[str] = None
    entity_type: Optional[str] = None
    user_name: Optional[str] = None
    recent_messages: list[str] = field(default_factory=list)
    last_active: float = field(default_factory=time.time)

    # ------------------------------------------------------------------
    # Helpers
    # ------------------------------------------------------------------
    def is_expired(self) -> bool:
        return (time.time() - self.last_active) > SESSION_TTL_SECONDS

    def touch(self) -> None:
        self.last_active = time.time()

    def add_message(self, message: str, max_history: int = 10) -> None:
        self.recent_messages.append(message)
        if len(self.recent_messages) > max_history:
            self.recent_messages = self.recent_messages[-max_history:]
        self.touch()


@dataclass
class QueryContext:
    """Metadata attached to each inbound query."""

    account_id: Optional[str] = None
    tax_year: Optional[str] = None
    session_id: Optional[str] = None
