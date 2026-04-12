"""
TaxEase Response Engine — Modular Python chatbot engine for South African tax compliance.

Methodical Reply Strategy:
  1. Intent Classification
  2. Tax-Rule Validation
  3. Contextual Memory Retrieval
  4. Formatted Response Generation
"""

from .coordinator import ResponseCoordinator

__all__ = ["ResponseCoordinator"]
__version__ = "1.0.0"
