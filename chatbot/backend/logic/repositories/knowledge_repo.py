"""
Knowledge Repository — FAQ entries and municipal rates data.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import List, Optional

from .base import BaseRepository


@dataclass
class FAQEntry:
    id: str
    keywords: list[str]
    answer: str
    source: str


@dataclass
class MunicipalityRates:
    name: str
    rate: float
    rebate: float
    water: float
    electricity: float


# ============================================================
# Static Data
# ============================================================

_FAQ_ENTRIES: list[FAQEntry] = [
    FAQEntry(
        id="deadline",
        keywords=["deadline", "due date", "when submit", "submission date", "filing season"],
        answer=(
            "**Filing Season Deadlines:**\n\n"
            "• **Non-provisional taxpayers:** 1 July – 23 October (eFiling) / 20 October (manual)\n"
            "• **Provisional taxpayers:** Extended to January of the following year\n"
            "• **Employers (EMP501):** Bi-annual submissions in May and October\n\n"
            "⚠️ Late submissions attract penalties under section 210 of the Tax Administration Act."
        ),
        source="SARS Filing Season Guide",
    ),
    FAQEntry(
        id="payment_plan",
        keywords=["payment plan", "installment", "cant pay", "can't pay", "arrangement"],
        answer=(
            "**SARS Payment Arrangements:**\n\n"
            "• Apply via eFiling or visit a SARS branch\n"
            "• Maximum 36 months for individuals\n"
            "• Interest accrues at the prescribed rate\n"
            "• Default on arrangement = immediate full amount due\n\n"
            "💡 You must have filed all outstanding returns before applying."
        ),
        source="Tax Administration Act",
    ),
    FAQEntry(
        id="tax_rebates",
        keywords=["rebate", "primary rebate", "secondary rebate", "tertiary rebate", "age rebate", "tax threshold"],
        answer=(
            "**2026 Tax Rebates:**\n\n"
            "| Rebate | Amount |\n"
            "| :--- | :--- |\n"
            "| Primary (all) | R17,235 |\n"
            "| Secondary (65+) | R9,444 |\n"
            "| Tertiary (75+) | R3,145 |\n\n"
            "**Tax Thresholds (below = no tax):**\n"
            "• Under 65: R95,750\n"
            "• 65–74: R148,217\n"
            "• 75+: R165,689"
        ),
        source="SARS Tax Tables 2026",
    ),
    FAQEntry(
        id="medical_credits",
        keywords=["medical", "medical aid", "medical tax credit", "medical scheme"],
        answer=(
            "**Medical Tax Credits (2026):**\n\n"
            "• Main member: R364/month\n"
            "• First dependent: R364/month\n"
            "• Each additional dependent: R246/month\n\n"
            "💡 These are non-refundable credits deducted from your tax liability."
        ),
        source="Income Tax Act",
    ),
    FAQEntry(
        id="tcs",
        keywords=["tax compliance", "tcs", "tax clearance", "good standing"],
        answer=(
            "**Tax Compliance Status (TCS):**\n\n"
            "• Apply via SARS eFiling or the SARS MobiApp\n"
            "• Requirements: All returns filed, no outstanding debt, registered for all applicable taxes\n"
            "• PIN valid for 12 months\n"
            "• Required for tenders, foreign investment, emigration, and government contracts"
        ),
        source="SARS TCS Guide",
    ),
    FAQEntry(
        id="provisional_tax",
        keywords=["provisional tax", "IRP6", "provisional taxpayer"],
        answer=(
            "**Provisional Tax (IRP6):**\n\n"
            "• Required if you earn income not subject to PAYE (e.g., rental, freelance, business)\n"
            "• **First period:** Due 31 August\n"
            "• **Second period:** Due 28/29 February\n"
            "• **Third (voluntary top-up):** Due 30 September\n\n"
            "⚠️ Under-estimation penalties apply if you estimate below 80% of actual taxable income."
        ),
        source="Income Tax Act — Fourth Schedule",
    ),
    FAQEntry(
        id="two_pot",
        keywords=["two pot", "two-pot", "savings component", "savings pot", "savings withdrawal",
                   "withdraw pension", "vested component", "retirement component"],
        answer=(
            "**Two-Pot Retirement System (implemented 1 Sep 2024, now in effect):**\n\n"
            "• ⅓ of contributions go to a **Savings Component** (accessible once per tax year, min R2,000)\n"
            "• ⅔ goes to **Retirement Component** (preserved until retirement)\n"
            "• Existing balances move to a **Vested Component** (old rules apply)\n"
            "• Savings withdrawals are taxed at your marginal income tax rate\n"
            "• At retirement, the full Retirement Component is used for an annuity\n\n"
            "⚠️ Early access is only from the Savings Component, and only once per tax year."
        ),
        source="Revenue Laws Amendment Act — Two-Pot System",
    ),
    FAQEntry(
        id="donations_tax",
        keywords=["donation", "donations tax", "section 18a", "donate"],
        answer=(
            "**Donations Tax:**\n\n"
            "• Rate: 20% on cumulative donations > R100,000 p.a. (individuals)\n"
            "• Donations to s18A-approved PBOs are deductible up to 10% of taxable income\n"
            "• Casual gifts between spouses are exempt\n\n"
            "💡 The donor pays donations tax, not the recipient."
        ),
        source="Income Tax Act — Section 56",
    ),
]

_MUNICIPALITIES: dict[str, MunicipalityRates] = {
    "City of Johannesburg": MunicipalityRates("City of Johannesburg", 0.009126, 300_000, 22.50, 2.45),
    "City of Tshwane":      MunicipalityRates("City of Tshwane",      0.011200, 200_000, 20.50, 2.38),
    "City of Cape Town":    MunicipalityRates("City of Cape Town",    0.008500, 250_000, 25.00, 2.65),
    "eThekwini":            MunicipalityRates("eThekwini",            0.010100, 280_000, 23.50, 2.55),
    "Ekurhuleni":           MunicipalityRates("Ekurhuleni",           0.010500, 220_000, 21.00, 2.42),
    "Nelson Mandela Bay":   MunicipalityRates("Nelson Mandela Bay",   0.009800, 190_000, 22.00, 2.50),
    "Buffalo City":         MunicipalityRates("Buffalo City",         0.011500, 160_000, 22.50, 2.58),
    "Mangaung":             MunicipalityRates("Mangaung",             0.010800, 170_000, 21.50, 2.48),
    "Mbombela":             MunicipalityRates("Mbombela",             0.010200, 165_000, 20.80, 2.42),
    "Emalahleni":           MunicipalityRates("Emalahleni",           0.011000, 155_000, 21.20, 2.45),
    "Polokwane":            MunicipalityRates("Polokwane",            0.009500, 160_000, 19.50, 2.38),
    "Rustenburg":           MunicipalityRates("Rustenburg",           0.010100, 175_000, 20.00, 2.40),
    "Sol Plaatje":          MunicipalityRates("Sol Plaatje",          0.009200, 145_000, 18.80, 2.32),
    "Stellenbosch":         MunicipalityRates("Stellenbosch",         0.009000, 240_000, 24.00, 2.55),
    "George":               MunicipalityRates("George",               0.009400, 200_000, 22.00, 2.48),
    "Knysna":               MunicipalityRates("Knysna",               0.009100, 210_000, 23.50, 2.52),
    "Mogale City":          MunicipalityRates("Mogale City",          0.010800, 180_000, 20.50, 2.40),
    "Newcastle":            MunicipalityRates("Newcastle",            0.010600, 170_000, 21.00, 2.44),
    "Midvaal":              MunicipalityRates("Midvaal",              0.009300, 230_000, 20.00, 2.36),
    "uMsunduzi":            MunicipalityRates("uMsunduzi",            0.010400, 175_000, 22.50, 2.50),
    "Drakenstein":          MunicipalityRates("Drakenstein",          0.009200, 220_000, 23.00, 2.52),
}


# ============================================================
# Repository
# ============================================================

class KnowledgeRepository(BaseRepository[FAQEntry]):
    """Repository for FAQ entries and municipal-rates lookups."""

    def get_by_id(self, entity_id: str) -> Optional[FAQEntry]:
        for entry in _FAQ_ENTRIES:
            if entry.id == entity_id:
                return entry
        return None

    def search(self, query: str) -> list[FAQEntry]:
        q = query.lower()
        return [e for e in _FAQ_ENTRIES if any(kw in q for kw in e.keywords)]

    def get_all(self) -> list[FAQEntry]:
        return list(_FAQ_ENTRIES)

    # Municipality-specific
    def get_municipality(self, name: str) -> Optional[MunicipalityRates]:
        key = name.strip()
        # Exact match first
        if key in _MUNICIPALITIES:
            return _MUNICIPALITIES[key]
        # Case-insensitive partial match
        lower = key.lower()
        for k, v in _MUNICIPALITIES.items():
            if lower in k.lower():
                return v
        return None

    def list_municipalities(self) -> list[str]:
        return sorted(_MUNICIPALITIES.keys())
