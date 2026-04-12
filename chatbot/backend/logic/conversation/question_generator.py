"""
Intelligent Question Generator — generates contextual follow-up questions.

This module analyzes what information is missing for a given intent
and generates natural, helpful questions to gather that information.
"""

from __future__ import annotations

import random
from typing import Optional

from ..models.intent import Intent
from ..models.entities import ExtractedEntities


class QuestionGenerator:
    """Generates intelligent follow-up questions based on intent and missing data."""

    # ──────────────────────────────────────────────────────────────
    # Question templates by intent
    # ──────────────────────────────────────────────────────────────

    _PIT_QUESTIONS = {
        "income": [
            "What's your annual income (before tax)?",
            "How much do you earn per year?",
            "What is your gross annual salary or income?",
            "Could you tell me your yearly income?",
        ],
        "age": [
            "How old are you? (This affects your tax rebates)",
            "What's your age? I need this to calculate the correct rebates.",
            "May I know your age? It determines which tax rebates apply to you.",
            "How old are you? Different rebates apply at 65 and 75.",
        ],
        "medical_members": [
            "How many people are on your medical aid (including yourself)?",
            "Do you have medical aid? If so, how many members?",
            "How many medical aid members do you have? (This affects your tax credits)",
        ],
        "pension_deduction": [
            "Do you contribute to a retirement annuity or pension fund? If so, how much annually?",
            "Any retirement fund contributions I should know about?",
            "Do you make pension contributions? This could reduce your tax.",
        ],
    }

    _VAT_QUESTIONS = {
        "amount": [
            "What amount would you like to calculate VAT on?",
            "What's the amount you need VAT calculated for?",
            "Please provide the amount for the VAT calculation.",
        ],
        "direction": [
            "Would you like to add VAT to this amount, or remove VAT from it?",
            "Should I add VAT (excl → incl) or remove VAT (incl → excl)?",
            "Are we adding or removing VAT?",
        ],
    }

    _CGT_QUESTIONS = {
        "gain": [
            "What was your capital gain amount?",
            "How much profit did you make from the sale?",
            "What's the gain amount you'd like to calculate CGT on?",
        ],
        "entity_type": [
            "Is this for an individual, company, or trust?",
            "Who will be paying this CGT - an individual or a company?",
        ],
        "is_primary_residence": [
            "Was this your primary residence (main home)?",
            "Did you live in this property as your main home?",
        ],
    }

    _TRANSFER_DUTY_QUESTIONS = {
        "property_value": [
            "What's the purchase price or value of the property?",
            "How much is the property worth?",
            "What's the property value?",
        ],
    }

    _CORPORATE_TAX_QUESTIONS = {
        "income": [
            "What's the company's taxable income for the year?",
            "What is your company's annual taxable income?",
        ],
        "is_small_business": [
            "Is this for a Small Business Corporation (SBC)?",
            "Does your company qualify as an SBC?",
        ],
    }

    _MUNICIPAL_RATES_QUESTIONS = {
        "municipality": [
            "Which municipality or city are you in?",
            "What's your municipality? (e.g., Cape Town, Johannesburg, eThekwini)",
        ],
        "property_value": [
            "What's your property's municipal valuation?",
            "What is your property valued at?",
        ],
    }

    # ──────────────────────────────────────────────────────────────
    # Public API
    # ──────────────────────────────────────────────────────────────

    @staticmethod
    def generate_question(
        intent: Intent,
        entities: ExtractedEntities,
    ) -> tuple[Optional[str], Optional[str]]:
        """
        Generate the next question to ask based on intent and available entities.

        Returns:
            (field_name, question_text) or (None, None) if no question needed
        """
        if intent == Intent.CALCULATE_PIT:
            return QuestionGenerator._generate_pit_question(entities)
        elif intent == Intent.CALCULATE_VAT:
            return QuestionGenerator._generate_vat_question(entities)
        elif intent == Intent.CALCULATE_CGT:
            return QuestionGenerator._generate_cgt_question(entities)
        elif intent == Intent.CALCULATE_TRANSFER_DUTY:
            return QuestionGenerator._generate_transfer_duty_question(entities)
        elif intent == Intent.CALCULATE_CORPORATE_TAX:
            return QuestionGenerator._generate_corporate_question(entities)
        elif intent == Intent.CALCULATE_MUNICIPAL_RATES:
            return QuestionGenerator._generate_municipal_question(entities)

        return None, None

    @staticmethod
    def generate_clarification(
        intent: Intent,
        entities: ExtractedEntities,
        original_query: str,
    ) -> Optional[str]:
        """Generate a clarification question when the intent is unclear."""
        questions = [
            f"I want to help with your tax query, but I need a bit more detail. "
            f"Could you clarify what you'd like to know?",
            f"I'm here to help! Could you provide more details about what you need?",
            f"Let me assist you better - what specific tax information are you looking for?",
        ]

        # Add intent-specific suggestions
        if intent == Intent.GENERAL:
            questions.append(
                "I can help with:\n"
                "• Income tax calculations\n"
                "• VAT calculations\n"
                "• Capital gains tax\n"
                "• Transfer duty\n"
                "• Corporate tax\n"
                "• SARS procedures and deadlines\n\n"
                "What would you like help with?"
            )

        return random.choice(questions)

    # ──────────────────────────────────────────────────────────────
    # Intent-specific question generators
    # ──────────────────────────────────────────────────────────────

    @staticmethod
    def _generate_pit_question(entities: ExtractedEntities) -> tuple[Optional[str], Optional[str]]:
        """Generate questions for Personal Income Tax calculation."""
        # Priority order: income > age > medical > pension

        if entities.best_amount <= 0:
            return "income", random.choice(QuestionGenerator._PIT_QUESTIONS["income"])

        # Income is provided, check optionals in priority order
        if entities.age is None:
            # Age is important for rebates
            return "age", random.choice(QuestionGenerator._PIT_QUESTIONS["age"])

        # If we have income and age, we can calculate
        # Medical and pension are optional enhancements
        return None, None

    @staticmethod
    def _generate_vat_question(entities: ExtractedEntities) -> tuple[Optional[str], Optional[str]]:
        """Generate questions for VAT calculation."""
        if entities.best_amount <= 0:
            return "amount", random.choice(QuestionGenerator._VAT_QUESTIONS["amount"])

        # VAT direction is usually clear from context, but we have a default
        return None, None

    @staticmethod
    def _generate_cgt_question(entities: ExtractedEntities) -> tuple[Optional[str], Optional[str]]:
        """Generate questions for Capital Gains Tax calculation."""
        if entities.best_amount <= 0:
            return "gain", random.choice(QuestionGenerator._CGT_QUESTIONS["gain"])

        # Entity type has a default (individual)
        # Primary residence and small business flags are optional
        return None, None

    @staticmethod
    def _generate_transfer_duty_question(
        entities: ExtractedEntities,
    ) -> tuple[Optional[str], Optional[str]]:
        """Generate questions for Transfer Duty calculation."""
        if entities.best_amount <= 0:
            return "property_value", random.choice(
                QuestionGenerator._TRANSFER_DUTY_QUESTIONS["property_value"]
            )

        return None, None

    @staticmethod
    def _generate_corporate_question(
        entities: ExtractedEntities,
    ) -> tuple[Optional[str], Optional[str]]:
        """Generate questions for Corporate Tax calculation."""
        if entities.best_amount <= 0:
            return "income", random.choice(
                QuestionGenerator._CORPORATE_TAX_QUESTIONS["income"]
            )

        return None, None

    @staticmethod
    def _generate_municipal_question(
        entities: ExtractedEntities,
    ) -> tuple[Optional[str], Optional[str]]:
        """Generate questions for Municipal Rates calculation."""
        if not entities.municipality:
            return "municipality", random.choice(
                QuestionGenerator._MUNICIPAL_RATES_QUESTIONS["municipality"]
            )

        if entities.best_amount <= 0:
            return "property_value", random.choice(
                QuestionGenerator._MUNICIPAL_RATES_QUESTIONS["property_value"]
            )

        return None, None

    # ──────────────────────────────────────────────────────────────
    # Helpful suggestions
    # ──────────────────────────────────────────────────────────────

    @staticmethod
    def get_suggestions_for_intent(intent: Intent) -> list[str]:
        """Get example queries for a given intent."""
        suggestions = {
            Intent.CALCULATE_PIT: [
                '"Tax on R600,000 income"',
                '"I earn R50,000 per month, I\'m 45 years old"',
                '"Calculate tax for R800,000 with 3 medical members"',
            ],
            Intent.CALCULATE_VAT: [
                '"Add VAT to R10,000"',
                '"Remove VAT from R11,500"',
                '"VAT on R5,000"',
            ],
            Intent.CALCULATE_CGT: [
                '"CGT on R500,000 gain"',
                '"Capital gains tax for company"',
                '"I sold my property for a R1M gain"',
            ],
            Intent.CALCULATE_TRANSFER_DUTY: [
                '"Transfer duty on R2.5M property"',
                '"Buying a house worth R1.8M"',
            ],
            Intent.CALCULATE_CORPORATE_TAX: [
                '"Corporate tax on R5M income"',
                '"SBC tax for R300,000"',
            ],
            Intent.FAQ: [
                '"When is the tax filing deadline?"',
                '"What are tax rebates?"',
                '"Tell me about provisional tax"',
            ],
        }

        return suggestions.get(intent, [
            '"Tax on R500,000"',
            '"VAT on R10,000"',
            '"Filing deadline"',
        ])
