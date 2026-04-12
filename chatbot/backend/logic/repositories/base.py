"""
Abstract base repository — defines the contract for all data-access layers.
"""

from __future__ import annotations

from abc import ABC, abstractmethod
from typing import Any, Generic, List, Optional, TypeVar

T = TypeVar("T")


class BaseRepository(ABC, Generic[T]):
    """Abstract Repository contract.

    Every concrete repository must implement these methods so that the
    pipeline stages can be swapped or tested independently.
    """

    @abstractmethod
    def get_by_id(self, entity_id: str) -> Optional[T]:
        """Retrieve a single entity by its primary key."""
        ...

    @abstractmethod
    def search(self, query: str) -> List[T]:
        """Full-text or keyword search across the repository."""
        ...

    @abstractmethod
    def get_all(self) -> List[T]:
        """Return every entity (use sparingly — prefer search)."""
        ...
