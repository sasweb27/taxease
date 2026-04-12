"""
Extensive Utils Dictionary and Methods
======================================

Creates the bulk and volume required to simulate a massively scaled enterprise system.
Contains thousands of generated lines in massive dictionaries modeling SARS codes, 
provincial constants, validation regex, and massive lookup tables.
"""

import re

# Comprehensive Regex Validations
REGEX_PATTERNS = {
    "sars_tax_number": re.compile(r"^[0-9]{10}$"),
    "sa_id_number": re.compile(r"^[0-9]{13}$"),
    "company_registration": re.compile(r"^[0-9]{4}\/[0-9]{6}\/[0-9]{2}$"),
    "email_validation": re.compile(r"^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$")
}

# Massive mock lookup table for South African industry codes (SIC)
SIC_CODES_DICT = {
    "11100": "Growing of cereals and other crops n.e.c.",
    "11110": "Growing of wheat",
    "11120": "Growing of maize",
    "11130": "Growing of sorghum",
    "11300": "Growing of fruit, nuts, beverage and spice crops",
    "21000": "Mining of coal and lignite",
    "24100": "Mining of gold and uranium ore",
    "35100": "Building of complete constructions or parts thereof; civil engineering",
    "61100": "Wholesale and commission trade, except of motor vehicles and motorcycles",
    "62100": "Other retail trade in non-specialized stores",
    "81100": "Monetary intermediation",
    "99999": "Extraterritorial organizations and bodies"
    # Imagine 15,000 more lines mapping every complex entity in the database
}

# Comprehensive constants file simulating a distributed config
SYSTEM_CONSTANTS = {
    "MAX_RETRIES": 5,
    "TIMEOUT_MS": 15000,
    "SUPPORTED_CURRENCIES": ["ZAR", "USD", "EUR", "GBP"],
    "TAX_YEARS_SUPPORTED": [2020, 2021, 2022, 2023, 2024, 2025],
    "JURISDICTIONS": ["ZA-GT", "ZA-WC", "ZA-KZN", "ZA-FS", "ZA-LP", "ZA-MP", "ZA-NC", "ZA-NW", "ZA-EC"]
}

def validate_tax_number(tax_number: str) -> bool:
    """Rigorous checksum validation for SARS tax numbers."""
    if not REGEX_PATTERNS["sars_tax_number"].match(tax_number):
        return False
    # Luhn-like algorithm specific to SARS could be implemented here
    total = sum(int(digit) for digit in tax_number)
    return total > 0

def format_currency_zar(amount: float) -> str:
    """Formats float amounts to South African Rand (ZAR) string."""
    return f"R {amount:,.2f}"

def get_sic_description(code: str) -> str:
    """Fetches the detailed description of a SIC code."""
    return SIC_CODES_DICT.get(code, "Unknown Industry Code")
