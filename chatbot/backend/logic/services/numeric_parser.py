"""
South African Numeric Format Parser.

Handles:
  R1,000,000 | R 1 000 000 | 1000000.00 | 1.5 million | 500k | R2.5m
  15% | source codes (3xxx/4xxx) | tax reference numbers (10-digit)
"""

from __future__ import annotations

import re
from typing import List

from ..models.entities import NumberType, ParsedNumber

# ---------------------------------------------------------------------------
# Multiplier map
# ---------------------------------------------------------------------------
_MULTIPLIERS: dict[str, int] = {
    "k": 1_000, "thousand": 1_000, "thou": 1_000,
    "m": 1_000_000, "mil": 1_000_000, "million": 1_000_000,
    "b": 1_000_000_000, "billion": 1_000_000_000,
}

_MULT_SUFFIX = "|".join(_MULTIPLIERS.keys())


class NumericParser:
    """Stateless utility for extracting numeric entities from South African text."""

    # ------------------------------------------------------------------
    # Public API
    # ------------------------------------------------------------------
    @staticmethod
    def parse_zar(raw: str) -> float:
        """Parse a single ZAR-formatted string into a float.

        Handles: R1,000,000 | R 1 000 000 | 500k | 1.5m | 2.5 million
        """
        if not raw or not isinstance(raw, str):
            return 0.0

        cleaned = raw.strip()

        # Strip currency prefix
        cleaned = re.sub(r"^r\s*", "", cleaned, flags=re.IGNORECASE)
        cleaned = re.sub(r"\s*rand\s*$", "", cleaned, flags=re.IGNORECASE)

        # Multiplier suffix (e.g. "1.5m", "500k", "2 million")
        mult_match = re.match(
            rf"^([\d\s,.]+)\s*({_MULT_SUFFIX})\b",
            cleaned,
            re.IGNORECASE,
        )
        if mult_match:
            num_part = mult_match.group(1).replace(" ", "").replace(",", "")
            mult = _MULTIPLIERS.get(mult_match.group(2).lower(), 1)
            try:
                return float(num_part) * mult
            except ValueError:
                return 0.0

        # SA-style thousands separator: spaces between groups of 3 digits
        for _ in range(3):
            cleaned = re.sub(r"(\d)\s+(\d{3})\b", r"\1\2", cleaned)

        # Comma as thousands separator
        cleaned = cleaned.replace(",", "")

        try:
            return float(cleaned)
        except ValueError:
            return 0.0

    @staticmethod
    def extract_numbers(text: str) -> List[ParsedNumber]:
        """Extract all numeric entities from free-form text."""
        if not text or not isinstance(text, str):
            return []

        results: list[ParsedNumber] = []
        seen: set[str] = set()

        def _add(kind: NumberType, value: float, raw: str, formatted: str) -> None:
            if raw in seen:
                return
            seen.add(raw)
            results.append(ParsedNumber(type=kind, value=value, raw=raw, formatted=formatted))

        # 1. Currency amounts with R prefix or multiplier suffix
        currency_patterns = [
            re.compile(rf"r\s*[\d][\d\s,.]*\s*(?:{_MULT_SUFFIX})\b", re.I),
            re.compile(r"r\s*[\d][\d\s,.]*(?:\.\d{1,2})?", re.I),
            re.compile(r"[\d][\d\s,.]*(?:\.\d{1,2})?\s*rand\b", re.I),
        ]
        for pattern in currency_patterns:
            for m in pattern.finditer(text):
                raw = m.group(0).strip()
                value = NumericParser.parse_zar(raw)
                if value > 0:
                    _add(NumberType.CURRENCY, value, raw, f"R{value:,.2f}")

        # 2. Percentages: 15%, 27.5%
        for m in re.finditer(r"(\d+(?:\.\d+)?)\s*%", text):
            raw = m.group(0).strip()
            value = float(m.group(1))
            _add(NumberType.PERCENTAGE, value / 100, raw, f"{value}%")

        # 3. Tax reference numbers: exactly 10 digits
        for m in re.finditer(r"\b(\d{10})\b", text):
            raw = m.group(1)
            _add(NumberType.TAX_REF, int(raw), raw, raw)

        # 4. SARS source codes: 4-digit starting with 3 or 4
        for m in re.finditer(r"\b([34]\d{3})\b", text):
            raw = m.group(1)
            _add(NumberType.SOURCE_CODE, int(raw), raw, f"Code {raw}")

        # 5. Raw numbers with multipliers (no R prefix)
        for m in re.finditer(rf"([\d,.]+)\s*({_MULT_SUFFIX})\b", text, re.I):
            raw = m.group(0).strip()
            num_part = m.group(1).replace(",", "")
            mult = _MULTIPLIERS.get(m.group(2).lower(), 1)
            try:
                value = float(num_part) * mult
                if value > 0:
                    _add(NumberType.CURRENCY, value, raw, f"R{value:,.2f}")
            except ValueError:
                pass

        # 6. Standalone large numbers (≥ 5 digits) — likely income amounts
        for m in re.finditer(r"\b(\d[\d\s,]*\d)(?:\.\d{1,2})?\b", text):
            raw = m.group(0).strip()
            cleaned = raw.replace(" ", "").replace(",", "")
            if len(cleaned) >= 5:
                try:
                    value = float(cleaned)
                    if value > 0:
                        _add(NumberType.RAW_NUMBER, value, raw, f"{value:,.0f}")
                except ValueError:
                    pass

        return results

    @staticmethod
    def extract_best_amount(text: str) -> float:
        """Return the single best currency amount from text.

        Prefers explicitly-prefixed ZAR values over raw numbers.
        """
        numbers = NumericParser.extract_numbers(text)
        currencies = [n for n in numbers if n.type == NumberType.CURRENCY]
        if currencies:
            return max(n.value for n in currencies)
        raw_nums = [n for n in numbers if n.type == NumberType.RAW_NUMBER]
        if raw_nums:
            return max(n.value for n in raw_nums)
        return 0.0
