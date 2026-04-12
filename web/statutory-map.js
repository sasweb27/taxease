/**
 * TaxEase Statutory Reference Map
 * Maps tax topics to their authoritative legislative sections,
 * SARS Interpretation Notes, and Act references.
 */

const StatutoryMap = (() => {

    const REFERENCES = {
        income_tax: {
            primary: 'Section 5, Income Tax Act 58 of 1962',
            sections: ['S5 — Normal Tax', 'S6 — Rebates', 'S10 — Exemptions'],
            interpretationNotes: ['IN 31 — Meaning of "gross income"'],
            label: 'Income Tax'
        },
        brackets: {
            primary: 'SARS Tax Tables, Income Tax Act 58 of 1962',
            sections: ['Schedule of Rates — Rates and Monetary Amounts Act'],
            interpretationNotes: [],
            label: 'Tax Brackets'
        },
        rebates: {
            primary: 'Section 6, Income Tax Act 58 of 1962',
            sections: ['S6(2) — Primary rebate', 'S6(2)(a) — Secondary rebate (65+)', 'S6(2)(b) — Tertiary rebate (75+)'],
            interpretationNotes: [],
            label: 'Tax Rebates'
        },
        thresholds: {
            primary: 'Section 6, Income Tax Act 58 of 1962 (derived from rebates)',
            sections: ['Tax threshold = Rebate ÷ Lowest marginal rate'],
            interpretationNotes: [],
            label: 'Tax Thresholds'
        },
        medical: {
            primary: 'Sections 6A & 6B, Income Tax Act 58 of 1962',
            sections: ['S6A — Medical scheme fees tax credit', 'S6B — Additional medical expenses tax credit'],
            interpretationNotes: ['IN 85 — Medical tax credits'],
            label: 'Medical Tax Credits'
        },
        retirement: {
            primary: 'Section 11F, Income Tax Act 58 of 1962',
            sections: ['S11F — Deduction for contributions to retirement funds', 'Three-tier cap: 27.5% / R350,000 / taxable income'],
            interpretationNotes: ['IN 24 — Retirement fund contributions'],
            label: 'Retirement Fund Deductions'
        },
        two_pot: {
            primary: 'Taxation Laws Amendment Act 39 of 2024; Revenue Laws Amendment Act 2024',
            sections: ['S1 (definitions) — "savings component"', 'Savings Pot withdrawal: min R2,000, max once per tax year'],
            interpretationNotes: [],
            label: 'Two-Pot Retirement System'
        },
        vat: {
            primary: 'Value-Added Tax Act 89 of 1991',
            sections: ['S7(1) — Standard rate (15%)', 'S11 — Zero-rating', 'S12 — Exempt supplies'],
            interpretationNotes: [],
            label: 'Value-Added Tax'
        },
        cgt: {
            primary: 'Eighth Schedule, Income Tax Act 58 of 1962',
            sections: ['Para 2–4 — Base cost, proceeds, capital gain', 'Para 5 — Annual exclusion (R40,000)', 'Para 10 — Inclusion rates (40%/80%)'],
            interpretationNotes: ['IN 44 — Capital Gains Tax', 'IN 47 — Primary residence exclusion'],
            label: 'Capital Gains Tax'
        },
        transfer_duty: {
            primary: 'Transfer Duty Act 40 of 1949',
            sections: ['S2 — Imposition', 'S9 — Sliding scale rates'],
            interpretationNotes: [],
            label: 'Transfer Duty'
        },
        crypto: {
            primary: 'Eighth Schedule, Income Tax Act (para 2–4)',
            sections: ['Normal income: S1 "gross income" (frequent trading)', 'Capital gains: Eighth Schedule (investment holding)'],
            interpretationNotes: ['SARS Crypto Assets Tax Guide (2024)'],
            label: 'Crypto Tax'
        },
        dividends: {
            primary: 'Section 64E, Income Tax Act 58 of 1962',
            sections: ['S64E — Dividends tax at 20%', 'S64F — Exemptions (company-to-company)'],
            interpretationNotes: [],
            label: 'Dividends Tax'
        },
        corporate: {
            primary: 'Section 5, Income Tax Act 58 of 1962 (corporate rates)',
            sections: ['Standard rate: 27%', 'SBC progressive scale: S12E'],
            interpretationNotes: [],
            label: 'Corporate Tax'
        },
        donations: {
            primary: 'Section 56, Income Tax Act & Donations Tax (Part V)',
            sections: ['S56(1) — Donations tax at 20% (25% above R30m)', 'S18A — Approved donations deduction (10% of taxable income)'],
            interpretationNotes: [],
            label: 'Donations Tax'
        },
        estate: {
            primary: 'Estate Duty Act 45 of 1955',
            sections: ['S1 — 20% on first R30m, 25% thereafter', 'S4A — R3.5m abatement'],
            interpretationNotes: [],
            label: 'Estate Duty'
        },
        interest: {
            primary: 'Section 10(1)(i), Income Tax Act 58 of 1962',
            sections: ['Under 65: R23,800 exemption', 'Over 65: R34,500 exemption'],
            interpretationNotes: [],
            label: 'Interest Exemption'
        },
        tfsa: {
            primary: 'Section 12T, Income Tax Act 58 of 1962',
            sections: ['Annual limit: R36,000', 'Lifetime limit: R500,000', 'Returns are tax-free (interest, dividends, CGT)'],
            interpretationNotes: [],
            label: 'Tax-Free Savings Account'
        },
        solar: {
            primary: 'Section 12B, Income Tax Act 58 of 1962',
            sections: ['S12B — Deduction for renewable energy assets', 'Post-S12BA individual incentive expiry (28 Feb 2025)'],
            interpretationNotes: [],
            label: 'Solar / Renewable Energy Deduction'
        },
        travel: {
            primary: 'Section 8(1)(b), Income Tax Act 58 of 1962',
            sections: ['Travel allowance — fixed cost × deemed km ÷ total km', 'Employer-owned vehicle: actual expenditure method'],
            interpretationNotes: ['IN 14 — Allowances, advances and reimbursements'],
            label: 'Travel Allowance'
        },
        expat: {
            primary: 'Section 10(1)(o)(ii), Income Tax Act 58 of 1962',
            sections: ['R1.25 million exemption for foreign employment income', 'Requires 183+ days outside SA in any 12-month period, 60+ consecutive'],
            interpretationNotes: ['IN 16 — Foreign employment income exemption'],
            label: 'Expatriate Tax'
        },
        foreign_credit: {
            primary: 'Section 6quat, Income Tax Act 58 of 1962',
            sections: ['S6quat(1) — Rebate for foreign taxes paid', 'Limited to SA tax attributable to foreign income'],
            interpretationNotes: ['IN 18 — Foreign tax credits'],
            label: 'Foreign Tax Credit'
        },
        penalties: {
            primary: 'Tax Administration Act 28 of 2011, Part F',
            sections: ['S208 — Understatement penalty table', 'S210 — Percentage-based penalties', 'S235 — Criminal offences'],
            interpretationNotes: [],
            label: 'Penalties & Interest'
        },
        filing: {
            primary: 'Tax Administration Act 28 of 2011, S25',
            sections: ['S25 — Duty to submit returns', 'Filing season: typically July–November for non-provisional'],
            interpretationNotes: [],
            label: 'Filing & Deadlines'
        },
        uif_sdl: {
            primary: 'Unemployment Insurance Act 63 of 2001; Skills Development Levies Act 9 of 1999',
            sections: ['UIF: 1% employee + 1% employer (capped at R17,712/mo)', 'SDL: 1% of payroll (exempt if < R500,000 p.a.)'],
            interpretationNotes: [],
            label: 'UIF & SDL'
        },
        provisional: {
            primary: 'Fourth Schedule, Income Tax Act 58 of 1962',
            sections: ['Para 17 — IRP6 submission', 'First period: 31 Aug, Second period: last day of Feb'],
            interpretationNotes: [],
            label: 'Provisional Tax'
        },
        objections: {
            primary: 'Tax Administration Act 28 of 2011, Chapter 9',
            sections: ['S104 — Objection', 'S107 — Appeal', 'Rule 7 — 80 business days to object'],
            interpretationNotes: ['Dispute Resolution Guide'],
            label: 'Objections & Disputes'
        },
        tcs: {
            primary: 'Section 256, Tax Administration Act 28 of 2011',
            sections: ['Tax compliance status (TCS) pin via eFiling', 'Required for tenders, foreign investment allowance, emigration'],
            interpretationNotes: [],
            label: 'Tax Compliance Status'
        },
        efiling: {
            primary: 'Tax Administration Act 28 of 2011, S255',
            sections: ['eFiling portal: www.sarsefiling.co.za', 'SARS MobiApp for mobile submissions'],
            interpretationNotes: [],
            label: 'eFiling'
        },
        exemptions: {
            primary: 'Section 10, Income Tax Act 58 of 1962',
            sections: ['S10(1)(i) — Interest exemption', 'S10(1)(k) — Dividends', 'S10(1)(o)(ii) — Foreign employment', 'S10(1)(gC) — Bursaries'],
            interpretationNotes: [],
            label: 'Tax Exemptions'
        },
        payment: {
            primary: 'Section 167, Tax Administration Act 28 of 2011',
            sections: ['S167 — Deferral of payment', 'S168 — Agreement for instalment payments'],
            interpretationNotes: [],
            label: 'Payment Arrangements'
        },
        bracket_creep: {
            primary: 'Rates and Monetary Amounts and Amendment of Revenue Laws Act',
            sections: ['GNU Budget context: brackets frozen at 2024 levels', 'Effective increase via fiscal drag'],
            interpretationNotes: [],
            label: 'Bracket Creep'
        }
    };

    // === Required Context Fields per Calculation Type ===
    const REQUIRED_CONTEXT = {
        pit: {
            required: ['income'],
            optional_important: ['age', 'medicalMembers'],
            optional_advanced: ['pensionDeduction', 'donationsDeduction'],
            prompts: {
                age: "**How old are you?** (This affects your tax rebate — taxpayers 65+ and 75+ get additional rebates.)",
                medicalMembers: "**Do you have medical aid?** If so, how many members are covered (including yourself)? (This determines your Section 6A medical tax credits.)",
                pensionDeduction: "**Do you contribute to a pension or retirement annuity fund?** If so, what's your annual contribution? (Deductible under Section 11F.)"
            }
        }
    };

    /**
     * Get the full statutory footer for a given topic
     */
    function getFooter(topicKey) {
        const ref = REFERENCES[topicKey];
        if (!ref) return '';
        let footer = `📜 *Based on ${ref.primary}.*`;
        if (ref.interpretationNotes && ref.interpretationNotes.length > 0) {
            footer += ` *See also: ${ref.interpretationNotes.join('; ')}.*`;
        }
        return footer;
    }

    /**
     * Get the reference object for a topic
     */
    function getReference(topicKey) {
        return REFERENCES[topicKey] || null;
    }

    /**
     * Check which required/important fields are missing for a calculation type
     */
    function getMissingContext(calcType, providedContext) {
        const spec = REQUIRED_CONTEXT[calcType];
        if (!spec) return { missing: [], prompts: [] };

        const missing = [];
        const prompts = [];

        // Check required fields
        for (const field of spec.required) {
            if (providedContext[field] === undefined || providedContext[field] === null) {
                missing.push(field);
                if (spec.prompts[field]) prompts.push(spec.prompts[field]);
            }
        }

        // Check important optional fields (we should ask for these)
        for (const field of spec.optional_important) {
            if (providedContext[field] === undefined || providedContext[field] === null) {
                missing.push(field);
                if (spec.prompts[field]) prompts.push(spec.prompts[field]);
            }
        }

        return { missing, prompts };
    }

    return {
        getFooter,
        getReference,
        getMissingContext,
        REFERENCES,
        REQUIRED_CONTEXT
    };

})();

// Expose globally
if (typeof window !== 'undefined') {
    window.StatutoryMap = StatutoryMap;
} else if (typeof global !== 'undefined') {
    global.StatutoryMap = StatutoryMap;
}
