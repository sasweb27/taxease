"""Tests for IntentClassifier — intent detection and entity extraction."""

import pytest
from response_engine.pipeline.intent_classifier import IntentClassifier
from response_engine.models.intent import Intent, RoutingTier


@pytest.fixture
def classifier():
    return IntentClassifier()


class TestClassify:
    """Intent classification tests."""

    def test_greeting_hi(self, classifier):
        result = classifier.classify("Hi")
        assert result.intent == Intent.GREETING
        assert result.tier == RoutingTier.SOCIAL

    def test_greeting_hello(self, classifier):
        result = classifier.classify("Hello, I need help with tax")
        assert result.intent == Intent.GREETING

    def test_pit_income(self, classifier):
        result = classifier.classify("Tax on R600,000")
        assert result.intent == Intent.CALCULATE_PIT
        assert result.tier == RoutingTier.COMPUTATIONAL

    def test_pit_salary(self, classifier):
        result = classifier.classify("I earn R800k per year")
        assert result.intent == Intent.CALCULATE_PIT

    def test_vat(self, classifier):
        result = classifier.classify("VAT on R10,000")
        assert result.intent == Intent.CALCULATE_VAT

    def test_cgt(self, classifier):
        result = classifier.classify("Capital gains tax on R500,000")
        assert result.intent == Intent.CALCULATE_CGT

    def test_transfer_duty(self, classifier):
        result = classifier.classify("Transfer duty on R3 million")
        assert result.intent == Intent.CALCULATE_TRANSFER_DUTY

    def test_source_code(self, classifier):
        result = classifier.classify("What is source code 3601?")
        assert result.intent == Intent.SOURCE_CODE_LOOKUP
        assert result.tier == RoutingTier.INFORMATIONAL

    def test_faq_deadline(self, classifier):
        result = classifier.classify("When is the filing deadline?")
        assert result.intent == Intent.FAQ

    def test_two_pot(self, classifier):
        result = classifier.classify("Tell me about the two-pot system")
        assert result.intent == Intent.TWO_POT

    def test_general_fallback(self, classifier):
        result = classifier.classify("xyz abc 123")
        assert result.intent == Intent.GENERAL
        assert result.confidence <= 0.5


class TestEntityExtraction:
    """Entity extraction tests."""

    def test_age_extraction(self, classifier):
        entities = classifier.extract_entities("I'm 67 years old and earn R500k")
        assert entities.age == 67
        assert entities.best_amount == 500_000

    def test_medical_members(self, classifier):
        entities = classifier.extract_entities("3 medical aid members")
        assert entities.medical_members == 3

    def test_province(self, classifier):
        entities = classifier.extract_entities("I live in KZN")
        assert entities.province == "KwaZulu-Natal"

    def test_vat_direction_remove(self, classifier):
        entities = classifier.extract_entities("Remove VAT from R11,500")
        assert entities.vat_direction is not None
        assert entities.vat_direction.value == "inclusive_to_exclusive"

    def test_entity_type_company(self, classifier):
        entities = classifier.extract_entities("My company made R2m profit")
        assert entities.entity_type is not None
        assert entities.entity_type.value == "company"

    def test_source_codes(self, classifier):
        entities = classifier.extract_entities("Explain code 3601 and code 4003")
        assert 3601 in entities.source_codes
        assert 4003 in entities.source_codes
