"""Repository layer — data access via the Repository Pattern."""

from .base import BaseRepository
from .knowledge_repo import KnowledgeRepository
from .template_repo import TemplateRepository
from .source_code_repo import SourceCodeRepository

__all__ = [
    "BaseRepository",
    "KnowledgeRepository",
    "TemplateRepository",
    "SourceCodeRepository",
]
