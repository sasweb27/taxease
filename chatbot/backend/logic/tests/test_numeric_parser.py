"""Tests for NumericParser — SA numeric format handling."""

import pytest
from response_engine.services.numeric_parser import NumericParser
from response_engine.models.entities import NumberType


class TestParseZAR:
    """Test the parse_zar static method."""

    def test_simple_rand(self):
        assert NumericParser.parse_zar("R600000") == 600_000

    def test_comma_separated(self):
        assert NumericParser.parse_zar("R1,000,000") == 1_000_000

    def test_space_separated(self):
        assert NumericParser.parse_zar("R 1 000 000") == 1_000_000

    def test_multiplier_k(self):
        assert NumericParser.parse_zar("R500k") == 500_000

    def test_multiplier_m(self):
        assert NumericParser.parse_zar("R2.5m") == 2_500_000

    def test_multiplier_million(self):
        assert NumericParser.parse_zar("1.5 million") == 1_500_000

    def test_with_rand_suffix(self):
        assert NumericParser.parse_zar("500000 rand") == 500_000

    def test_empty_string(self):
        assert NumericParser.parse_zar("") == 0.0

    def test_none_returns_zero(self):
        assert NumericParser.parse_zar(None) == 0.0  # type: ignore

    def test_decimal(self):
        assert NumericParser.parse_zar("R10000.50") == 10_000.50


class TestExtractNumbers:
    """Test numeric entity extraction."""

    def test_currency_prefixed(self):
        results = NumericParser.extract_numbers("I earn R600,000 per year")
        currencies = [n for n in results if n.type == NumberType.CURRENCY]
        assert len(currencies) >= 1
        assert currencies[0].value == 600_000

    def test_percentage(self):
        results = NumericParser.extract_numbers("The rate is 15%")
        pcts = [n for n in results if n.type == NumberType.PERCENTAGE]
        assert len(pcts) == 1
        assert pcts[0].value == 0.15

    def test_source_code(self):
        results = NumericParser.extract_numbers("What is code 3601?")
        codes = [n for n in results if n.type == NumberType.SOURCE_CODE]
        assert len(codes) == 1
        assert codes[0].value == 3601

    def test_mixed_extraction(self):
        text = "I earn R800k, I'm 35, and I pay 27.5% pension contribution on code 4003"
        results = NumericParser.extract_numbers(text)
        types = {n.type for n in results}
        assert NumberType.CURRENCY in types
        assert NumberType.PERCENTAGE in types
        assert NumberType.SOURCE_CODE in types


class TestExtractBestAmount:
    """Test best-amount extraction."""

    def test_prefers_currency(self):
        amt = NumericParser.extract_best_amount("R500k is my income and I have 12345 apples")
        assert amt == 500_000

    def test_no_amounts(self):
        assert NumericParser.extract_best_amount("hello there") == 0.0
