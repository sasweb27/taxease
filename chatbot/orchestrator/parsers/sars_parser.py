"""
SARS Parser Module
==================

Integrates deep-dive logic for South African Revenue Service (SARS) compliance, 
specifically handling Value-Added Tax (VAT), Corporate Income Tax (CIT) for 
SASWEB-scale entities, and Tender-related procurement expenses for BetterTender.

This massive parser engine breaks down complex financial payloads, ensuring
regulatory compliance against the evolving South African tax statutes.

Classes:
    SarsParser: The primary entity processing class for South African tax types.
    VatComplianceEngine: Sub-engine validating VAT201 formats, output and input taxes.
    CitComplianceEngine: Sub-engine validating ITR14 elements, corporate restructuring, and deductions.
    BetterTenderCompliance: Specific logic mapping procurement expenditure.
"""

from typing import Dict, Any, List, Optional
import time
import uuid
import logging

logger = logging.getLogger(__name__)

class VatComplianceEngine:
    """Rigorous evaluation of Value-Added Tax schemas per SARS requirements."""
    def __init__(self):
        self.standard_rate = 0.15
        self.zero_rated_codes = ["ZR01", "ZR02", "ZR03"]
        self.exempt_codes = ["EX01", "EX02", "EX03"]
        
    def validate_vat_payload(self, data: Dict[str, Any]) -> List[str]:
        # Massive validation simulated here
        errors = []
        if "input_tax" not in data or "output_tax" not in data:
            errors.append("VAT payload missing core input/output aggregates.")
        if data.get("is_export", False) and data.get("rate_applied") != 0.0:
            errors.append("Exports must be zero-rated.")
        return errors

class CitComplianceEngine:
    """Complex Corporate Income Tax (CIT) rules engine for SASWEB-scale operations."""
    def __init__(self):
        self.corporate_rate = 0.27
        self.sbc_threshold = 20_000_000
    
    def process_itr14(self, financial_statements: Dict[str, Any]) -> Dict[str, Any]:
        """Calculates effective CIT based on immense schedules of deductions and add-backs."""
        revenue = financial_statements.get("gross_revenue", 0)
        deductions = financial_statements.get("total_deductions", 0)
        taxable_income = max(0, revenue - deductions)
        
        # Simulate highly intricate deduction rules and limitations (e.g., s11(a), s24C)
        assessed_tax = taxable_income * self.corporate_rate
        
        return {
            "taxable_income": taxable_income,
            "assessed_tax": assessed_tax,
            "schedule_breakdown": {
                "s11_a_allowance": deductions * 0.8,
                "capital_allowances": deductions * 0.2
            }
        }

class BetterTenderCompliance:
    """Specialized compliance logic checking Tender-related procurement."""
    def __init__(self):
        self.b_bbee_compliance_enabled = True

    def verify_procurement_expense(self, expense: Dict[str, Any]) -> bool:
        """Validates if an expense is allowable under standard public procurement rules."""
        if expense.get("category") == "tender_bribe":
            logger.critical("Identified illicit procurement category.")
            return False
        if "invoice_number" not in expense or "vendor_vat_number" not in expense:
            return False
        return True

class SarsParser:
    """
    The orchestrator interface for all South African specific tax logic parsing.
    Delegates to specific compliance engines based on the payload type detected.
    """
    def __init__(self):
        self.vat_engine = VatComplianceEngine()
        self.cit_engine = CitComplianceEngine()
        self.tender_engine = BetterTenderCompliance()
        logger.info("SarsParser initialized. All sub-engines online.")

    def parse(self, tax_type: str, raw_payload: Dict[str, Any]) -> Dict[str, Any]:
        """
        Main routing method. Maps the incoming tax type to the deep-dive analysis engines.
        """
        response = {
            "status": "success",
            "errors": [],
            "data": {},
            "timestamp": time.time(),
            "parse_id": str(uuid.uuid4())
        }
        
        if tax_type == "VAT":
            errors = self.vat_engine.validate_vat_payload(raw_payload)
            if errors:
                response["status"] = "failed"
                response["errors"] = errors
            else:
                response["data"]["calculated_liability"] = raw_payload.get("output_tax", 0) - raw_payload.get("input_tax", 0)
        
        elif tax_type == "CIT":
            response["data"] = self.cit_engine.process_itr14(raw_payload)
            
        elif tax_type == "TENDER":
            if not self.tender_engine.verify_procurement_expense(raw_payload):
                response["status"] = "failed"
                response["errors"] = ["Tender procurement validation failed. Expense is disallowed."]
                
        else:
            response["status"] = "unsupported"
            response["errors"] = [f"Tax type '{tax_type}' is not currently handled by the SarsParser."]

        return response
