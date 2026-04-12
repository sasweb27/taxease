"""
Extracted-entity models for the TaxEase Response Engine.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from enum import Enum
from typing import Optional


class NumberType(str, Enum):
    CURRENCY = "currency"
    PERCENTAGE = "percentage"
    SOURCE_CODE = "source_code"
    TAX_REF = "tax_ref"
    RAW_NUMBER = "raw_number"


class VATDirection(str, Enum):
    INCLUSIVE_TO_EXCLUSIVE = "inclusive_to_exclusive"
    EXCLUSIVE_TO_INCLUSIVE = "exclusive_to_inclusive"
    CALCULATE_VAT = "calculate_vat"


class EntityType(str, Enum):
    INDIVIDUAL = "individual"
    COMPANY = "company"
    TRUST = "trust"


@dataclass
class ParsedNumber:
    """A single numeric entity extracted from user input."""

    type: NumberType
    value: float
    raw: str
    formatted: str


@dataclass
class ExtractedEntities:
    """All entities extracted from a single user query."""

    amounts: list[ParsedNumber] = field(default_factory=list)
    best_amount: float = 0.0
    age: Optional[int] = None
    medical_members: Optional[int] = None
    year: Optional[str] = None
    municipality: Optional[str] = None
    entity_type: Optional[EntityType] = None
    source_codes: list[int] = field(default_factory=list)
    tax_ref_numbers: list[str] = field(default_factory=list)
    percentages: list[ParsedNumber] = field(default_factory=list)
    pension_deduction: Optional[float] = None
    is_primary_residence: bool = False
    is_small_business: bool = False
    vat_direction: Optional[VATDirection] = None
    province: Optional[str] = None
    user_name: Optional[str] = None
