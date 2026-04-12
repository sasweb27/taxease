/**
 * SARS Deterministic Tax Engine
 * All calculations follow hardcoded SARS formulas — no AI/LLM involvement in math.
 * Every function is pure: same inputs always produce the same, compliant result.
 */

import { KNOWLEDGE_DATA } from '../data/knowledge';

// ============================================================
// Types
// ============================================================

export interface CalculationStep {
    description: string;
    amount: number;
    formula?: string;
}

export interface CalculationResult {
    type: string;
    inputs: Record<string, any>;
    steps: CalculationStep[];
    finalAmounts: Record<string, number>;
    assumptions: string[];
    warnings: string[];
    sources: string[];
    summary: string;
}

export interface PITInput {
    income: number;
    age?: number;
    year?: string;
    medicalMembers?: number;        // Total members including main (e.g., 3 = main + 2 deps)
    pensionDeduction?: number;      // Annual pension/RA fund contribution
    donationsDeduction?: number;    // Section 18A donations
    twoPotSavingsWithdrawal?: number; // Two-Pot "Savings Component" withdrawal (taxable at marginal rates, no rebates)
}

export interface VATInput {
    amount: number;
    direction: 'inclusive_to_exclusive' | 'exclusive_to_inclusive' | 'calculate_vat';
}

export interface CorporateTaxInput {
    income: number;
    type: 'standard' | 'sbc';
    year?: string;
}

export interface CGTInput {
    gain: number;
    entityType: 'individual' | 'company' | 'trust';
    isPrimaryResidence?: boolean;
    isSmallBusiness?: boolean;
    year?: string;
}

export interface TransferDutyInput {
    propertyValue: number;
    year?: string;
}

// ============================================================
// Tax Year Data Helper
// ============================================================

function getTaxYearData(year: string) {
    const data = KNOWLEDGE_DATA.taxYears[year as keyof typeof KNOWLEDGE_DATA.taxYears];
    if (!data) {
        // Fallback to latest available year
        const years = Object.keys(KNOWLEDGE_DATA.taxYears).sort().reverse();
        return {
            data: KNOWLEDGE_DATA.taxYears[years[0] as keyof typeof KNOWLEDGE_DATA.taxYears],
            actualYear: years[0],
            warning: `Tax year ${year} not found. Using ${years[0]} data.`
        };
    }
    return { data, actualYear: year, warning: null };
}

function calculateFromBrackets(amount: number, brackets: Array<{ min: number; max: number; rate: number; base: number }>): number {
    const bracket = brackets.find(b => amount >= b.min && amount <= b.max)
        || brackets[brackets.length - 1];
    return bracket.base + ((amount - (bracket.min > 0 ? bracket.min - 1 : 0)) * bracket.rate);
}

// ============================================================
// Personal Income Tax (PIT)
// ============================================================

export function calculatePIT(input: PITInput): CalculationResult {
    const year = input.year || '2026'; // Default to newest statutory year
    const { data: taxData, actualYear, warning: yearWarning } = getTaxYearData(year);
    const individual = (taxData as any).individual;

    if (!individual) {
        return errorResult('PIT', `No individual tax data for year ${actualYear}`);
    }

    const income = input.income;
    const age = input.age || 0;
    const medicalMembers = input.medicalMembers || 0;
    const pensionDeduction = input.pensionDeduction || 0;
    const donationsDeduction = input.donationsDeduction || 0;

    const steps: CalculationStep[] = [];
    const assumptions: string[] = [];
    const warnings: string[] = [];

    if (yearWarning) warnings.push(yearWarning);

    // Step 1: Determine taxable income after deductions
    let taxableIncome = income;

    // Pension/RA deduction (limited to 27.5% of income, max R350,000)
    let pensionAllowed = 0;
    if (pensionDeduction > 0) {
        const maxPension = Math.min(income * 0.275, 350_000);
        pensionAllowed = Math.min(pensionDeduction, maxPension);
        taxableIncome -= pensionAllowed;
        steps.push({
            description: 'Less: Pension/RA Deduction',
            amount: -pensionAllowed,
            formula: `min(${pensionDeduction.toLocaleString()}, 27.5% × ${income.toLocaleString()}, R350,000)`
        });
    }

    // Donations deduction (limited to 10% of taxable income)
    let donationsAllowed = 0;
    if (donationsDeduction > 0) {
        donationsAllowed = Math.min(donationsDeduction, taxableIncome * 0.10);
        taxableIncome -= donationsAllowed;
        steps.push({
            description: 'Less: Donations (Section 18A)',
            amount: -donationsAllowed,
            formula: `min(${donationsDeduction.toLocaleString()}, 10% × taxable income)`
        });
    }

    steps.unshift({
        description: 'Gross Income',
        amount: income
    });

    if (pensionAllowed > 0 || donationsAllowed > 0) {
        steps.push({
            description: 'Taxable Income',
            amount: taxableIncome
        });
    }

    // Step 2: Check threshold
    const thresholds = individual.thresholds;
    let applicableThreshold = thresholds.under65;
    let thresholdLabel = 'Under 65';
    if (age >= 75) {
        applicableThreshold = thresholds.over75;
        thresholdLabel = '75 and over';
    } else if (age >= 65) {
        applicableThreshold = thresholds.age65to75;
        thresholdLabel = '65 to 74';
    }

    if (taxableIncome <= applicableThreshold) {
        steps.push({
            description: `Below tax threshold (${thresholdLabel}: R${applicableThreshold.toLocaleString()})`,
            amount: 0
        });

        return {
            type: 'pit',
            inputs: { income, age: age || 'Not specified', year: actualYear, medicalMembers },
            steps,
            finalAmounts: { 'Net Tax Payable': 0 },
            assumptions: age === 0
                ? ['Age not specified — using under-65 threshold. Provide your age for accurate rebate calculation.']
                : [],
            warnings,
            sources: [`SARS PIT Tables ${actualYear}`],
            summary: `Your taxable income of R${taxableIncome.toLocaleString()} falls below the tax threshold of R${applicableThreshold.toLocaleString()} (${thresholdLabel}). **No tax is payable.**`
        };
    }

    // Step 3: Calculate gross tax from brackets
    const grossTax = calculateFromBrackets(taxableIncome, individual.brackets);
    steps.push({
        description: 'Gross Tax (from tax tables)',
        amount: grossTax,
        formula: `bracket base + (income − bracket min) × rate`
    });

    // Step 4: Apply rebates
    const rebates = individual.rebates;
    let totalRebate = rebates.primary;
    let rebateLabel = 'Primary Rebate';

    steps.push({
        description: 'Less: Primary Rebate',
        amount: -rebates.primary
    });

    if (age >= 65) {
        totalRebate += rebates.secondary;
        rebateLabel += ' + Secondary (65+)';
        steps.push({
            description: 'Less: Secondary Rebate (65+)',
            amount: -rebates.secondary
        });
    }

    if (age >= 75 && rebates.tertiary) {
        totalRebate += rebates.tertiary;
        rebateLabel += ' + Tertiary (75+)';
        steps.push({
            description: 'Less: Tertiary Rebate (75+)',
            amount: -rebates.tertiary
        });
    }

    const taxAfterRebates = Math.max(0, grossTax - totalRebate);

    // Step 5: Two-Pot Savings Withdrawal Taxation (taxed at marginal rate, no rebates applied to this specific component)
    let twoPotTax = 0;
    if (input.twoPotSavingsWithdrawal && input.twoPotSavingsWithdrawal > 0) {
        // Find current marginal rate for the total income
        const totalIncomeForRate = taxableIncome + input.twoPotSavingsWithdrawal;
        const bracket = individual.brackets.find((b: any) => totalIncomeForRate >= b.min && totalIncomeForRate <= b.max)
            || individual.brackets[individual.brackets.length - 1];

        twoPotTax = input.twoPotSavingsWithdrawal * bracket.rate;

        steps.push({
            description: 'Add: Tax on Two-Pot Savings Withdrawal',
            amount: twoPotTax,
            formula: `${input.twoPotSavingsWithdrawal.toLocaleString()} × ${(bracket.rate * 100).toFixed(0)}% (marginal rate)`
        });
    }

    // Step 6: Medical tax credits
    let medicalCredits = 0;
    const medCredits = individual.medicalCredits;
    if (medicalMembers > 0 && medCredits) {
        const mainCredit = medCredits.main * 12;
        let depCredits = 0;
        if (medicalMembers >= 2) {
            depCredits += medCredits.firstDependent * 12;
        }
        if (medicalMembers > 2) {
            depCredits += (medicalMembers - 2) * medCredits.additional * 12;
        }
        medicalCredits = mainCredit + depCredits;
        steps.push({
            description: `Less: Medical Tax Credits (${medicalMembers} member${medicalMembers > 1 ? 's' : ''})`,
            amount: -medicalCredits,
            formula: `R${medCredits.main}/mo main + R${medCredits.firstDependent}/mo 1st dep + R${medCredits.additional}/mo × ${Math.max(0, medicalMembers - 2)} additional`
        });
    }

    let netTax = Math.max(0, taxAfterRebates + twoPotTax - medicalCredits);

    // Step 7: R100 Rollover Rule
    let rolloverWarning = '';
    if (netTax > 0 && netTax < 100) {
        rolloverWarning = `Net tax payable (R${netTax.toFixed(2)}) is below R100 threshold. Carried over to next year.`;
        netTax = 0;
        steps.push({
            description: 'Rollover: Amount < R100 threshold',
            amount: 0,
            formula: 'R100 rollover rule applied'
        });
    }

    const monthlyTax = Math.round(netTax / 12);

    steps.push({
        description: 'Net Tax Payable',
        amount: netTax
    });
    steps.push({
        description: 'Monthly PAYE Equivalent',
        amount: monthlyTax
    });

    // Assumptions
    if (age === 0) {
        assumptions.push('Age not specified — using primary rebate only. Provide your age for secondary/tertiary rebates.');
    }
    if (medicalMembers === 0) {
        assumptions.push('No medical aid members specified. Medical tax credits not applied.');
    }
    if (pensionDeduction === 0) {
        assumptions.push('No pension/RA contributions specified. Pre-tax deductions not applied.');
    }
    if (input.twoPotSavingsWithdrawal && input.twoPotSavingsWithdrawal > 0) {
        assumptions.push('Two-Pot Savings Withdrawal taxed at marginal rate without rebates.');
    }
    if (rolloverWarning) {
        warnings.push(rolloverWarning);
    }

    const effectiveRate = taxableIncome > 0 ? ((netTax / taxableIncome) * 100).toFixed(1) : '0';

    return {
        type: 'pit',
        inputs: {
            income,
            age: age || 'Not specified',
            year: actualYear,
            medicalMembers: medicalMembers || 'None',
            pensionDeduction: pensionDeduction || 'None',
        },
        steps,
        finalAmounts: {
            'Net Tax Payable': netTax,
            'Monthly PAYE': monthlyTax,
            'Effective Tax Rate': parseFloat(effectiveRate),
        },
        assumptions,
        warnings,
        sources: [`SARS PIT Tables ${actualYear}`, 'Income Tax Act'],
        summary: `For a taxable income of **R${taxableIncome.toLocaleString()}** (${actualYear}), your estimated tax is **R${netTax.toLocaleString()}** (effective rate: ${effectiveRate}%). Monthly PAYE: **R${monthlyTax.toLocaleString()}**.`
    };
}

// ============================================================
// VAT
// ============================================================

export function calculateVAT(input: VATInput): CalculationResult {
    const vatRate = KNOWLEDGE_DATA.vat.rate; // 0.15
    const { amount, direction } = input;
    const steps: CalculationStep[] = [];

    let exclusive: number, inclusive: number, vatAmount: number;

    switch (direction) {
        case 'inclusive_to_exclusive':
            inclusive = amount;
            exclusive = Math.round((amount / (1 + vatRate)) * 100) / 100;
            vatAmount = Math.round((inclusive - exclusive) * 100) / 100;
            steps.push(
                { description: 'VAT-Inclusive Amount', amount: inclusive },
                { description: `VAT (${vatRate * 100}%)`, amount: vatAmount, formula: `${inclusive.toLocaleString()} ÷ ${1 + vatRate} = ${exclusive.toLocaleString()} excl.` },
                { description: 'VAT-Exclusive Amount', amount: exclusive }
            );
            break;

        case 'exclusive_to_inclusive':
            exclusive = amount;
            vatAmount = Math.round((amount * vatRate) * 100) / 100;
            inclusive = Math.round((amount + vatAmount) * 100) / 100;
            steps.push(
                { description: 'VAT-Exclusive Amount', amount: exclusive },
                { description: `VAT (${vatRate * 100}%)`, amount: vatAmount, formula: `${exclusive.toLocaleString()} × ${vatRate} = ${vatAmount.toLocaleString()}` },
                { description: 'VAT-Inclusive Amount', amount: inclusive }
            );
            break;

        case 'calculate_vat':
        default:
            exclusive = amount;
            vatAmount = Math.round((amount * vatRate) * 100) / 100;
            inclusive = Math.round((amount + vatAmount) * 100) / 100;
            steps.push(
                { description: 'Amount', amount: exclusive },
                { description: `VAT at ${vatRate * 100}%`, amount: vatAmount },
                { description: 'Total Including VAT', amount: inclusive }
            );
            break;
    }

    return {
        type: 'vat',
        inputs: { amount, direction },
        steps,
        finalAmounts: {
            'VAT-Exclusive': exclusive!,
            'VAT Amount': vatAmount!,
            'VAT-Inclusive': inclusive!,
        },
        assumptions: [`VAT rate: ${vatRate * 100}%`, 'Standard-rated supply assumed'],
        warnings: [],
        sources: ['Value-Added Tax Act'],
        summary: `VAT at ${vatRate * 100}%: Exclusive **R${exclusive!.toLocaleString()}** + VAT **R${vatAmount!.toLocaleString()}** = Inclusive **R${inclusive!.toLocaleString()}**.`
    };
}

// ============================================================
// Corporate Income Tax
// ============================================================

export function calculateCorporateTax(input: CorporateTaxInput): CalculationResult {
    const year = input.year || '2025';
    const { data: taxData, actualYear, warning: yearWarning } = getTaxYearData(year);
    const corporate = (taxData as any).corporate;

    if (!corporate) {
        return errorResult('corporate_tax', `No corporate tax data for year ${actualYear}`);
    }

    const { income, type } = input;
    const steps: CalculationStep[] = [];
    const warnings: string[] = [];
    if (yearWarning) warnings.push(yearWarning);

    let tax: number;

    if (type === 'sbc' && corporate.sbc) {
        tax = calculateFromBrackets(income, corporate.sbc);
        steps.push(
            { description: 'Taxable Income', amount: income },
            { description: 'SBC Tax (Progressive Scale)', amount: tax, formula: 'bracket base + (income − bracket min) × rate' }
        );
    } else {
        tax = Math.round(income * corporate.standard * 100) / 100;
        steps.push(
            { description: 'Taxable Income', amount: income },
            { description: `Corporate Tax at ${corporate.standard * 100}%`, amount: tax, formula: `${income.toLocaleString()} × ${corporate.standard * 100}%` }
        );
    }

    return {
        type: 'corporate_tax',
        inputs: { income, type, year: actualYear },
        steps,
        finalAmounts: { 'Corporate Tax Payable': tax },
        assumptions: type === 'sbc'
            ? ['Qualifying Small Business Corporation', 'Sole natural person shareholder', 'Turnover below R20 million']
            : ['Standard company rate applied'],
        warnings,
        sources: [`Income Tax Act - Corporate Rates ${actualYear}`],
        summary: `Corporate tax on **R${income.toLocaleString()}** (${type === 'sbc' ? 'SBC' : 'Standard'}, ${actualYear}): **R${tax.toLocaleString()}**.`
    };
}

// ============================================================
// Capital Gains Tax (CGT)
// ============================================================

export function calculateCGT(input: CGTInput): CalculationResult {
    const year = input.year || '2025';
    const cgt = KNOWLEDGE_DATA.cgt;
    const { gain, entityType, isPrimaryResidence, isSmallBusiness } = input;

    const steps: CalculationStep[] = [];
    let netGain = gain;

    steps.push({ description: 'Capital Gain', amount: gain });

    // Apply exclusions
    if (isPrimaryResidence) {
        const prExcl = Math.min(gain, cgt.primaryResidenceExclusion);
        netGain -= prExcl;
        steps.push({
            description: `Less: Primary Residence Exclusion (max R${cgt.primaryResidenceExclusion.toLocaleString()})`,
            amount: -prExcl
        });
    }

    if (isSmallBusiness && entityType === 'individual') {
        const sbExcl = Math.min(netGain, cgt.smallBusinessExclusion);
        netGain -= sbExcl;
        steps.push({
            description: `Less: Small Business Exclusion (max R${cgt.smallBusinessExclusion.toLocaleString()})`,
            amount: -sbExcl
        });
    }

    if (entityType === 'individual') {
        const annualExcl = Math.min(netGain, cgt.annualExclusion);
        netGain -= annualExcl;
        steps.push({
            description: `Less: Annual Exclusion (R${cgt.annualExclusion.toLocaleString()})`,
            amount: -annualExcl
        });
    }

    netGain = Math.max(0, netGain);

    // Apply inclusion rate
    const inclusionRate = cgt.inclusionRate[entityType as keyof typeof cgt.inclusionRate] || 0.40;
    const taxableGain = Math.round(netGain * inclusionRate * 100) / 100;

    steps.push({
        description: 'Net Capital Gain',
        amount: netGain
    });
    steps.push({
        description: `Taxable Capital Gain (${inclusionRate * 100}% inclusion)`,
        amount: taxableGain,
        formula: `R${netGain.toLocaleString()} × ${inclusionRate * 100}%`
    });

    // Estimate max effective tax rate
    let maxEffectiveRate: number;
    if (entityType === 'individual') {
        maxEffectiveRate = 0.45 * inclusionRate; // Max marginal rate × inclusion
    } else if (entityType === 'company') {
        maxEffectiveRate = 0.27 * inclusionRate;
    } else {
        maxEffectiveRate = 0.45 * inclusionRate; // Trusts at max marginal
    }
    const estimatedTax = Math.round(taxableGain * maxEffectiveRate * 100) / 100;

    steps.push({
        description: `Estimated CGT (at max effective rate of ${(maxEffectiveRate * 100).toFixed(1)}%)`,
        amount: estimatedTax,
        formula: `R${taxableGain.toLocaleString()} × ${(maxEffectiveRate * 100).toFixed(1)}%`
    });

    return {
        type: 'cgt',
        inputs: { gain, entityType, isPrimaryResidence, isSmallBusiness, year },
        steps,
        finalAmounts: {
            'Taxable Capital Gain': taxableGain,
            'Estimated CGT (Max Rate)': estimatedTax,
            'Max Effective Rate': parseFloat((maxEffectiveRate * 100).toFixed(1)),
        },
        assumptions: [
            entityType === 'individual'
                ? 'CGT added to taxable income — actual rate depends on total income (shown at max 45% marginal rate)'
                : `${entityType} rate applied`,
            ...(!isPrimaryResidence ? ['Primary residence exclusion NOT applied'] : []),
            ...(!isSmallBusiness ? ['Small business exclusion NOT applied'] : []),
        ],
        warnings: [],
        sources: ['Income Tax Act - Eighth Schedule'],
        summary: `Capital gain of **R${gain.toLocaleString()}** (${entityType}): Taxable portion **R${taxableGain.toLocaleString()}** (${inclusionRate * 100}% inclusion). Estimated max CGT: **R${estimatedTax.toLocaleString()}**.`
    };
}

// ============================================================
// Transfer Duty
// ============================================================

export function calculateTransferDuty(input: TransferDutyInput): CalculationResult {
    const year = input.year || '2025';
    const { data: taxData, actualYear, warning: yearWarning } = getTaxYearData(year);
    const property = (taxData as any).property;

    if (!property || !property.transferDuty) {
        return errorResult('transfer_duty', `No transfer duty data for year ${actualYear}`);
    }

    const { propertyValue } = input;
    const warnings: string[] = [];
    if (yearWarning) warnings.push(yearWarning);

    const duty = calculateFromBrackets(propertyValue, property.transferDuty);
    const steps: CalculationStep[] = [
        { description: 'Property Value', amount: propertyValue },
        { description: 'Transfer Duty (Sliding Scale)', amount: duty, formula: 'bracket base + (value − bracket min) × rate' }
    ];

    return {
        type: 'transfer_duty',
        inputs: { propertyValue, year: actualYear },
        steps,
        finalAmounts: { 'Transfer Duty Payable': duty },
        assumptions: [
            'Property acquired by natural person',
            'Not subject to VAT (seller is not a VAT vendor/developer)',
        ],
        warnings,
        sources: [`Transfer Duty Act ${actualYear}`],
        summary: duty > 0
            ? `Transfer duty on property valued at **R${propertyValue.toLocaleString()}** (${actualYear}): **R${duty.toLocaleString()}**.`
            : `Property valued at **R${propertyValue.toLocaleString()}** is **exempt** from transfer duty (below R1,100,000 threshold).`
    };
}

// ============================================================
// Tax Reference Number Validator
// ============================================================

export function validateTaxRefNumber(number: string): { valid: boolean; formatted: string; message: string } {
    const cleaned = number.replace(/\D/g, '');

    if (cleaned.length !== 10) {
        return {
            valid: false,
            formatted: cleaned,
            message: `Tax reference number must be exactly 10 digits. You provided ${cleaned.length} digits.`
        };
    }

    // SARS tax ref numbers start with 0, 1, 2, 3, or 9
    const validPrefixes = ['0', '1', '2', '3', '9'];
    if (!validPrefixes.includes(cleaned[0])) {
        return {
            valid: false,
            formatted: cleaned,
            message: `Tax reference numbers typically start with 0, 1, 2, 3, or 9. "${cleaned[0]}" is unusual.`
        };
    }

    // Format as XXX-XXX-XXXX
    const formatted = `${cleaned.slice(0, 3)}-${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
    return {
        valid: true,
        formatted,
        message: `Valid 10-digit tax reference number: ${formatted}`
    };
}

// ============================================================
// UIF & SDL
// ============================================================

export function calculateUIF(remuneration: number): { monthly: number; annual: number; capped: boolean } {
    const monthlyRemun = remuneration / 12;
    const UIF_CAP_MONTHLY = 17712; // Statutory cap as of 2025/2026
    const cappedRemun = Math.min(monthlyRemun, UIF_CAP_MONTHLY);

    const monthlyUIF = Math.round(cappedRemun * 0.01 * 100) / 100;
    return {
        monthly: monthlyUIF,
        annual: monthlyUIF * 12,
        capped: monthlyRemun > UIF_CAP_MONTHLY
    };
}

export function calculateSDL(annualPayroll: number): { annual: number; exempt: boolean } {
    const SDL_THRESHOLD = 500_000;
    if (annualPayroll < SDL_THRESHOLD) {
        return { annual: 0, exempt: true };
    }
    return {
        annual: Math.round(annualPayroll * 0.01 * 100) / 100,
        exempt: false
    };
}

// ============================================================
// Helper
// ============================================================

function errorResult(type: string, message: string): CalculationResult {
    return {
        type,
        inputs: {},
        steps: [],
        finalAmounts: {},
        assumptions: [],
        warnings: [message],
        sources: [],
        summary: `Error: ${message}`
    };
}
