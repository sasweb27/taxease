"""Tests for the SARS Tax Engine — deterministic calculations."""

import pytest
from response_engine.services.tax_engine import SARSTaxEngine


class TestPIT:
    """Personal Income Tax calculation tests."""

    def test_600k_income(self):
        result = SARSTaxEngine.calculate_pit(income=600_000, year="2026")
        assert result.type == "pit"
        assert result.final_amounts["gross_tax"] > 0
        assert result.final_amounts["net_tax"] > 0
        assert result.final_amounts["net_tax"] < 600_000

    def test_zero_income(self):
        result = SARSTaxEngine.calculate_pit(income=0)
        assert "positive" in result.summary.lower() or len(result.warnings) > 0

    def test_age_65_gets_secondary_rebate(self):
        r1 = SARSTaxEngine.calculate_pit(income=600_000, age=30, year="2026")
        r2 = SARSTaxEngine.calculate_pit(income=600_000, age=67, year="2026")
        assert r2.final_amounts["net_tax"] < r1.final_amounts["net_tax"]
        assert r2.final_amounts["secondary_rebate"] > 0

    def test_medical_credits(self):
        r1 = SARSTaxEngine.calculate_pit(income=600_000, year="2026")
        r2 = SARSTaxEngine.calculate_pit(income=600_000, medical_members=3, year="2026")
        assert r2.final_amounts["net_tax"] < r1.final_amounts["net_tax"]

    def test_pension_deduction(self):
        r1 = SARSTaxEngine.calculate_pit(income=600_000, year="2026")
        r2 = SARSTaxEngine.calculate_pit(income=600_000, pension_deduction=50_000, year="2026")
        assert r2.final_amounts["net_tax"] < r1.final_amounts["net_tax"]

    def test_sources(self):
        result = SARSTaxEngine.calculate_pit(income=600_000, year="2026")
        assert any("SARS" in s for s in result.sources)

    def test_below_threshold_no_tax(self):
        result = SARSTaxEngine.calculate_pit(income=80_000, age=30, year="2026")
        assert result.final_amounts["net_tax"] == 0


class TestVAT:
    """VAT calculation tests."""

    def test_exclusive_to_inclusive(self):
        result = SARSTaxEngine.calculate_vat(amount=10_000, direction="exclusive_to_inclusive")
        assert result.final_amounts["inclusive"] == pytest.approx(11_500, abs=1)
        assert result.final_amounts["vat"] == pytest.approx(1_500, abs=1)

    def test_inclusive_to_exclusive(self):
        result = SARSTaxEngine.calculate_vat(amount=11_500, direction="inclusive_to_exclusive")
        assert result.final_amounts["exclusive"] == pytest.approx(10_000, abs=1)

    def test_zero_amount(self):
        result = SARSTaxEngine.calculate_vat(amount=0)
        assert len(result.warnings) > 0 or "positive" in result.summary.lower()


class TestCGT:
    """Capital Gains Tax tests."""

    def test_individual_cgt(self):
        result = SARSTaxEngine.calculate_cgt(gain=500_000, entity_type="individual")
        assert result.final_amounts["cgt"] > 0
        assert result.final_amounts["taxable_gain"] < 500_000  # After exclusion

    def test_primary_residence_reduces_cgt(self):
        r1 = SARSTaxEngine.calculate_cgt(gain=2_500_000, entity_type="individual")
        r2 = SARSTaxEngine.calculate_cgt(gain=2_500_000, entity_type="individual", is_primary_residence=True)
        assert r2.final_amounts["cgt"] < r1.final_amounts["cgt"]

    def test_gain_below_exclusion(self):
        result = SARSTaxEngine.calculate_cgt(gain=30_000, entity_type="individual")
        assert result.final_amounts["cgt"] == 0.0


class TestTransferDuty:
    """Transfer Duty tests."""

    def test_exempt_below_threshold(self):
        result = SARSTaxEngine.calculate_transfer_duty(property_value=1_000_000)
        assert result.final_amounts["transfer_duty"] == 0

    def test_above_threshold(self):
        result = SARSTaxEngine.calculate_transfer_duty(property_value=3_000_000)
        assert result.final_amounts["transfer_duty"] > 0

    def test_sources(self):
        result = SARSTaxEngine.calculate_transfer_duty(property_value=2_000_000)
        assert any("Transfer Duty" in s for s in result.sources)


class TestCorporateTax:
    """Corporate Tax tests."""

    def test_standard_rate(self):
        result = SARSTaxEngine.calculate_corporate_tax(income=1_000_000)
        assert result.final_amounts["tax"] == pytest.approx(270_000, abs=1)

    def test_sbc_lower_tax(self):
        r_std = SARSTaxEngine.calculate_corporate_tax(income=400_000, tax_type="standard")
        r_sbc = SARSTaxEngine.calculate_corporate_tax(income=400_000, tax_type="sbc")
        assert r_sbc.final_amounts["tax"] < r_std.final_amounts["tax"]
