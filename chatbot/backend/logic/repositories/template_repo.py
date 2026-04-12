"""
Template Repository — markdown response templates for every intent.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import List, Optional

from .base import BaseRepository


@dataclass
class ResponseTemplate:
    id: str
    template: str
    sources: list[str]


# ============================================================
# Static Templates
# ============================================================

_TEMPLATES: dict[str, ResponseTemplate] = {

    # ------------------------------------------------------------------
    # Social tier
    # ------------------------------------------------------------------
    "greeting": ResponseTemplate(
        id="greeting",
        template=(
            "{time_greeting}! I'm your **TaxEase Tax Advisor** — a SARS-compliant expert "
            "here to help with South African tax matters.\n\n"
            "I can assist you with:\n"
            "• **Income tax calculations** — just share your income\n"
            "• **VAT, CGT, Transfer Duty** — all SARS-compliant\n"
            "• **Tax deadlines, rebates, and procedures**\n"
            "• **IRP5 source code lookups**\n\n"
            "How can I assist you today?"
        ),
        sources=[],
    ),
    "greeting_personalized": ResponseTemplate(
        id="greeting_personalized",
        template="{time_greeting}, {name}! Welcome back to TaxEase. How can I help you today?",
        sources=[],
    ),
    "contextual_welcome": ResponseTemplate(
        id="contextual_welcome",
        template=(
            "Welcome to TaxEase! I'm glad you reached out{location_msg}.\n\n"
            "{entity_context}Just tell me what you need — or share some financial details "
            "and I'll run the numbers for you."
        ),
        sources=[],
    ),
    "who_am_i": ResponseTemplate(
        id="who_am_i",
        template=(
            "I'm your **TaxEase Tax Advisor** — a specialist in South African tax compliance.\n\n"
            "I use SARS-compliant formulas to provide **precise, deterministic calculations**. "
            "Every number I produce comes directly from the official SARS tax tables.\n\n"
            "**How I can help:**\n"
            "• Calculate Income Tax, VAT, CGT, Corp Tax, and Transfer Duty\n"
            "• Look up IRP5 source codes and validate tax reference numbers\n"
            "• Explain SARS rules, deadlines, and procedures\n"
            "• Factor in rebates, medical credits, and pension deductions\n\n"
            "Think of me as a SARS auditor who's **on your side**. How can I help?"
        ),
        sources=[],
    ),
    "thanks": ResponseTemplate(
        id="thanks",
        template="You're very welcome! Feel free to ask anything else — I'm here whenever you need tax guidance. 😊",
        sources=[],
    ),
    "small_talk": ResponseTemplate(
        id="small_talk",
        template=(
            "👋 I'm the TaxEase Tax Advisor — I specialise in South African tax calculations and compliance.\n\n"
            "**Try asking me to calculate something:**\n"
            '• "What is the tax on R600,000 income?"\n'
            '• "VAT on R10,000"\n'
            '• "I earn R800k and I\'m 67 years old"'
        ),
        sources=[],
    ),

    # ------------------------------------------------------------------
    # Computational tier
    # ------------------------------------------------------------------
    "pit_result": ResponseTemplate(
        id="pit_result",
        template=(
            "🇿🇦 **TaxEase Calculator ({year})**\n\n"
            "Here is your estimated tax breakdown based on a taxable income of **R{income}**:\n\n"
            "| Description | Amount |\n"
            "| :--- | :--- |\n"
            "| **Gross Tax on Income** | R{gross_tax} |\n"
            "| Less: Primary Rebate | (R{primary_rebate}) |\n"
            "| Less: Age Rebate (65+) | (R{secondary_rebate}) |\n"
            "| Less: Medical Tax Credits | (R{medical_credits}) |\n"
            "| **Net Tax Payable** | **R{net_tax}** |\n"
            "| *Monthly Deduction (PAYE)* | *R{monthly_paye}* |\n\n"
            "💡 **Pro-Tip:** {pro_tip}\n\n"
            "⚠️ *Disclaimer: This is an estimate based on provided data. Actual assessment may vary.*"
        ),
        sources=["SARS PAYE Tables {year}", "Income Tax Act"],
    ),
    "transfer_duty_result": ResponseTemplate(
        id="transfer_duty_result",
        template=(
            "🏠 **Transfer Duty Calculation ({year})**\n\n"
            "| Property Value | R{property_value} |\n"
            "|----------------|------------------|\n"
            "| **Transfer Duty** | **R{duty}** |\n\n"
            "📋 *Transfer duty is payable within 6 months of acquisition. "
            "Properties under R1.1M are exempt.*"
        ),
        sources=["Transfer Duty Act {year}"],
    ),
    "vat_info": ResponseTemplate(
        id="vat_info",
        template=(
            "📉 **Value Added Tax (VAT)**\n\n"
            "**Rate:** Standard 15%\n"
            "**Zero-rated:** 0% (e.g., basic foodstuffs, exported goods)\n\n"
            "**Registration Threshold:**\n"
            "• Compulsory: R1,000,000 taxable turnover in any 12-month period\n"
            "• Voluntary: R50,000 taxable turnover in the past 12 months\n\n"
            '💡 **Ask me:** "VAT on R10,000" or "Remove VAT from R11,500" for a calculation.'
        ),
        sources=["Value-Added Tax Act"],
    ),
    "cgt_info": ResponseTemplate(
        id="cgt_info",
        template=(
            "📈 **Capital Gains Tax (CGT)**\n\n"
            "**Inclusion Rates:**\n"
            "• Individuals: 40% (effective rate max 18%)\n"
            "• Companies: 80% (effective rate 21.6%)\n"
            "• Trusts: 80% (effective rate 36%)\n\n"
            "**Exclusions:**\n"
            "• Annual exclusion: R40,000\n"
            "• Primary residence: R2,000,000\n"
            "• Small business assets: R1,800,000 (if over 55)\n\n"
            '💡 *Ask me: "CGT on R500,000 gain" for a calculation.*'
        ),
        sources=["Income Tax Act — Eighth Schedule"],
    ),
    "municipal_rates_result": ResponseTemplate(
        id="municipal_rates_result",
        template=(
            "🏘️ **{municipality} Property Rates**\n\n"
            "| Service | Rate/Tariff |\n"
            "|---------|-------------|\n"
            "| Property Rate | {rate} c/R |\n"
            "| Rebate | R{rebate} |\n"
            "| Water (base) | R{water}/kl |\n"
            "| Electricity | R{electricity}/kWh |\n\n"
            "💡 *Rates apply to market value minus rebate. "
            "Check your municipality for specific usage tiers.*"
        ),
        sources=["{municipality} Tariff Guide 2026/27"],
    ),

    # ------------------------------------------------------------------
    # Informational tier
    # ------------------------------------------------------------------
    "need_amount": ResponseTemplate(
        id="need_amount",
        template=(
            "🔢 **I need a monetary amount to calculate.**\n\n"
            "To calculate {type}, please provide an amount. For example:\n"
            '• "Calculate tax on R500,000"\n'
            '• "Tax on 1.5 million income"\n'
            '• "Transfer duty for R2.5m"\n\n'
            "💡 I understand formats like: R1,000,000 | R 1 000 000 | 500k | 1.5 million"
        ),
        sources=[],
    ),
    "need_municipality": ResponseTemplate(
        id="need_municipality",
        template=(
            "📍 **Which municipality?**\n\n"
            "I have rates for major municipalities including:\n"
            "• **Gauteng**: Johannesburg, Tshwane, Ekurhuleni, Mogale City, Midvaal\n"
            "• **Western Cape**: Cape Town, Stellenbosch, George, Knysna, Drakenstein\n"
            "• **KZN**: eThekwini (Durban), uMsunduzi (PMB), Newcastle\n"
            "• **Eastern Cape**: Nelson Mandela Bay, Buffalo City\n"
            "• **Free State**: Mangaung\n"
            "• **Mpumalanga**: Mbombela, Emalahleni\n"
            "• **Limpopo**: Polokwane\n"
            "• **North West**: Rustenburg\n\n"
            "Please specify your municipality."
        ),
        sources=[],
    ),

    # ------------------------------------------------------------------
    # Error / Fallback
    # ------------------------------------------------------------------
    "fallback": ResponseTemplate(
        id="fallback",
        template=(
            "I'd love to help! Here are some things you can ask me:\n\n"
            '• **"Tax on R600,000 income"** — Income tax calculation\n'
            '• **"I earn R800k, age 67, 3 medical members"** — Full PIT with rebates\n'
            '• **"VAT on R10,000"** — VAT calculation\n'
            '• **"Transfer duty on R3 million"** — Transfer duty\n'
            '• **"What is source code 3601?"** — IRP5 code lookup\n'
            '• **"When is the filing deadline?"** — SARS deadlines\n\n'
            "**Or just tell me about your situation and I'll guide you from there.**"
        ),
        sources=[],
    ),
    "error": ResponseTemplate(
        id="error",
        template=(
            "⚠️ **Something went wrong**\n\n"
            "I encountered an error processing your request. Please try again, "
            "or rephrase your question.\n\n"
            "If the problem persists, contact support."
        ),
        sources=[],
    ),
    "error_graceful": ResponseTemplate(
        id="error_graceful",
        template=(
            "⚠️ **I couldn't process that.**\n\n"
            "I encountered an unexpected issue while trying to answer your question.\n\n"
            "**Please try:**\n"
            "• Rephrasing your question clearly\n"
            "• Checking for typos in numbers\n"
            "• Asking about a specific tax topic"
        ),
        sources=[],
    ),
    "system_status": ResponseTemplate(
        id="system_status",
        template=(
            "🟢 **System Status: Operational**\n\n"
            "• **Version**: {version}\n"
            "• **Engine**: SARS Deterministic Tax Engine\n"
            "• **Tax Years Available**: {tax_years}\n"
            "• **Last Update**: {last_update}\n\n"
            "All systems are functioning normally. Tax calculations use deterministic "
            "SARS-compliant formulas."
        ),
        sources=[],
    ),
}


class TemplateRepository(BaseRepository[ResponseTemplate]):
    """Repository for response templates."""

    def get_by_id(self, entity_id: str) -> Optional[ResponseTemplate]:
        return _TEMPLATES.get(entity_id)

    def search(self, query: str) -> list[ResponseTemplate]:
        q = query.lower()
        return [t for t in _TEMPLATES.values() if q in t.id]

    def get_all(self) -> list[ResponseTemplate]:
        return list(_TEMPLATES.values())
