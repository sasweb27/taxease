"""
Stage 2 — Tax-Rule Validation.

Validates extracted entities against SARS rules before passing them to the
tax engine.  Returns helpful prompts (never hard failures) for missing data.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Optional

from ..models.intent import Intent, RoutingTier, ClassificationResult
from ..models.entities import ExtractedEntities


@dataclass
class ValidationResult:
    """Output of the tax-rule validation stage."""

    is_valid: bool = True
    missing_fields: list[str] = field(default_factory=list)
    warnings: list[str] = field(default_factory=list)
    prompt_template: Optional[str] = None  # template ID to render for missing info
    adjusted_entities: Optional[ExtractedEntities] = None  # entities with defaults applied


class TaxValidator:
    """Stage 2: Validate that all data required for the identified intent is present."""

    def validate(
        self,
        classification: ClassificationResult,
        entities: ExtractedEntities,
    ) -> ValidationResult:
        """Check entity completeness for the classified intent."""

        # Social / informational intents never need validation
        if classification.tier in (RoutingTier.SOCIAL, RoutingTier.INFORMATIONAL):
            return ValidationResult(is_valid=True, adjusted_entities=entities)

        intent = classification.intent

        if intent == Intent.CALCULATE_PIT:
            return self._validate_pit(entities)
        elif intent == Intent.CALCULATE_VAT:
            return self._validate_vat(entities)
        elif intent == Intent.CALCULATE_CGT:
            return self._validate_cgt(entities)
        elif intent == Intent.CALCULATE_TRANSFER_DUTY:
            return self._validate_transfer_duty(entities)
        elif intent == Intent.CALCULATE_CORPORATE_TAX:
            return self._validate_corporate(entities)
        elif intent == Intent.CALCULATE_MUNICIPAL_RATES:
            return self._validate_municipal(entities)

        return ValidationResult(is_valid=True, adjusted_entities=entities)

    # ------------------------------------------------------------------
    # Per-intent validators
    # ------------------------------------------------------------------

    def _validate_pit(self, e: ExtractedEntities) -> ValidationResult:
        result = ValidationResult(adjusted_entities=e)

        if e.best_amount <= 0:
            result.is_valid = False
            result.missing_fields.append("income")
            result.prompt_template = "need_amount"
            return result

        # Non-blocking warnings (we can still compute with defaults)
        if e.age is None:
            result.warnings.append("Age not provided — assuming under 65. Provide your age for accurate rebates.")
        if e.medical_members is None:
            result.warnings.append("Medical aid members not provided — no medical credits applied.")

        return result

    def _validate_vat(self, e: ExtractedEntities) -> ValidationResult:
        result = ValidationResult(adjusted_entities=e)
        if e.best_amount <= 0:
            result.is_valid = False
            result.missing_fields.append("amount")
            result.prompt_template = "need_amount"
        return result

    def _validate_cgt(self, e: ExtractedEntities) -> ValidationResult:
        result = ValidationResult(adjusted_entities=e)
        if e.best_amount <= 0:
            result.is_valid = False
            result.missing_fields.append("capital_gain")
            result.prompt_template = "need_amount"
        return result

    def _validate_transfer_duty(self, e: ExtractedEntities) -> ValidationResult:
        result = ValidationResult(adjusted_entities=e)
        if e.best_amount <= 0:
            result.is_valid = False
            result.missing_fields.append("property_value")
            result.prompt_template = "need_amount"
        return result

    def _validate_corporate(self, e: ExtractedEntities) -> ValidationResult:
        result = ValidationResult(adjusted_entities=e)
        if e.best_amount <= 0:
            result.is_valid = False
            result.missing_fields.append("taxable_income")
            result.prompt_template = "need_amount"
        return result

    def _validate_municipal(self, e: ExtractedEntities) -> ValidationResult:
        result = ValidationResult(adjusted_entities=e)
        if e.municipality is None and e.province is None:
            result.is_valid = False
            result.missing_fields.append("municipality")
            result.prompt_template = "need_municipality"
        return result
