class TaxData {
  static const String taxYear = "2024/2025";
  
  static const Map<String, dynamic> data = {
    "Individual Income Tax (PIT)": {
      "Brackets": [
        {"min": 0, "max": 237100, "rate": "18% of taxable income"},
        {"min": 237101, "max": 370500, "rate": "R42,678 + 26% of taxable income above R237,100"},
        {"min": 370501, "max": 512800, "rate": "R77,362 + 31% of taxable income above R370,500"},
        {"min": 512801, "max": 673000, "rate": "R121,475 + 36% of taxable income above R512,800"},
        {"min": 673001, "max": 857900, "rate": "R179,147 + 39% of taxable income above R673,000"},
        {"min": 857901, "max": 1817000, "rate": "R251,258 + 41% of taxable income above R857,900"},
        {"min": 1817001, "max": null, "rate": "R644,489 + 45% of taxable income above R1,817,000"}
      ],
      "Rebates": {
        "Primary (Age < 65)": "R17,235",
        "Secondary (Age 65-74)": "R9,444",
        "Tertiary (Age 75+)": "R3,145"
      },
      "Thresholds": {
        "Age < 65": "R95,750",
        "Age 65-74": "R148,217",
        "Age 75+": "R165,689"
      }
    },
    "Corporate Income Tax (CIT)": {
      "Standard Rate": "27%",
      "Small Business Corporations (SBC)": [
        {"range": "0 - R95,750", "rate": "0%"},
        {"range": "R95,751 - R365,000", "rate": "7% of taxable income above R95,750"},
        {"range": "R365,001 - R550,000", "rate": "R18,848 + 21% of taxable income above R365,000"},
        {"range": "R550,001+", "rate": "R57,698 + 27% of taxable income above R550,000"}
      ],
      "Micro-businesses (Turnover Tax)": "Progressive rates on turnover up to R1 million (Rates typically 0% to 3%)."
    },
    "Value Added Tax (VAT)": {
      "Standard Rate": "15%",
      "Zero-Rated Items": "Basic food items (brown bread, dried beans, maize meal, milk, eggs, vegetables, fruit, etc.), petrol, diesel, paraffin."
    },
    "Capital Gains Tax (CGT)": {
      "Inclusion Rates": {
        "Individuals & Special Trusts": "40%",
        "Companies": "80%",
        "Other Trusts": "80%"
      },
      "Max Effective Rates": {
        "Individuals": "18%",
        "Companies": "21.6%",
        "Other Trusts": "36%"
      },
      "Annual Exclusion": "R40,000 (Individuals)"
    },
    "Transfer Duty (2024/2025)": {
      "Brackets": [
        {"range": "0 - R1,100,000", "rate": "0%"},
        {"range": "R1,100,001 - R1,512,500", "rate": "3% of the value above R1,100,000"},
        {"range": "R1,512,501 - R2,117,500", "rate": "R12,375 + 6% of the value above R1,512,500"},
        {"range": "R2,117,501 - R2,722,500", "rate": "R48,675 + 8% of the value above R2,117,500"},
        {"range": "R2,722,501 - R12,100,000", "rate": "R97,075 + 11% of the value above R2,722,500"},
        {"range": "R12,100,001+", "rate": "R1,128,600 + 13% of the value above R12,100,000"}
      ]
    },
    "Estate Duty": {
      "Rate": "20% on dutiable amount up to R30 million, 25% on amount above R30 million.",
      "Abatement": "R3.5 million per estate (R7 million for couples using portability)."
    },
    "Donations Tax": {
      "Rate": "20% on value up to R30 million, 25% on value above R30 million.",
      "Exemptions": "R100,000 per annum for individuals, R10,000 per annum for companies."
    },
    "Dividends Tax": "20%",
    "Securities Transfer Tax (STT)": "0.25% on transfer of listed/unlisted securities.",
    "Skills Development Levy (SDL)": "1% of total remuneration paid to employees (if > R500,000/year).",
    "Unemployment Insurance Fund (UIF)": {
      "Rate": "1% (Employee) + 1% (Employer). Total 2%.",
      "Cap": "Monthly salary cap R17,712 (Max contribution R177.12 employee + R177.22 employer)."
    },
    "Carbon Tax": "R190 per tonne of CO2e (2024 rate).",
    "Health Promotion Levy (Sugar Tax)": "2.1 cents per gram of sugar exceeding 4g per 100ml."
  };

  static String getSummary() {
    final StringBuffer buffer = StringBuffer();
    buffer.writeln("OFFICIAL SARS TAX RATES (${taxYear}):");
    data.forEach((category, value) {
      buffer.writeln("\n--- $category ---");
      if (value is Map) {
        value.forEach((k, v) {
          buffer.writeln("$k: $v");
        });
      } else {
        buffer.writeln(value);
      }
    });
    return buffer.toString();
  }
}
