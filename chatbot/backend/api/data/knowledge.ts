export const KNOWLEDGE_DATA = {
    taxYears: {
        "2026": {
            // Statutory 2026 Assessment Year (1 March 2025 – 28 February 2026)
            individual: {
                brackets: [
                    { min: 0, max: 237100, rate: 0.18, base: 0 },
                    { min: 237101, max: 370500, rate: 0.26, base: 42678 },
                    { min: 370501, max: 512800, rate: 0.31, base: 77362 },
                    { min: 512801, max: 673000, rate: 0.36, base: 121475 },
                    { min: 673001, max: 857900, rate: 0.39, base: 179147 },
                    { min: 857901, max: 1817000, rate: 0.41, base: 251258 },
                    { min: 1817001, max: Infinity, rate: 0.45, base: 644489 }
                ],
                rebates: { primary: 17235, secondary: 9444, tertiary: 3145 },
                thresholds: { under65: 95750, age65to75: 148217, over75: 165689 },
                medicalCredits: { main: 364, firstDependent: 364, additional: 246 }
            },
            corporate: {
                standard: 0.27,
                sbc: [
                    { min: 0, max: 95750, rate: 0, base: 0 },
                    { min: 95751, max: 365000, rate: 0.07, base: 0 },
                    { min: 365001, max: 550000, rate: 0.21, base: 18848 },
                    { min: 550001, max: Infinity, rate: 0.27, base: 57698 }
                ]
            },
            property: {
                transferDuty: [
                    { min: 0, max: 1100000, rate: 0, base: 0 },
                    { min: 1100001, max: 1512500, rate: 0.03, base: 0 },
                    { min: 1512501, max: 2117500, rate: 0.06, base: 12375 },
                    { min: 2117501, max: 2722500, rate: 0.08, base: 48675 },
                    { min: 2722501, max: 12100000, rate: 0.11, base: 97075 },
                    { min: 12100001, max: Infinity, rate: 0.13, base: 1128600 }
                ]
            }
        },
        "2025": {
            individual: {
                brackets: [
                    { min: 0, max: 237100, rate: 0.18, base: 0 },
                    { min: 237101, max: 370500, rate: 0.26, base: 42678 },
                    { min: 370501, max: 512800, rate: 0.31, base: 77362 },
                    { min: 512801, max: 673000, rate: 0.36, base: 121475 },
                    { min: 673001, max: 857900, rate: 0.39, base: 179147 },
                    { min: 857901, max: 1817000, rate: 0.41, base: 251258 },
                    { min: 1817001, max: Infinity, rate: 0.45, base: 644489 }
                ],
                rebates: { primary: 17235, secondary: 9444, tertiary: 3145 },
                thresholds: { under65: 95750, age65to75: 148217, over75: 165689 },
                medicalCredits: { main: 364, firstDependent: 364, additional: 246 }
            },
            corporate: {
                standard: 0.27,
                sbc: [
                    { min: 0, max: 95750, rate: 0, base: 0 },
                    { min: 95751, max: 365000, rate: 0.07, base: 0 },
                    { min: 365001, max: 550000, rate: 0.21, base: 18848 },
                    { min: 550001, max: Infinity, rate: 0.27, base: 57698 }
                ]
            },
            property: {
                transferDuty: [
                    { min: 0, max: 1100000, rate: 0, base: 0 },
                    { min: 1100001, max: 1512500, rate: 0.03, base: 0 },
                    { min: 1512501, max: 2117500, rate: 0.06, base: 12375 },
                    { min: 2117501, max: 2722500, rate: 0.08, base: 48675 },
                    { min: 2722501, max: 12100000, rate: 0.11, base: 97075 },
                    { min: 12100001, max: Infinity, rate: 0.13, base: 1128600 }
                ]
            }
        },
        "2024": {
            individual: {
                brackets: [
                    { min: 0, max: 226000, rate: 0.18, base: 0 },
                    { min: 226001, max: 353100, rate: 0.26, base: 40680 },
                    { min: 353101, max: 488700, rate: 0.31, base: 73726 },
                    { min: 488701, max: 641400, rate: 0.36, base: 115762 },
                    { min: 641401, max: 817600, rate: 0.39, base: 170734 },
                    { min: 817601, max: 1731600, rate: 0.41, base: 239452 },
                    { min: 1731601, max: Infinity, rate: 0.45, base: 614192 }
                ],
                rebates: { primary: 16425, secondary: 9000, tertiary: 2997 },
                thresholds: { under65: 91250, age65to75: 141250, over75: 157900 },
                medicalCredits: { main: 347, firstDependent: 347, additional: 234 }
            },
            corporate: {
                standard: 0.27,
                sbc: [
                    { min: 0, max: 91250, rate: 0, base: 0 },
                    { min: 91251, max: 365000, rate: 0.07, base: 0 },
                    { min: 365001, max: 550000, rate: 0.21, base: 19163 },
                    { min: 550001, max: Infinity, rate: 0.27, base: 57998 }
                ]
            },
            property: {
                transferDuty: [
                    { min: 0, max: 1100000, rate: 0, base: 0 },
                    { min: 1100001, max: 1512500, rate: 0.03, base: 0 },
                    { min: 1512501, max: 2117500, rate: 0.06, base: 12375 },
                    { min: 2117501, max: 2722500, rate: 0.08, base: 48675 },
                    { min: 2722501, max: 12100000, rate: 0.11, base: 97075 },
                    { min: 12100001, max: Infinity, rate: 0.13, base: 1128600 }
                ]
            }
        }
    },
    vat: {
        rate: 0.15,
        registrationThreshold: 1000000,
        voluntaryThreshold: 50000
    },
    cgt: {
        inclusionRate: { individual: 0.40, company: 0.80, trust: 0.80 },
        annualExclusion: 40000,
        primaryResidenceExclusion: 2000000,
        smallBusinessExclusion: 1800000,
        deathExclusion: 300000
    },
    municipalities: {
        "City of Johannesburg": { rate: 0.009126, rebate: 300000, water: 22.50, elec: 2.45 },
        "City of Tshwane": { rate: 0.011200, rebate: 200000, water: 20.50, elec: 2.38 },
        "Ekurhuleni": { rate: 0.010500, rebate: 250000, water: 21.00, elec: 2.42 },
        "Mogale City": { rate: 0.009800, rebate: 180000, water: 19.80, elec: 2.35 },
        "Midvaal": { rate: 0.008500, rebate: 150000, water: 18.50, elec: 2.30 },
        "City of Cape Town": { rate: 0.006631, rebate: 450000, water: 19.50, elec: 2.30 },
        "Stellenbosch": { rate: 0.007200, rebate: 300000, water: 18.00, elec: 2.25 },
        "Drakenstein": { rate: 0.007500, rebate: 280000, water: 17.50, elec: 2.20 },
        "George": { rate: 0.008100, rebate: 220000, water: 18.20, elec: 2.28 },
        "Knysna": { rate: 0.008800, rebate: 200000, water: 19.00, elec: 2.35 },
        "eThekwini": { rate: 0.013773, rebate: 120000, water: 25.50, elec: 2.75 },
        "uMsunduzi": { rate: 0.012500, rebate: 150000, water: 23.00, elec: 2.60 },
        "Newcastle": { rate: 0.011800, rebate: 130000, water: 22.00, elec: 2.55 },
        "Nelson Mandela Bay": { rate: 0.012200, rebate: 180000, water: 24.00, elec: 2.65 },
        "Buffalo City": { rate: 0.011500, rebate: 160000, water: 22.50, elec: 2.58 },
        "Mangaung": { rate: 0.010800, rebate: 170000, water: 21.50, elec: 2.48 },
        "Mbombela": { rate: 0.010200, rebate: 165000, water: 20.80, elec: 2.42 },
        "Emalahleni": { rate: 0.011000, rebate: 155000, water: 21.20, elec: 2.45 },
        "Polokwane": { rate: 0.009500, rebate: 160000, water: 19.50, elec: 2.38 },
        "Rustenburg": { rate: 0.010100, rebate: 175000, water: 20.00, elec: 2.40 },
        "Sol Plaatje": { rate: 0.009200, rebate: 145000, water: 18.80, elec: 2.32 }
    }
};

export const FAQ_ENTRIES = [
    {
        keywords: ["deadline", "due date", "when submit", "submission date", "filing season"],
        answer: "**Tax Filing Deadlines (2025):**\n\n• **Provisional taxpayers**: 31 January 2025 (first), 31 August 2025 (second)\n• **Non-provisional (eFiling)**: 21 October 2024 to 21 January 2025\n• **Non-provisional (manual)**: 22 September 2024 to 22 October 2024\n\n⚠️ Late submissions incur penalties. File early!",
        source: "SARS Filing Seasons 2024/25"
    },
    {
        keywords: ["objection", "appeal", "dispute", "disagree"],
        answer: "**Disputing a SARS Assessment:**\n\n1. **Request for Reasons**: Submit within 30 days of assessment\n2. **Objection**: File within 30 days of receiving reasons\n3. **Appeal**: If objection denied, appeal within 30 days\n\n📄 Use SARS eFiling for fastest processing.",
        source: "Tax Administration Act"
    },
    {
        keywords: ["exempt", "exemption", "not taxable", "tax free"],
        answer: "**Common Tax Exemptions:**\n\n• Interest income up to **R23,800** (under 65) / **R34,500** (65+)\n• Dividends from SA companies (withholding tax applies)\n• Amounts below tax threshold: **R95,750** (under 65)\n• Foreign income exemption (183/60 day rule)\n• Retirement fund lump sums (up to specified limits)",
        source: "Income Tax Act"
    },
    {
        keywords: ["payment plan", "installment", "cant pay", "arrangement"],
        answer: "**SARS Payment Arrangements:**\n\nIf you cannot pay your full tax liability:\n\n1. Contact SARS before due date\n2. Apply for a payment arrangement on eFiling\n3. Provide proof of financial difficulty\n4. Maximum term: 36 months\n\n⚠️ Interest (10.25% p.a.) still applies.",
        source: "SARS Payment Arrangements Guide"
    },
    {
        keywords: ["rebate", "tax rebate", "reduce tax"],
        answer: "**Tax Rebates (2025):**\n\n• **Primary** (all taxpayers): R17,235\n• **Secondary** (65+): R9,444 additional\n• **Tertiary** (75+): R3,145 additional\n\nRebates reduce your tax liability directly.",
        source: "SARS Tax Tables 2025"
    },
    {
        keywords: ["threshold", "tax threshold", "minimum income"],
        answer: "**Tax Thresholds (2025):**\n\nYou do not need to pay tax if your taxable income is below:\n\n• **Under 65**: R95,750\n• **65-74**: R148,217\n• **75+**: R165,689\n\nYou may still need to file a return even if below threshold.",
        source: "SARS Tax Tables 2025"
    },
    {
        keywords: ["medical", "medical aid", "medical tax credit"],
        answer: "**Medical Tax Credits (2025):**\n\n• Main member: R364/month\n• First dependent: R364/month\n• Each additional: R246/month\n\nAdditional credit available for qualifying medical expenses exceeding 7.5% of taxable income.",
        source: "Income Tax Act - Medical Credits"
    },
    {
        keywords: ["pension", "retirement", "ra fund", "retirement annuity", "provident"],
        answer: "**Retirement Fund Deductions (2025):**\n\n• Contributions to pension, provident, or RA funds are deductible\n• **Limit**: 27.5% of the greater of remuneration or taxable income\n• **Annual cap**: R350,000\n• Excess contributions roll over to future years\n\nThis is one of the most effective ways to reduce taxable income.",
        source: "Income Tax Act - Section 11F"
    },
    {
        keywords: ["source code", "irp5", "it3", "tax certificate"],
        answer: "**Common IRP5 Source Codes:**\n\n• **3601**: Gross Remuneration\n• **3615**: Travel Allowance\n• **4001**: Medical Contributions (Main)\n• **4003**: Pension Fund Contributions\n• **4474**: Total PAYE Deducted\n• **4493**: UIF Contributions\n\nAsk me about any specific source code (e.g. \"What is source code 3601?\").",
        source: "SARS IRP5 Certificate Guide"
    },
    {
        keywords: ["tax compliance", "tcs", "tax clearance", "good standing"],
        answer: "**Tax Compliance Status (TCS):**\n\n• Apply via SARS eFiling or the SARS MobiApp\n• Requirements: All returns filed, no outstanding debt, registered for all applicable taxes\n• PIN is valid for 12 months\n• Required for tenders, foreign investment, emigration, and government contracts\n\n📄 Refer to the SARS Guide to Tax Compliance Status.",
        source: "SARS TCS Guide"
    }
];
