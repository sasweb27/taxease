"""
Stage 1 — Intent Classification.

Weighted regex pattern matching with three-tier semantic routing.
Extracts SA-specific entities (ZAR amounts, provinces, ages, SARS source codes).
"""

from __future__ import annotations

import re
from typing import Optional

from ..models.intent import ClassificationResult, Intent
from ..models.entities import EntityType, ExtractedEntities, VATDirection
from ..services.numeric_parser import NumericParser


# ============================================================
# Province aliases → canonical name
# ============================================================
_PROVINCE_ALIASES: dict[str, str] = {
    "kzn": "KwaZulu-Natal", "kwazulu": "KwaZulu-Natal", "natal": "KwaZulu-Natal",
    "kwazulu-natal": "KwaZulu-Natal",
    "gauteng": "Gauteng", "gp": "Gauteng", "jhb": "Gauteng", "joburg": "Gauteng",
    "pretoria": "Gauteng", "tshwane": "Gauteng",
    "western cape": "Western Cape", "wc": "Western Cape", "cape town": "Western Cape",
    "cape": "Western Cape",
    "eastern cape": "Eastern Cape", "ec": "Eastern Cape",
    "free state": "Free State", "fs": "Free State",
    "mpumalanga": "Mpumalanga", "mp": "Mpumalanga",
    "limpopo": "Limpopo", "lp": "Limpopo",
    "north west": "North West", "nw": "North West",
    "northern cape": "Northern Cape", "nc": "Northern Cape",
}

# ============================================================
# Intent patterns (weighted)
# ============================================================
_INTENT_PATTERNS: dict[Intent, dict] = {
    Intent.GREETING: {
        "patterns": [
            re.compile(r"^(hi|hello|hey|good\s*(morning|afternoon|evening)|howdy|greetings)\b", re.I),
            re.compile(r"^(help|assist|can\s*you\s*help)\b", re.I),
            re.compile(r"^who\s*are\s*you", re.I),
            re.compile(r"^(thanks?|thank\s*you|cheers)\b", re.I),
        ],
        "weight": 1,
    },
    Intent.GENERAL: {
        "patterns": [
            re.compile(r"i\s*want\s*to\s*(know|understand|learn)", re.I),
            re.compile(r"please\s*(help|advise|explain)", re.I),
            re.compile(r"i\s*own\s*(a|my)", re.I),
            re.compile(r"i\s*run\s*(a|my)", re.I),
            re.compile(r"i\s*(work|live)\s*(in|at|for)", re.I),
        ],
        "weight": 1,
    },
    Intent.CALCULATE_PIT: {
        "patterns": [
            re.compile(r"(?<!gain )(?<!gains )tax\s*(on|for)?\s*(r?\d)", re.I),
            re.compile(r"income\s*tax", re.I),
            re.compile(r"salary\s*(of|is)?\s*(r?\d)", re.I),
            re.compile(r"paye|pit|personal\s*income", re.I),
            re.compile(r"how\s*much\s*tax", re.I),
            re.compile(r"(i|my)\s*(earn|make|get|receive)\w*\s*(r?\d)", re.I),
            re.compile(r"annual\s*(income|salary)\s*(of|is|=)?\s*(r?\d)", re.I),
            re.compile(r"taxable\s*income", re.I),
        ],
        "weight": 3,
    },
    Intent.CALCULATE_VAT: {
        "patterns": [
            re.compile(r"\bvat\b", re.I),
            re.compile(r"value\s*added\s*tax", re.I),
            re.compile(r"(add|remove|exclude|include)\s*vat", re.I),
            re.compile(r"vat\s*(on|for|from)\s*r?\d", re.I),
        ],
        "weight": 3,
    },
    Intent.CALCULATE_CGT: {
        "patterns": [
            re.compile(r"capital\s*gains?\s*tax", re.I),
            re.compile(r"\bcgt\b", re.I),
            re.compile(r"sold\s*(my|a|the)\s*(property|house|shares?|asset)", re.I),
            re.compile(r"disposal\s*of\s*asset", re.I),
            re.compile(r"capital\s*gains?", re.I),
        ],
        "weight": 5,
    },
    Intent.CALCULATE_TRANSFER_DUTY: {
        "patterns": [
            re.compile(r"transfer\s*duty", re.I),
            re.compile(r"property\s*(worth|valued?|costing?|of)?\s*(r?\d)", re.I),
            re.compile(r"house\s*(worth|valued?|costing?|of)?\s*(r?\d)", re.I),
            re.compile(r"(buy|buying|bought|purchase)\s*(a|my)?\s*(house|property|home|flat|apartment)", re.I),
        ],
        "weight": 3,
    },
    Intent.CALCULATE_CORPORATE_TAX: {
        "patterns": [
            re.compile(r"corporate\s*(income\s*)?tax", re.I),
            re.compile(r"company\s*tax", re.I),
            re.compile(r"\bsbc\b", re.I),
            re.compile(r"small\s*business\s*(corporation|tax)", re.I),
        ],
        "weight": 3,
    },
    Intent.CALCULATE_MUNICIPAL_RATES: {
        "patterns": [
            re.compile(r"municipal\s*rates?", re.I),
            re.compile(r"property\s*rates?\s*(in|for)", re.I),
            re.compile(r"rates?\s*(and|&)\s*taxes", re.I),
        ],
        "weight": 3,
    },
    Intent.SOURCE_CODE_LOOKUP: {
        "patterns": [
            re.compile(r"source\s*code\s*\d{4}", re.I),
            re.compile(r"code\s*[34]\d{3}", re.I),
            re.compile(r"irp5\s*code", re.I),
            re.compile(r"what\s*is\s*(code|source)\s*\d{4}", re.I),
        ],
        "weight": 4,
    },
    Intent.FAQ: {
        "patterns": [
            re.compile(r"deadline|due\s*date|when.*submit|filing\s*season", re.I),
            re.compile(r"payment\s*plan|install?ment", re.I),
            re.compile(r"provisional\s*tax|irp6", re.I),
            re.compile(r"tax\s*rebate|primary\s*rebate|age\s*rebate|tax\s*threshold", re.I),
            re.compile(r"medical\s*(tax\s*)?credit", re.I),
            re.compile(r"tax\s*compliance|tcs|tax\s*clearance|good\s*standing", re.I),
            re.compile(r"donation", re.I),
        ],
        "weight": 4,
    },
    Intent.TWO_POT: {
        "patterns": [
            re.compile(r"two[\s-]*pot", re.I),
            re.compile(r"savings\s*(component|pot|withdrawal)", re.I),
            re.compile(r"withdraw\s*(from|my)\s*pension", re.I),
            re.compile(r"vested\s*component", re.I),
            re.compile(r"retirement\s*component", re.I),
        ],
        "weight": 4,
    },
    Intent.BALANCE_CHECK: {
        "patterns": [
            re.compile(r"balance", re.I),
            re.compile(r"owe|owed", re.I),
            re.compile(r"outstanding", re.I),
            re.compile(r"amount\s*due", re.I),
        ],
        "weight": 2,
    },
    Intent.STATUS_CHECK: {
        "patterns": [
            re.compile(r"status", re.I),
            re.compile(r"where\s*is\s*my\s*return", re.I),
            re.compile(r"filing\s*progress", re.I),
            re.compile(r"assessment\s*status", re.I),
        ],
        "weight": 3,
    },
    Intent.SYSTEM_STATUS: {
        "patterns": [
            re.compile(r"system\s*status", re.I),
            re.compile(r"health\s*check", re.I),
            re.compile(r"\bversion\b", re.I),
            re.compile(r"\buptime\b", re.I),
        ],
        "weight": 2,
    },
}


class IntentClassifier:
    """Stage 1: Classify the user's intent and extract entities."""

    def classify(self, text: str) -> ClassificationResult:
        """Run weighted regex matching against all intent patterns."""
        scores: dict[Intent, float] = {}
        matched: dict[Intent, list[str]] = {}

        for intent, config in _INTENT_PATTERNS.items():
            for pattern in config["patterns"]:
                if pattern.search(text):
                    weight = config["weight"]
                    scores[intent] = scores.get(intent, 0) + weight
                    matched.setdefault(intent, []).append(pattern.pattern)

        if not scores:
            return ClassificationResult(
                intent=Intent.GENERAL,
                confidence=0.5,
                matched_patterns=[],
            )

        # Pick the highest-scoring intent
        best_intent = max(scores, key=lambda k: scores[k])
        max_score = scores[best_intent]
        total_possible = sum(
            len(c["patterns"]) * c["weight"]
            for c in _INTENT_PATTERNS.values()
        )
        confidence = min(1.0, max_score / max(total_possible * 0.1, 1))

        return ClassificationResult(
            intent=best_intent,
            confidence=round(confidence, 3),
            matched_patterns=matched.get(best_intent, []),
        )

    def extract_entities(self, text: str) -> ExtractedEntities:
        """Extract all SA-specific entities from the input text."""
        entities = ExtractedEntities()

        # Numeric parsing
        numbers = NumericParser.extract_numbers(text)
        entities.amounts = [n for n in numbers if n.type.value == "currency"]
        entities.percentages = [n for n in numbers if n.type.value == "percentage"]
        entities.source_codes = [int(n.value) for n in numbers if n.type.value == "source_code"]
        entities.tax_ref_numbers = [n.raw for n in numbers if n.type.value == "tax_ref"]
        entities.best_amount = NumericParser.extract_best_amount(text)

        # Age extraction
        age_match = re.search(
            r"(?:i(?:'?m|\s*am)\s*|age\s*(?:is\s*)?|aged\s*)(\d{1,3})\b",
            text,
            re.I,
        )
        if age_match:
            age = int(age_match.group(1))
            if 1 <= age <= 120:
                entities.age = age

        # Medical members
        med_match = re.search(
            r"(\d+)\s*(?:medical|med)\s*(?:aid\s*)?(?:member|dependent|dep)",
            text,
            re.I,
        )
        if med_match:
            entities.medical_members = int(med_match.group(1))

        # Tax year
        year_match = re.search(r"\b(202[3-9]|203[0-5])\b", text)
        if year_match:
            entities.year = year_match.group(1)

        # Province
        lower = text.lower()
        for alias, province in _PROVINCE_ALIASES.items():
            if alias in lower:
                entities.province = province
                break

        # Entity type
        if re.search(r"\b(company|cc|close\s*corporation|pty|corporate)\b", text, re.I):
            entities.entity_type = EntityType.COMPANY
        elif re.search(r"\btrust\b", text, re.I):
            entities.entity_type = EntityType.TRUST
        else:
            entities.entity_type = EntityType.INDIVIDUAL

        # VAT direction
        if re.search(r"(remove|exclude|strip|excl)\s*vat", text, re.I):
            entities.vat_direction = VATDirection.INCLUSIVE_TO_EXCLUSIVE
        elif re.search(r"(add|include|incl)\s*vat", text, re.I):
            entities.vat_direction = VATDirection.EXCLUSIVE_TO_INCLUSIVE
        elif re.search(r"\bvat\b", text, re.I):
            entities.vat_direction = VATDirection.EXCLUSIVE_TO_INCLUSIVE

        # Primary residence / small business flags
        if re.search(r"primary\s*residence|main\s*home", text, re.I):
            entities.is_primary_residence = True
        if re.search(r"small\s*business|sbc", text, re.I):
            entities.is_small_business = True

        # Name extraction (simple: "I'm John", "my name is Jane")
        name_match = re.search(
            r"(?:i(?:'?m|\s*am)|my\s*name\s*is|call\s*me)\s+([A-Z][a-z]+)",
            text,
        )
        if name_match:
            entities.user_name = name_match.group(1)

        # Pension deduction
        pension_match = re.search(
            r"pension\s*(?:deduction|contribution)?\s*(?:of\s*)?r?\s*([\d,.\s]+(?:k|m|million|thousand)?)",
            text,
            re.I,
        )
        if pension_match:
            entities.pension_deduction = NumericParser.parse_zar(pension_match.group(1))

        return entities
