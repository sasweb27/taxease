"""
Intent and classification models for the TaxEase Response Engine.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from enum import Enum


class Intent(str, Enum):
    """All recognised user intents for the TaxEase chatbot."""

    GREETING = "greeting"
    CALCULATE_PIT = "calculate_pit"
    CALCULATE_VAT = "calculate_vat"
    CALCULATE_CGT = "calculate_cgt"
    CALCULATE_TRANSFER_DUTY = "calculate_transfer_duty"
    CALCULATE_CORPORATE_TAX = "calculate_corporate_tax"
    CALCULATE_MUNICIPAL_RATES = "calculate_municipal_rates"
    SOURCE_CODE_LOOKUP = "source_code_lookup"
    FAQ = "faq"
    TWO_POT = "two_pot"
    BALANCE_CHECK = "balance_check"
    STATUS_CHECK = "get_status"
    SYSTEM_STATUS = "system_status"
    GENERAL = "general"


class RoutingTier(str, Enum):
    """Three-tier semantic routing classification."""

    SOCIAL = "social"           # Greetings, thanks, small talk
    INFORMATIONAL = "informational"  # FAQs, source codes, rules
    COMPUTATIONAL = "computational"  # Calculations requiring the tax engine


# Map each intent to its routing tier
INTENT_TIER_MAP: dict[Intent, RoutingTier] = {
    Intent.GREETING:                   RoutingTier.SOCIAL,
    Intent.GENERAL:                    RoutingTier.SOCIAL,
    Intent.FAQ:                        RoutingTier.INFORMATIONAL,
    Intent.TWO_POT:                    RoutingTier.INFORMATIONAL,
    Intent.SOURCE_CODE_LOOKUP:         RoutingTier.INFORMATIONAL,
    Intent.BALANCE_CHECK:              RoutingTier.INFORMATIONAL,
    Intent.STATUS_CHECK:               RoutingTier.INFORMATIONAL,
    Intent.SYSTEM_STATUS:              RoutingTier.INFORMATIONAL,
    Intent.CALCULATE_PIT:              RoutingTier.COMPUTATIONAL,
    Intent.CALCULATE_VAT:              RoutingTier.COMPUTATIONAL,
    Intent.CALCULATE_CGT:              RoutingTier.COMPUTATIONAL,
    Intent.CALCULATE_TRANSFER_DUTY:    RoutingTier.COMPUTATIONAL,
    Intent.CALCULATE_CORPORATE_TAX:    RoutingTier.COMPUTATIONAL,
    Intent.CALCULATE_MUNICIPAL_RATES:  RoutingTier.COMPUTATIONAL,
}


@dataclass
class ClassificationResult:
    """Output of the intent-classification pipeline stage."""

    intent: Intent
    confidence: float  # 0.0 – 1.0
    tier: RoutingTier = field(init=False)
    matched_patterns: list[str] = field(default_factory=list)

    def __post_init__(self) -> None:
        self.tier = INTENT_TIER_MAP.get(self.intent, RoutingTier.SOCIAL)
