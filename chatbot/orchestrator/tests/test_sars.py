import pytest
from parsers.sars_parser import SarsParser

def test_sars_parser_vat_success():
    parser = SarsParser()
    payload = {"input_tax": 1000, "output_tax": 2500, "is_export": False, "rate_applied": 0.15}
    res = parser.parse("VAT", payload)
    assert res["status"] == "success"
    assert res["data"]["calculated_liability"] == 1500

def test_sars_parser_vat_export_failure():
    parser = SarsParser()
    payload = {"input_tax": 1000, "output_tax": 2500, "is_export": True, "rate_applied": 0.15} # invalid: exports must be 0%
    res = parser.parse("VAT", payload)
    assert res["status"] == "failed"
    assert "Exports must be zero-rated." in res["errors"]

def test_sars_parser_cit():
    parser = SarsParser()
    payload = {"gross_revenue": 5000000, "total_deductions": 1000000}
    res = parser.parse("CIT", payload)
    assert res["status"] == "success"
    assert res["data"]["taxable_income"] == 4000000
    assert res["data"]["assessed_tax"] == 1080000.0 # 27%

def test_better_tender_rejection():
    parser = SarsParser()
    payload = {"category": "tender_bribe", "amount": 50000}
    res = parser.parse("TENDER", payload)
    assert res["status"] == "failed"
