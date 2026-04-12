"""
Source Code Repository — SARS IRP5/IT3 source code registry.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import List, Optional

from .base import BaseRepository


@dataclass
class SourceCodeEntry:
    code: int
    description: str
    category: str   # income | deduction | allowance | benefit | medical | retirement | other
    tax_implication: str


# ============================================================
# Registry Data
# ============================================================

_SOURCE_CODES: dict[int, SourceCodeEntry] = {
    # --- Income Codes (3xxx) ---
    3601: SourceCodeEntry(3601, "Gross Remuneration",              "income",     "Fully taxable as income"),
    3602: SourceCodeEntry(3602, "Overtime Payments",               "income",     "Taxable as income"),
    3603: SourceCodeEntry(3603, "Commission",                      "income",     "Fully taxable as income"),
    3604: SourceCodeEntry(3604, "Annual Bonus",                    "income",     "Taxable as income (may be averaged)"),
    3605: SourceCodeEntry(3605, "Directors Remuneration",          "income",     "Fully taxable as income"),
    3606: SourceCodeEntry(3606, "Independent Contractors",         "income",     "Taxable, may deduct expenses"),
    3607: SourceCodeEntry(3607, "Restraint of Trade",              "income",     "Taxable over the restraint period"),
    3610: SourceCodeEntry(3610, "Annuity from Pension Fund",       "income",     "Fully taxable as income"),
    3611: SourceCodeEntry(3611, "Annuity from Provident Fund",     "income",     "Fully taxable as income"),
    3615: SourceCodeEntry(3615, "Travel Allowance",                "allowance",  "Partially taxable (80% if no logbook, actual business % if logbook kept)"),
    3616: SourceCodeEntry(3616, "Reimbursive Travel",              "allowance",  "Not taxable if substantiated"),
    3699: SourceCodeEntry(3699, "Other Lump Sum from Employer",    "income",     "Taxable depending on nature"),
    3701: SourceCodeEntry(3701, "Lump Sum — Retirement",           "income",     "Taxed on special retirement lump sum table"),
    3702: SourceCodeEntry(3702, "Lump Sum — Withdrawal",           "income",     "Taxed on special withdrawal table (higher rates)"),
    3703: SourceCodeEntry(3703, "Severance Benefit",               "income",     "Taxed on retirement lump sum table (retirement-linked)"),
    3810: SourceCodeEntry(3810, "Personal Service Remuneration",   "income",     "Fully taxable"),

    # --- Fringe Benefits (38xx) ---
    3801: SourceCodeEntry(3801, "Use of Motor Vehicle (Company Car)", "benefit", "Taxable fringe benefit (3.5% of determined value per month)"),
    3802: SourceCodeEntry(3802, "Right of Use of Asset",            "benefit",   "Taxable fringe benefit"),
    3805: SourceCodeEntry(3805, "Free or Cheap Accommodation",     "benefit",   "Taxable fringe benefit (formula-based)"),
    3808: SourceCodeEntry(3808, "Medical Aid Paid by Employer",    "benefit",   "Taxable fringe benefit (qualifies for medical credits)"),
    3813: SourceCodeEntry(3813, "Bursaries/Scholarships",          "benefit",   "Exempt up to specified limits for employee/relative education"),

    # --- Deduction Codes (4xxx) ---
    4001: SourceCodeEntry(4001, "Medical Scheme Contributions (Main Member)", "medical",    "Qualifies for medical tax credits (R364/month in 2026)"),
    4002: SourceCodeEntry(4002, "Medical Scheme Contributions (Dependents)",  "medical",    "Qualifies for medical tax credits per dependent"),
    4003: SourceCodeEntry(4003, "Pension Fund Contributions",                  "retirement", "Deductible up to 27.5% of remuneration (max R350,000 p.a.)"),
    4004: SourceCodeEntry(4004, "Provident Fund Contributions",                "retirement", "Deductible up to 27.5% of remuneration (max R350,000 p.a.)"),
    4005: SourceCodeEntry(4005, "Retirement Annuity Contributions",            "retirement", "Deductible up to 27.5% of taxable income (max R350,000 p.a.)"),
    4006: SourceCodeEntry(4006, "Arrear Pension Fund Contributions",           "retirement", "Deductible (limited to R1,800 p.a.)"),
    4018: SourceCodeEntry(4018, "Donations",                                    "deduction",  "Deductible up to 10% of taxable income (section 18A approved organisations only)"),
    4474: SourceCodeEntry(4474, "Total PAYE Deducted",                         "deduction",  "Credit against final tax liability"),
    4493: SourceCodeEntry(4493, "UIF Contributions",                            "deduction",  "Not deductible for income tax (separate UIF system)"),
    4497: SourceCodeEntry(4497, "SDL (Skills Development Levy)",               "other",      "Employer levy, not deductible for employee"),
}


class SourceCodeRepository(BaseRepository[SourceCodeEntry]):
    """Repository for SARS IRP5/IT3 source codes."""

    def get_by_id(self, entity_id: str) -> Optional[SourceCodeEntry]:
        try:
            code = int(entity_id)
            return _SOURCE_CODES.get(code)
        except ValueError:
            return None

    def lookup(self, code: int) -> Optional[SourceCodeEntry]:
        return _SOURCE_CODES.get(code)

    def search(self, query: str) -> list[SourceCodeEntry]:
        q = query.lower()
        return [
            e for e in _SOURCE_CODES.values()
            if q in e.description.lower() or q in e.category
        ]

    def get_by_category(self, category: str) -> list[SourceCodeEntry]:
        return [e for e in _SOURCE_CODES.values() if e.category == category]

    def get_all(self) -> list[SourceCodeEntry]:
        return list(_SOURCE_CODES.values())
