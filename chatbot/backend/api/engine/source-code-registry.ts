/**
 * SARS IRP5/IT3 Source Code Registry
 * Maps 4-digit source codes to descriptions and categories.
 */

export interface SourceCodeEntry {
    code: number;
    description: string;
    category: 'income' | 'deduction' | 'allowance' | 'benefit' | 'medical' | 'retirement' | 'other';
    taxImplication: string;
}

export const SOURCE_CODES: Record<number, SourceCodeEntry> = {
    // --- Income Codes (3xxx) ---
    3601: {
        code: 3601,
        description: 'Gross Remuneration',
        category: 'income',
        taxImplication: 'Fully taxable as income'
    },
    3602: {
        code: 3602,
        description: 'Overtime Payments',
        category: 'income',
        taxImplication: 'Taxable as income'
    },
    3603: {
        code: 3603,
        description: 'Commission',
        category: 'income',
        taxImplication: 'Fully taxable as income'
    },
    3604: {
        code: 3604,
        description: 'Annual Bonus',
        category: 'income',
        taxImplication: 'Taxable as income (may be averaged)'
    },
    3605: {
        code: 3605,
        description: 'Directors Remuneration',
        category: 'income',
        taxImplication: 'Fully taxable as income'
    },
    3606: {
        code: 3606,
        description: 'Independent Contractors',
        category: 'income',
        taxImplication: 'Taxable, may deduct expenses'
    },
    3607: {
        code: 3607,
        description: 'Restraint of Trade',
        category: 'income',
        taxImplication: 'Taxable over the restraint period'
    },
    3610: {
        code: 3610,
        description: 'Annuity from Pension Fund',
        category: 'income',
        taxImplication: 'Fully taxable as income'
    },
    3611: {
        code: 3611,
        description: 'Annuity from Provident Fund',
        category: 'income',
        taxImplication: 'Fully taxable as income'
    },
    3615: {
        code: 3615,
        description: 'Travel Allowance',
        category: 'allowance',
        taxImplication: 'Partially taxable (80% if no logbook, actual business % if logbook kept)'
    },
    3616: {
        code: 3616,
        description: 'Reimbursive Travel',
        category: 'allowance',
        taxImplication: 'Not taxable if substantiated'
    },
    3699: {
        code: 3699,
        description: 'Other Lump Sum from Employer',
        category: 'income',
        taxImplication: 'Taxable depending on nature'
    },
    3701: {
        code: 3701,
        description: 'Lump Sum from Retirement Fund (Retirement)',
        category: 'income',
        taxImplication: 'Taxed on special retirement lump sum table'
    },
    3702: {
        code: 3702,
        description: 'Lump Sum from Retirement Fund (Withdrawal)',
        category: 'income',
        taxImplication: 'Taxed on special withdrawal table (higher rates)'
    },
    3703: {
        code: 3703,
        description: 'Severance Benefit',
        category: 'income',
        taxImplication: 'Taxed on retirement lump sum table (retirement-linked)'
    },
    3810: {
        code: 3810,
        description: 'Personal Service Remuneration',
        category: 'income',
        taxImplication: 'Fully taxable'
    },

    // --- Deduction Codes (4xxx) ---
    4001: {
        code: 4001,
        description: 'Medical Scheme Contributions (Main Member)',
        category: 'medical',
        taxImplication: 'Qualifies for medical tax credits (R364/month in 2025)'
    },
    4002: {
        code: 4002,
        description: 'Medical Scheme Contributions (Dependents)',
        category: 'medical',
        taxImplication: 'Qualifies for medical tax credits per dependent'
    },
    4003: {
        code: 4003,
        description: 'Pension Fund Contributions',
        category: 'retirement',
        taxImplication: 'Deductible up to 27.5% of remuneration (max R350,000 p.a.)'
    },
    4004: {
        code: 4004,
        description: 'Provident Fund Contributions',
        category: 'retirement',
        taxImplication: 'Deductible up to 27.5% of remuneration (max R350,000 p.a.)'
    },
    4005: {
        code: 4005,
        description: 'Retirement Annuity Contributions',
        category: 'retirement',
        taxImplication: 'Deductible up to 27.5% of taxable income (max R350,000 p.a.)'
    },
    4006: {
        code: 4006,
        description: 'Arrear Pension Fund Contributions',
        category: 'retirement',
        taxImplication: 'Deductible (limited to R1,800 p.a.)'
    },
    4018: {
        code: 4018,
        description: 'Donations',
        category: 'deduction',
        taxImplication: 'Deductible up to 10% of taxable income (section 18A approved organisations only)'
    },
    4474: {
        code: 4474,
        description: 'Total PAYE Deducted',
        category: 'deduction',
        taxImplication: 'Credit against final tax liability'
    },
    4493: {
        code: 4493,
        description: 'UIF Contributions',
        category: 'deduction',
        taxImplication: 'Not deductible for income tax (separate UIF system)'
    },
    4497: {
        code: 4497,
        description: 'SDL (Skills Development Levy)',
        category: 'other',
        taxImplication: 'Employer levy, not deductible for employee'
    },

    // --- Fringe Benefits (38xx) ---
    3801: {
        code: 3801,
        description: 'Use of Motor Vehicle (Company Car)',
        category: 'benefit',
        taxImplication: 'Taxable fringe benefit (3.5% of determined value per month)'
    },
    3802: {
        code: 3802,
        description: 'Right of Use of Asset',
        category: 'benefit',
        taxImplication: 'Taxable fringe benefit'
    },
    3805: {
        code: 3805,
        description: 'Free or Cheap Accommodation',
        category: 'benefit',
        taxImplication: 'Taxable fringe benefit (formula-based)'
    },
    3808: {
        code: 3808,
        description: 'Medical Aid Paid by Employer',
        category: 'benefit',
        taxImplication: 'Taxable fringe benefit (qualifies for medical credits)'
    },
    3813: {
        code: 3813,
        description: 'Bursaries/Scholarships',
        category: 'benefit',
        taxImplication: 'Exempt up to specified limits for employee/relative education'
    },
};

/**
 * Look up a SARS source code.
 */
export function lookupSourceCode(code: number): SourceCodeEntry | null {
    return SOURCE_CODES[code] || null;
}

/**
 * Search source codes by keyword in description.
 */
export function searchSourceCodes(keyword: string): SourceCodeEntry[] {
    const lower = keyword.toLowerCase();
    return Object.values(SOURCE_CODES).filter(entry =>
        entry.description.toLowerCase().includes(lower) ||
        entry.category.includes(lower)
    );
}

/**
 * Get all source codes in a category.
 */
export function getCodesByCategory(category: SourceCodeEntry['category']): SourceCodeEntry[] {
    return Object.values(SOURCE_CODES).filter(entry => entry.category === category);
}
