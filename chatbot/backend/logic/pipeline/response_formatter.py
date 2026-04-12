"""
Stage 4 — Formatted Response Generation.

Template-based Markdown response generation with source citations,
follow-up chips, and "always-helpful" fallback.
"""

from __future__ import annotations

import datetime
from typing import Any, Optional

from ..models.intent import ClassificationResult, Intent, RoutingTier
from ..models.entities import ExtractedEntities
from ..models.response import CalculationResult, EngineResponse
from ..repositories.template_repo import TemplateRepository
from ..repositories.knowledge_repo import KnowledgeRepository
from ..repositories.source_code_repo import SourceCodeRepository
from ..services.tax_engine import SARSTaxEngine


class ResponseFormatter:
    """Stage 4: Assemble the final EngineResponse with citations and chips."""

    def __init__(
        self,
        templates: TemplateRepository,
        knowledge: KnowledgeRepository,
        source_codes: SourceCodeRepository,
    ) -> None:
        self._templates = templates
        self._knowledge = knowledge
        self._source_codes = source_codes
        self._engine = SARSTaxEngine()

    # ------------------------------------------------------------------
    # Public API
    # ------------------------------------------------------------------

    def format(
        self,
        classification: ClassificationResult,
        entities: ExtractedEntities,
        validation_prompt: Optional[str] = None,
    ) -> EngineResponse:
        """Produce the final response based on intent, entities, and validation."""

        # If validation failed, render the prompt template
        if validation_prompt:
            return self._render_prompt(validation_prompt, classification.intent)

        intent = classification.intent

        # --- Social tier ---
        if classification.tier == RoutingTier.SOCIAL:
            return self._handle_social(intent, entities)

        # --- Informational tier ---
        if classification.tier == RoutingTier.INFORMATIONAL:
            return self._handle_informational(intent, entities)

        # --- Computational tier ---
        return self._handle_computational(intent, entities)

    # ------------------------------------------------------------------
    # Social handlers
    # ------------------------------------------------------------------

    def _handle_social(self, intent: Intent, entities: ExtractedEntities) -> EngineResponse:
        time_greeting = self._time_greeting()

        # Warm, helpful greeting responses
        if entities.user_name:
            tpl = self._templates.get_by_id("greeting_personalized")
            if tpl:
                text = tpl.template.replace("{time_greeting}", time_greeting).replace("{name}", entities.user_name)
                return EngineResponse(text=text, sources=[], chips=self._social_chips())
            else:
                # Friendly personalized fallback
                text = f"{time_greeting}, {entities.user_name}! 😊\n\nI'm your TaxEase AI assistant, here to help you with South African tax calculations, SARS procedures, and tax-related questions.\n\nWhat would you like help with today?"
                return EngineResponse(text=text, sources=[], chips=self._social_chips())

        tpl = self._templates.get_by_id("greeting")
        if tpl:
            text = tpl.template.replace("{time_greeting}", time_greeting)
        else:
            # Warm, helpful default greeting
            text = f"{time_greeting}! 👋\n\nWelcome to TaxEase! I'm here to help you with:\n\n• **Tax calculations** - Personal income tax, VAT, capital gains, and more\n• **SARS information** - Deadlines, procedures, and regulations\n• **Tax planning** - Deductions, rebates, and optimization tips\n\nHow can I assist you with your tax needs today?"

        return EngineResponse(text=text, sources=[], chips=self._social_chips())

    # ------------------------------------------------------------------
    # Informational handlers
    # ------------------------------------------------------------------

    def _handle_informational(self, intent: Intent, entities: ExtractedEntities) -> EngineResponse:
        if intent == Intent.FAQ or intent == Intent.TWO_POT:
            return self._handle_faq(entities)

        if intent == Intent.SOURCE_CODE_LOOKUP:
            return self._handle_source_code(entities)

        if intent == Intent.SYSTEM_STATUS:
            return self._handle_system_status()

        # Balance / status — informational fallback
        return self._helpful_fallback()

    def _handle_faq(self, entities: ExtractedEntities) -> EngineResponse:
        # Build a pseudo-query from amounts or source codes
        query_parts: list[str] = []
        if entities.source_codes:
            query_parts.append(str(entities.source_codes[0]))

        # Search knowledge
        # We need the original text — entity extraction already ran. Use a broad search.
        all_faqs = self._knowledge.get_all()
        # Try two-pot specific first
        two_pot = [f for f in all_faqs if "two" in " ".join(f.keywords) or "savings" in " ".join(f.keywords)]
        if two_pot:
            faq = two_pot[0]
            return EngineResponse(
                text=faq.answer,
                sources=[faq.source],
                chips=['"Tax on R500,000"', '"What are the rebates?"', '"Filing deadline"'],
            )

        # Generic: return first matching FAQ (caller should pass raw text for search)
        return self._helpful_fallback()

    def _handle_faq_by_text(self, raw_text: str) -> EngineResponse:
        """Search FAQs using the original user text."""
        results = self._knowledge.search(raw_text)
        if results:
            faq = results[0]
            return EngineResponse(
                text=faq.answer,
                sources=[faq.source],
                chips=['"Tax on R500,000"', '"Show me rebates"', '"VAT on R10,000"'],
            )
        return self._helpful_fallback()

    def _handle_source_code(self, entities: ExtractedEntities) -> EngineResponse:
        if not entities.source_codes:
            return EngineResponse(
                text="Please provide a 4-digit SARS source code (e.g. 3601, 4003).",
                sources=[],
                chips=['"Code 3601"', '"Code 4003"', '"Code 3615"'],
            )

        lines: list[str] = []
        sources_used: list[str] = ["SARS IRP5 Certificate Guide"]
        for code in entities.source_codes:
            entry = self._source_codes.lookup(code)
            if entry:
                lines.append(
                    f"**Code {entry.code}** — {entry.description}\n"
                    f"• Category: {entry.category.title()}\n"
                    f"• Tax Implication: {entry.tax_implication}"
                )
            else:
                lines.append(f"**Code {code}** — Not found in the registry.")

        text = "📋 **SARS Source Code Lookup**\n\n" + "\n\n".join(lines)
        return EngineResponse(text=text, sources=sources_used, chips=['"Tax on R600,000"', '"Show all deduction codes"'])

    def _handle_system_status(self) -> EngineResponse:
        tpl = self._templates.get_by_id("system_status")
        if tpl:
            text = (
                tpl.template
                .replace("{version}", "1.0.0")
                .replace("{tax_years}", ", ".join(SARSTaxEngine.available_years()))
                .replace("{last_update}", datetime.date.today().isoformat())
            )
            return EngineResponse(text=text, sources=[])
        return EngineResponse(text="System operational.", sources=[])

    # ------------------------------------------------------------------
    # Computational handlers
    # ------------------------------------------------------------------

    def _handle_computational(self, intent: Intent, entities: ExtractedEntities) -> EngineResponse:
        if intent == Intent.CALCULATE_PIT:
            return self._compute_pit(entities)
        elif intent == Intent.CALCULATE_VAT:
            return self._compute_vat(entities)
        elif intent == Intent.CALCULATE_CGT:
            return self._compute_cgt(entities)
        elif intent == Intent.CALCULATE_TRANSFER_DUTY:
            return self._compute_transfer_duty(entities)
        elif intent == Intent.CALCULATE_CORPORATE_TAX:
            return self._compute_corporate(entities)
        elif intent == Intent.CALCULATE_MUNICIPAL_RATES:
            return self._compute_municipal(entities)
        return self._helpful_fallback()

    def _compute_pit(self, e: ExtractedEntities) -> EngineResponse:
        result = SARSTaxEngine.calculate_pit(
            income=e.best_amount,
            age=e.age,
            year=e.year,
            medical_members=e.medical_members,
            pension_deduction=e.pension_deduction,
        )
        fa = result.final_amounts
        pro_tips = [
            "Contribute to a retirement annuity to reduce taxable income (up to 27.5%, max R350k p.a.).",
            "Keep a logbook if you receive a travel allowance — it can reduce your taxable benefit.",
            "Section 18A donations to approved PBOs are deductible up to 10% of taxable income.",
        ]
        import hashlib
        tip_idx = int(hashlib.md5(str(e.best_amount).encode()).hexdigest(), 16) % len(pro_tips)

        tpl = self._templates.get_by_id("pit_result")
        if tpl:
            text = (
                tpl.template
                .replace("{year}", e.year or "2026")
                .replace("{income}", f"{e.best_amount:,.0f}")
                .replace("{gross_tax}", f"{fa.get('gross_tax', 0):,.2f}")
                .replace("{primary_rebate}", f"{fa.get('primary_rebate', 0):,.2f}")
                .replace("{secondary_rebate}", f"{fa.get('secondary_rebate', 0):,.2f}")
                .replace("{medical_credits}", f"{fa.get('medical_credits', 0):,.2f}")
                .replace("{net_tax}", f"{fa.get('net_tax', 0):,.2f}")
                .replace("{monthly_paye}", f"{fa.get('monthly_paye', 0):,.2f}")
                .replace("{pro_tip}", pro_tips[tip_idx])
            )
        else:
            text = result.summary

        # Append assumptions
        if result.assumptions:
            text += "\n\n📌 **Assumptions:**\n" + "\n".join(f"• {a}" for a in result.assumptions)

        chips = ['"Add my age"', '"I have 3 medical members"', '"VAT on R10,000"']
        return EngineResponse(text=text, sources=result.sources, data=result, chips=chips)

    def _compute_vat(self, e: ExtractedEntities) -> EngineResponse:
        direction = e.vat_direction.value if e.vat_direction else "exclusive_to_inclusive"
        result = SARSTaxEngine.calculate_vat(amount=e.best_amount, direction=direction)
        text = result.summary
        return EngineResponse(text=f"📉 **VAT Calculation**\n\n{text}", sources=result.sources, data=result,
                              chips=['"Remove VAT from R11,500"', '"Add VAT to R10,000"'])

    def _compute_cgt(self, e: ExtractedEntities) -> EngineResponse:
        entity_type = e.entity_type.value if e.entity_type else "individual"
        result = SARSTaxEngine.calculate_cgt(
            gain=e.best_amount,
            entity_type=entity_type,
            is_primary_residence=e.is_primary_residence,
            is_small_business=e.is_small_business,
            year=e.year,
        )
        text = f"📈 **Capital Gains Tax Calculation**\n\n{result.summary}"
        if result.assumptions:
            text += "\n\n📌 **Assumptions:**\n" + "\n".join(f"• {a}" for a in result.assumptions)
        return EngineResponse(text=text, sources=result.sources, data=result,
                              chips=['"CGT for a company"', '"Primary residence exemption"'])

    def _compute_transfer_duty(self, e: ExtractedEntities) -> EngineResponse:
        result = SARSTaxEngine.calculate_transfer_duty(property_value=e.best_amount, year=e.year)
        fa = result.final_amounts
        tpl = self._templates.get_by_id("transfer_duty_result")
        if tpl:
            text = (
                tpl.template
                .replace("{year}", e.year or "2026")
                .replace("{property_value}", f"{fa.get('property_value', 0):,.0f}")
                .replace("{duty}", f"{fa.get('transfer_duty', 0):,.2f}")
            )
        else:
            text = result.summary
        return EngineResponse(text=text, sources=result.sources, data=result,
                              chips=['"Tax on R800,000 income"', '"CGT on R500,000"'])

    def _compute_corporate(self, e: ExtractedEntities) -> EngineResponse:
        tax_type = "sbc" if e.is_small_business else "standard"
        result = SARSTaxEngine.calculate_corporate_tax(
            income=e.best_amount, tax_type=tax_type, year=e.year,
        )
        text = f"🏢 **Corporate Tax Calculation**\n\n{result.summary}"
        return EngineResponse(text=text, sources=result.sources, data=result,
                              chips=['"SBC tax rates"', '"Personal income tax"'])

    def _compute_municipal(self, e: ExtractedEntities) -> EngineResponse:
        municipality_name = e.municipality or ""
        muni = self._knowledge.get_municipality(municipality_name)
        if not muni:
            tpl = self._templates.get_by_id("need_municipality")
            return EngineResponse(
                text=tpl.template if tpl else "Please specify your municipality.",
                sources=[],
            )
        tpl = self._templates.get_by_id("municipal_rates_result")
        if tpl:
            text = (
                tpl.template
                .replace("{municipality}", muni.name)
                .replace("{rate}", f"{muni.rate * 100:.4f}")
                .replace("{rebate}", f"{muni.rebate:,.0f}")
                .replace("{water}", f"{muni.water:.2f}")
                .replace("{electricity}", f"{muni.electricity:.2f}")
            )
        else:
            text = f"{muni.name}: Rate {muni.rate}, Rebate R{muni.rebate}"
        return EngineResponse(text=text, sources=[f"{muni.name} Tariff Guide 2026/27"])

    # ------------------------------------------------------------------
    # Helpers
    # ------------------------------------------------------------------

    def _render_prompt(self, template_id: str, intent: Intent) -> EngineResponse:
        """Render a validation-prompt template (e.g. 'need_amount')."""
        tpl = self._templates.get_by_id(template_id)
        if tpl:
            type_label = {
                Intent.CALCULATE_PIT: "income tax",
                Intent.CALCULATE_VAT: "VAT",
                Intent.CALCULATE_CGT: "capital gains tax",
                Intent.CALCULATE_TRANSFER_DUTY: "transfer duty",
                Intent.CALCULATE_CORPORATE_TAX: "corporate tax",
            }.get(intent, "your tax query")
            text = tpl.template.replace("{type}", type_label)
            return EngineResponse(text=text, sources=[])
        return self._helpful_fallback()

    def _helpful_fallback(self) -> EngineResponse:
        """Always-helpful fallback — never says 'I can't help'."""
        tpl = self._templates.get_by_id("fallback")
        text = tpl.template if tpl else (
            "I'd love to help! Try asking me about income tax, VAT, CGT, "
            "transfer duty, or SARS procedures."
        )
        return EngineResponse(
            text=text,
            sources=[],
            chips=['"Tax on R600,000"', '"VAT on R10,000"', '"Filing deadline"'],
        )

    @staticmethod
    def _time_greeting() -> str:
        hour = datetime.datetime.now().hour
        if hour < 12:
            return "Good morning"
        elif hour < 18:
            return "Good afternoon"
        return "Good evening"

    @staticmethod
    def _social_chips() -> list[str]:
        return ['"Tax on R500,000"', '"When is the filing deadline?"', '"What is source code 3601?"']
