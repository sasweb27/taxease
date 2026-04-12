"""
SARS Deterministic Tax Engine.

All calculations follow hardcoded SARS formulas — no AI/LLM involvement in math.
Every function is pure: same inputs always produce the same, compliant result.
Covers: PIT, VAT, CGT, Transfer Duty, Corporate Tax, UIF, SDL.
"""

from __future__ import annotations

import math
from dataclasses import dataclass, field
from typing import Any, List, Optional

from ..models.response import CalculationResult, CalculationStep


# ============================================================
# Statutory Tax Data (2024 – 2026 assessment years)
# ============================================================

_TAX_YEARS: dict[str, dict[str, Any]] = {
    "2026": {
        "brackets": [
            {"min": 0,       "max": 237_100,   "rate": 0.18, "base": 0},
            {"min": 237_101, "max": 370_500,    "rate": 0.26, "base": 42_678},
            {"min": 370_501, "max": 512_800,    "rate": 0.31, "base": 77_362},
            {"min": 512_801, "max": 673_000,    "rate": 0.36, "base": 121_475},
            {"min": 673_001, "max": 857_900,    "rate": 0.39, "base": 179_147},
            {"min": 857_901, "max": 1_817_000,  "rate": 0.41, "base": 251_258},
            {"min": 1_817_001, "max": float("inf"), "rate": 0.45, "base": 644_489},
        ],
        "rebates": {"primary": 17_235, "secondary": 9_444, "tertiary": 3_145},
        "thresholds": {"under65": 95_750, "65to74": 148_217, "over75": 165_689},
        "medical_credits": {"main": 364, "first_dep": 364, "additional": 246},
        "transfer_duty": [
            {"min": 0,         "max": 1_100_000,   "rate": 0.0,  "base": 0},
            {"min": 1_100_001, "max": 1_512_500,    "rate": 0.03, "base": 0},
            {"min": 1_512_501, "max": 2_117_500,    "rate": 0.06, "base": 12_375},
            {"min": 2_117_501, "max": 2_722_500,    "rate": 0.08, "base": 48_675},
            {"min": 2_722_501, "max": 12_100_000,   "rate": 0.11, "base": 97_075},
            {"min": 12_100_001, "max": float("inf"), "rate": 0.13, "base": 1_128_600},
        ],
    },
    "2025": {
        "brackets": [
            {"min": 0,       "max": 237_100,   "rate": 0.18, "base": 0},
            {"min": 237_101, "max": 370_500,    "rate": 0.26, "base": 42_678},
            {"min": 370_501, "max": 512_800,    "rate": 0.31, "base": 77_362},
            {"min": 512_801, "max": 673_000,    "rate": 0.36, "base": 121_475},
            {"min": 673_001, "max": 857_900,    "rate": 0.39, "base": 179_147},
            {"min": 857_901, "max": 1_817_000,  "rate": 0.41, "base": 251_258},
            {"min": 1_817_001, "max": float("inf"), "rate": 0.45, "base": 644_489},
        ],
        "rebates": {"primary": 17_235, "secondary": 9_444, "tertiary": 3_145},
        "thresholds": {"under65": 95_750, "65to74": 148_217, "over75": 165_689},
        "medical_credits": {"main": 364, "first_dep": 364, "additional": 246},
        "transfer_duty": [
            {"min": 0,         "max": 1_100_000,   "rate": 0.0,  "base": 0},
            {"min": 1_100_001, "max": 1_512_500,    "rate": 0.03, "base": 0},
            {"min": 1_512_501, "max": 2_117_500,    "rate": 0.06, "base": 12_375},
            {"min": 2_117_501, "max": 2_722_500,    "rate": 0.08, "base": 48_675},
            {"min": 2_722_501, "max": 12_100_000,   "rate": 0.11, "base": 97_075},
            {"min": 12_100_001, "max": float("inf"), "rate": 0.13, "base": 1_128_600},
        ],
    },
    "2024": {
        "brackets": [
            {"min": 0,       "max": 226_000,   "rate": 0.18, "base": 0},
            {"min": 226_001, "max": 353_100,    "rate": 0.26, "base": 40_680},
            {"min": 353_101, "max": 488_700,    "rate": 0.31, "base": 73_726},
            {"min": 488_701, "max": 641_400,    "rate": 0.36, "base": 115_762},
            {"min": 641_401, "max": 817_600,    "rate": 0.39, "base": 170_734},
            {"min": 817_601, "max": 1_731_600,  "rate": 0.41, "base": 239_452},
            {"min": 1_731_601, "max": float("inf"), "rate": 0.45, "base": 614_192},
        ],
        "rebates": {"primary": 17_235, "secondary": 9_444, "tertiary": 3_145},
        "thresholds": {"under65": 91_250, "65to74": 141_250, "over75": 157_900},
        "medical_credits": {"main": 364, "first_dep": 364, "additional": 246},
        "transfer_duty": [
            {"min": 0,         "max": 1_100_000,   "rate": 0.0,  "base": 0},
            {"min": 1_100_001, "max": 1_512_500,    "rate": 0.03, "base": 0},
            {"min": 1_512_501, "max": 2_117_500,    "rate": 0.06, "base": 12_375},
            {"min": 2_117_501, "max": 2_722_500,    "rate": 0.08, "base": 48_675},
            {"min": 2_722_501, "max": 12_100_000,   "rate": 0.11, "base": 97_075},
            {"min": 12_100_001, "max": float("inf"), "rate": 0.13, "base": 1_128_600},
        ],
    },
}

_VAT_RATE = 0.15
_VAT_REGISTRATION_THRESHOLD = 1_000_000
_VAT_VOLUNTARY_THRESHOLD = 50_000

_CGT = {
    "inclusion_rate": {"individual": 0.40, "company": 0.80, "trust": 0.80},
    "annual_exclusion": 40_000,
    "primary_residence_exclusion": 2_000_000,
    "small_business_exclusion": 1_800_000,
    "death_exclusion": 300_000,
}

_CORPORATE_RATE = 0.27
_SBC_BRACKETS = [
    {"min": 0,       "max": 95_750,  "rate": 0.00, "base": 0},
    {"min": 95_751,  "max": 365_000, "rate": 0.07, "base": 0},
    {"min": 365_001, "max": 550_000, "rate": 0.21, "base": 18_848},
    {"min": 550_001, "max": float("inf"), "rate": 0.27, "base": 57_698},
]

DEFAULT_YEAR = "2026"


# ============================================================
# Helpers
# ============================================================

def _resolve_year(year: Optional[str]) -> str:
    return year if year and year in _TAX_YEARS else DEFAULT_YEAR


def _calc_from_brackets(amount: float, brackets: list[dict]) -> float:
    for b in brackets:
        if b["min"] <= amount <= b["max"]:
            return b["base"] + (amount - b["min"]) * b["rate"]
    return 0.0


def _fmt(amount: float) -> str:
    return f"{amount:,.2f}"


def _error_result(calc_type: str, message: str) -> CalculationResult:
    return CalculationResult(
        type=calc_type,
        summary=message,
        warnings=[message],
        sources=[],
    )


# ============================================================
# Public API
# ============================================================

class SARSTaxEngine:
    """Stateless, deterministic SARS-compliant tax calculation engine."""

    # ------------------------------------------------------------------
    # Personal Income Tax
    # ------------------------------------------------------------------
    @staticmethod
    def calculate_pit(
        income: float,
        age: Optional[int] = None,
        year: Optional[str] = None,
        medical_members: Optional[int] = None,
        pension_deduction: Optional[float] = None,
    ) -> CalculationResult:
        yr = _resolve_year(year)
        data = _TAX_YEARS[yr]

        if income <= 0:
            return _error_result("pit", "Income must be a positive amount.")

        steps: list[CalculationStep] = []
        assumptions: list[str] = []
        inputs_used: dict[str, Any] = {"income": income, "year": yr}

        # --- Pension deduction (s11(k)) ---
        taxable_income = income
        if pension_deduction and pension_deduction > 0:
            cap = min(income * 0.275, 350_000)
            actual = min(pension_deduction, cap)
            taxable_income -= actual
            steps.append(CalculationStep(
                description="Pension Fund Deduction (s11(k))",
                amount=-actual,
                formula=f"min({pension_deduction:,.0f}, min({income:,.0f}×27.5%, R350,000))",
            ))
            inputs_used["pension_deduction"] = pension_deduction
        else:
            assumptions.append("No pension/retirement fund deduction applied — provide one if applicable.")

        # --- Gross tax ---
        gross_tax = _calc_from_brackets(taxable_income, data["brackets"])
        steps.append(CalculationStep(
            description="Gross Tax on Taxable Income",
            amount=gross_tax,
            formula=f"SARS {yr} bracket table on R{taxable_income:,.0f}",
        ))

        # --- Primary rebate ---
        primary = data["rebates"]["primary"]
        steps.append(CalculationStep(
            description="Less: Primary Rebate",
            amount=-primary,
        ))

        # --- Age rebates ---
        effective_age = age
        if age is None:
            effective_age = 30
            assumptions.append("Age assumed as 30 (under-65). Provide your age for accurate rebates.")
        inputs_used["age"] = effective_age

        secondary = 0.0
        tertiary = 0.0
        if effective_age and effective_age >= 65:
            secondary = data["rebates"]["secondary"]
            steps.append(CalculationStep(
                description="Less: Secondary Rebate (65+)",
                amount=-secondary,
            ))
        if effective_age and effective_age >= 75:
            tertiary = data["rebates"]["tertiary"]
            steps.append(CalculationStep(
                description="Less: Tertiary Rebate (75+)",
                amount=-tertiary,
            ))

        # --- Medical tax credits ---
        medical_credits = 0.0
        if medical_members and medical_members > 0:
            mc = data["medical_credits"]
            if medical_members == 1:
                medical_credits = mc["main"] * 12
            elif medical_members == 2:
                medical_credits = (mc["main"] + mc["first_dep"]) * 12
            else:
                medical_credits = (mc["main"] + mc["first_dep"] + mc["additional"] * (medical_members - 2)) * 12
            steps.append(CalculationStep(
                description=f"Less: Medical Tax Credits ({medical_members} member(s))",
                amount=-medical_credits,
                formula=f"Monthly credits × 12",
            ))
            inputs_used["medical_members"] = medical_members
        else:
            assumptions.append("No medical tax credits applied — provide number of medical aid members if applicable.")

        # --- Net tax ---
        net_tax = max(0, gross_tax - primary - secondary - tertiary - medical_credits)
        monthly_tax = net_tax / 12

        steps.append(CalculationStep(description="Net Tax Payable", amount=net_tax))
        steps.append(CalculationStep(description="Monthly PAYE Estimate", amount=monthly_tax))

        # --- Effective rate ---
        effective_rate = (net_tax / income * 100) if income > 0 else 0

        return CalculationResult(
            type="pit",
            inputs=inputs_used,
            steps=steps,
            final_amounts={
                "gross_tax": round(gross_tax, 2),
                "primary_rebate": round(primary, 2),
                "secondary_rebate": round(secondary, 2),
                "tertiary_rebate": round(tertiary, 2),
                "medical_credits": round(medical_credits, 2),
                "net_tax": round(net_tax, 2),
                "monthly_paye": round(monthly_tax, 2),
                "effective_rate": round(effective_rate, 2),
            },
            assumptions=assumptions,
            sources=[f"SARS PAYE Tables {yr}", "Income Tax Act"],
            summary=f"On a taxable income of R{income:,.0f}, your estimated annual tax is R{net_tax:,.2f} "
                     f"(R{monthly_tax:,.2f}/month). Effective rate: {effective_rate:.1f}%.",
        )

    # ------------------------------------------------------------------
    # VAT
    # ------------------------------------------------------------------
    @staticmethod
    def calculate_vat(
        amount: float,
        direction: str = "exclusive_to_inclusive",
    ) -> CalculationResult:
        if amount <= 0:
            return _error_result("vat", "Amount must be a positive value.")

        steps: list[CalculationStep] = []

        if direction == "inclusive_to_exclusive":
            exclusive = amount / (1 + _VAT_RATE)
            vat_amount = amount - exclusive
            steps.append(CalculationStep("VAT-Inclusive Amount", amount))
            steps.append(CalculationStep("VAT Component (15%)", vat_amount, f"R{amount:,.2f} ÷ 1.15 × 0.15"))
            steps.append(CalculationStep("VAT-Exclusive Amount", exclusive))
            summary = f"R{amount:,.2f} incl. VAT → R{exclusive:,.2f} excl. + R{vat_amount:,.2f} VAT"
            finals = {"inclusive": round(amount, 2), "exclusive": round(exclusive, 2), "vat": round(vat_amount, 2)}
        elif direction == "exclusive_to_inclusive":
            vat_amount = amount * _VAT_RATE
            inclusive = amount + vat_amount
            steps.append(CalculationStep("VAT-Exclusive Amount", amount))
            steps.append(CalculationStep("VAT Component (15%)", vat_amount, f"R{amount:,.2f} × 0.15"))
            steps.append(CalculationStep("VAT-Inclusive Amount", inclusive))
            summary = f"R{amount:,.2f} excl. → R{inclusive:,.2f} incl. (R{vat_amount:,.2f} VAT)"
            finals = {"exclusive": round(amount, 2), "inclusive": round(inclusive, 2), "vat": round(vat_amount, 2)}
        else:  # calculate_vat
            vat_amount = amount * _VAT_RATE
            steps.append(CalculationStep("Amount", amount))
            steps.append(CalculationStep("VAT at 15%", vat_amount, f"R{amount:,.2f} × 0.15"))
            summary = f"VAT on R{amount:,.2f} = R{vat_amount:,.2f}"
            finals = {"amount": round(amount, 2), "vat": round(vat_amount, 2)}

        return CalculationResult(
            type="vat",
            inputs={"amount": amount, "direction": direction},
            steps=steps,
            final_amounts=finals,
            sources=["Value-Added Tax Act"],
            summary=summary,
        )

    # ------------------------------------------------------------------
    # Capital Gains Tax
    # ------------------------------------------------------------------
    @staticmethod
    def calculate_cgt(
        gain: float,
        entity_type: str = "individual",
        is_primary_residence: bool = False,
        is_small_business: bool = False,
        year: Optional[str] = None,
    ) -> CalculationResult:
        yr = _resolve_year(year)

        if gain <= 0:
            return _error_result("cgt", "Capital gain must be a positive value.")

        steps: list[CalculationStep] = []
        assumptions: list[str] = []

        # Exclusions
        net_gain = gain
        if is_primary_residence:
            exclusion = min(net_gain, _CGT["primary_residence_exclusion"])
            net_gain -= exclusion
            steps.append(CalculationStep("Primary Residence Exclusion", -exclusion))

        if is_small_business:
            exclusion = min(net_gain, _CGT["small_business_exclusion"])
            net_gain -= exclusion
            steps.append(CalculationStep("Small Business Exclusion (55+)", -exclusion))

        # Annual exclusion
        annual_exc = min(net_gain, _CGT["annual_exclusion"])
        net_gain -= annual_exc
        steps.append(CalculationStep("Annual Exclusion", -annual_exc))

        if net_gain <= 0:
            return CalculationResult(
                type="cgt",
                inputs={"gain": gain, "entity_type": entity_type},
                steps=steps,
                final_amounts={"cgt": 0.0, "net_gain_after_exclusions": 0.0},
                sources=["Income Tax Act — Eighth Schedule"],
                summary=f"No CGT payable — gain of R{gain:,.0f} is fully covered by exclusions.",
            )

        # Inclusion rate
        inclusion = _CGT["inclusion_rate"].get(entity_type, 0.40)
        taxable_gain = net_gain * inclusion
        steps.append(CalculationStep(
            f"Taxable Gain ({entity_type} inclusion {inclusion*100:.0f}%)",
            taxable_gain,
            f"R{net_gain:,.0f} × {inclusion*100:.0f}%",
        ))

        # Marginal tax (use top bracket estimate for simplicity)
        tax_data = _TAX_YEARS[yr]
        if entity_type == "individual":
            cgt_tax = _calc_from_brackets(taxable_gain, tax_data["brackets"])
            assumptions.append("CGT calculated at marginal rate on the taxable gain portion only. "
                               "Actual liability depends on total taxable income.")
        elif entity_type == "company":
            cgt_tax = taxable_gain * _CORPORATE_RATE
        else:
            cgt_tax = taxable_gain * 0.45  # Trust rate

        steps.append(CalculationStep("Estimated CGT Payable", cgt_tax))

        return CalculationResult(
            type="cgt",
            inputs={"gain": gain, "entity_type": entity_type, "year": yr},
            steps=steps,
            final_amounts={
                "gross_gain": round(gain, 2),
                "net_gain": round(net_gain, 2),
                "taxable_gain": round(taxable_gain, 2),
                "cgt": round(cgt_tax, 2),
            },
            assumptions=assumptions,
            sources=["Income Tax Act — Eighth Schedule"],
            summary=f"On a capital gain of R{gain:,.0f}, estimated CGT is R{cgt_tax:,.2f} "
                     f"({entity_type}, {inclusion*100:.0f}% inclusion).",
        )

    # ------------------------------------------------------------------
    # Transfer Duty
    # ------------------------------------------------------------------
    @staticmethod
    def calculate_transfer_duty(
        property_value: float,
        year: Optional[str] = None,
    ) -> CalculationResult:
        yr = _resolve_year(year)

        if property_value <= 0:
            return _error_result("transfer_duty", "Property value must be positive.")

        brackets = _TAX_YEARS[yr]["transfer_duty"]
        duty = _calc_from_brackets(property_value, brackets)

        steps = [
            CalculationStep("Property Value", property_value),
            CalculationStep("Transfer Duty", duty, f"SARS {yr} transfer duty table"),
        ]

        return CalculationResult(
            type="transfer_duty",
            inputs={"property_value": property_value, "year": yr},
            steps=steps,
            final_amounts={"property_value": round(property_value, 2), "transfer_duty": round(duty, 2)},
            sources=[f"Transfer Duty Act {yr}"],
            summary=f"Transfer duty on R{property_value:,.0f} = R{duty:,.2f}."
                     + (" (Properties ≤ R1.1M are exempt.)" if duty == 0 else ""),
        )

    # ------------------------------------------------------------------
    # Corporate Tax
    # ------------------------------------------------------------------
    @staticmethod
    def calculate_corporate_tax(
        income: float,
        tax_type: str = "standard",
        year: Optional[str] = None,
    ) -> CalculationResult:
        yr = _resolve_year(year)

        if income <= 0:
            return _error_result("corporate", "Taxable income must be positive.")

        steps: list[CalculationStep] = []

        if tax_type == "sbc":
            tax = _calc_from_brackets(income, _SBC_BRACKETS)
            steps.append(CalculationStep("SBC Taxable Income", income))
            steps.append(CalculationStep("SBC Tax", tax, "SBC graduated table"))
            label = "SBC"
        else:
            tax = income * _CORPORATE_RATE
            steps.append(CalculationStep("Taxable Income", income))
            steps.append(CalculationStep("Corporate Tax @ 27%", tax, f"R{income:,.0f} × 27%"))
            label = "Corporate"

        return CalculationResult(
            type="corporate",
            inputs={"income": income, "type": tax_type, "year": yr},
            steps=steps,
            final_amounts={"taxable_income": round(income, 2), "tax": round(tax, 2)},
            sources=[f"Income Tax Act — {label} Rates {yr}"],
            summary=f"{label} tax on R{income:,.0f} = R{tax:,.2f}.",
        )

    # ------------------------------------------------------------------
    # UIF & SDL
    # ------------------------------------------------------------------
    @staticmethod
    def calculate_uif(monthly_remuneration: float) -> dict[str, Any]:
        ceiling = 17_712  # Monthly UIF ceiling
        base = min(monthly_remuneration, ceiling)
        monthly = base * 0.01
        return {
            "monthly": round(monthly, 2),
            "annual": round(monthly * 12, 2),
            "capped": monthly_remuneration > ceiling,
        }

    @staticmethod
    def calculate_sdl(annual_payroll: float) -> dict[str, Any]:
        exempt = annual_payroll < 500_000
        return {
            "annual": 0 if exempt else round(annual_payroll * 0.01, 2),
            "exempt": exempt,
        }

    # ------------------------------------------------------------------
    # Year metadata
    # ------------------------------------------------------------------
    @staticmethod
    def available_years() -> list[str]:
        return sorted(_TAX_YEARS.keys(), reverse=True)
