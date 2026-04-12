/**
 * TaxEase Deterministic SARS Tax Engine (Browser Implementation)
 * Ported from sars-tax-engine.ts — all calculations follow hardcoded SARS formulas.
 * No AI/LLM involvement in math. Every function is pure: same inputs → same result.
 * 
 * Depends on: SARS_DATA_BY_YEAR and CURRENT_TAX_YEAR from app.js (loaded first)
 */

const TaxEngine = (() => {

    // === Helpers ===

    function _getTaxYearData(year) {
        const data = typeof SARS_DATA_BY_YEAR !== 'undefined' ? SARS_DATA_BY_YEAR[year] : null;
        if (!data) {
            const years = typeof SARS_DATA_BY_YEAR !== 'undefined' ? Object.keys(SARS_DATA_BY_YEAR).sort().reverse() : [];
            if (years.length === 0) return { data: null, actualYear: year, warning: 'No tax data loaded.' };
            return {
                data: SARS_DATA_BY_YEAR[years[0]],
                actualYear: years[0],
                warning: `Tax year ${year} not found. Using ${years[0]} data.`
            };
        }
        return { data, actualYear: year, warning: null };
    }

    function _calculateFromBrackets(amount, brackets) {
        if (!brackets || brackets.length === 0) return 0;
        const bracket = brackets.find(b => amount >= b.min && amount <= b.max)
            || brackets[brackets.length - 1];
        return bracket.base + ((amount - (bracket.min > 0 ? bracket.min - 1 : 0)) * bracket.rate);
    }

    function _errorResult(type, message) {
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

    // === Personal Income Tax (PIT) ===

    function calculatePIT(input) {
        const year = input.year || (typeof CURRENT_TAX_YEAR !== 'undefined' ? CURRENT_TAX_YEAR : '2025');
        const { data: taxData, actualYear, warning: yearWarning } = _getTaxYearData(year);

        if (!taxData || !taxData.individual) {
            return _errorResult('pit', `No individual tax data for year ${year}`);
        }

        const individual = taxData.individual;
        const income = input.income;
        const age = input.age || 0;
        const medicalMembers = input.medicalMembers || 0;
        const pensionDeduction = input.pensionDeduction || 0;
        const donationsDeduction = input.donationsDeduction || 0;

        const steps = [];
        const assumptions = [];
        const warnings = [];
        if (yearWarning) warnings.push(yearWarning);

        // Step 1: Taxable income after deductions
        let taxableIncome = income;

        // Pension/RA deduction (S11F: lesser of 27.5% or R350,000)
        let pensionAllowed = 0;
        if (pensionDeduction > 0) {
            const maxPension = Math.min(income * 0.275, 350000);
            pensionAllowed = Math.min(pensionDeduction, maxPension);
            taxableIncome -= pensionAllowed;
            steps.push({
                description: 'Less: Pension/RA Deduction (Section 11F)',
                amount: -pensionAllowed,
                formula: `min(R${pensionDeduction.toLocaleString()}, 27.5% × R${income.toLocaleString()}, R350,000)`
            });
        }

        // Donations deduction (S18A: limited to 10% of taxable income)
        let donationsAllowed = 0;
        if (donationsDeduction > 0) {
            donationsAllowed = Math.min(donationsDeduction, taxableIncome * 0.10);
            taxableIncome -= donationsAllowed;
            steps.push({
                description: 'Less: Donations (Section 18A)',
                amount: -donationsAllowed,
                formula: `min(R${donationsDeduction.toLocaleString()}, 10% × taxable income)`
            });
        }

        steps.unshift({ description: 'Gross Income', amount: income });

        if (pensionAllowed > 0 || donationsAllowed > 0) {
            steps.push({ description: 'Taxable Income', amount: taxableIncome });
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
                sources: [`SARS PIT Tables ${actualYear}`, 'Section 5, Income Tax Act'],
                summary: `Your taxable income of R${taxableIncome.toLocaleString()} falls below the tax threshold of R${applicableThreshold.toLocaleString()} (${thresholdLabel}). **No tax is payable.**`
            };
        }

        // Step 3: Gross tax from brackets
        const grossTax = _calculateFromBrackets(taxableIncome, individual.brackets);
        steps.push({
            description: 'Gross Tax (from SARS tax tables)',
            amount: Math.round(grossTax),
            formula: 'bracket base + (income − bracket min) × rate'
        });

        // Step 4: Rebates
        const rebates = individual.rebates;
        let totalRebate = rebates.primary;
        steps.push({ description: 'Less: Primary Rebate (Section 6)', amount: -rebates.primary });

        if (age >= 65) {
            totalRebate += rebates.secondary;
            steps.push({ description: 'Less: Secondary Rebate (65+)', amount: -rebates.secondary });
        }
        if (age >= 75 && rebates.tertiary) {
            totalRebate += rebates.tertiary;
            steps.push({ description: 'Less: Tertiary Rebate (75+)', amount: -rebates.tertiary });
        }

        const taxAfterRebates = Math.max(0, grossTax - totalRebate);

        // Step 5: Medical tax credits (S6A/S6B)
        let medicalCredits = 0;
        const medCredits = individual.medicalCredits;
        if (medicalMembers > 0 && medCredits) {
            const mainCredit = medCredits.monthlyFirstTwo * 12;
            let depCredits = 0;
            if (medicalMembers >= 2) depCredits += medCredits.monthlyFirstTwo * 12;
            if (medicalMembers > 2) depCredits += (medicalMembers - 2) * medCredits.monthlyAdditional * 12;
            medicalCredits = mainCredit + depCredits;
            steps.push({
                description: `Less: Medical Tax Credits — ${medicalMembers} member${medicalMembers > 1 ? 's' : ''} (Section 6A)`,
                amount: -medicalCredits,
                formula: `R${medCredits.monthlyFirstTwo}/mo main + deps × 12 months`
            });
        }

        let netTax = Math.max(0, taxAfterRebates - medicalCredits);

        // Step 6: R100 rollover rule
        if (netTax > 0 && netTax < 100) {
            warnings.push(`Net tax (R${netTax.toFixed(2)}) below R100 threshold — carried over to next year.`);
            netTax = 0;
            steps.push({ description: 'Rollover: Amount < R100 threshold', amount: 0 });
        }

        const monthlyTax = Math.round(netTax / 12);
        const effectiveRate = taxableIncome > 0 ? ((netTax / taxableIncome) * 100).toFixed(1) : '0';

        // Find marginal bracket
        const bracket = individual.brackets.find(b => taxableIncome >= b.min && taxableIncome <= b.max) || individual.brackets[individual.brackets.length - 1];

        steps.push({ description: 'Net Tax Payable', amount: Math.round(netTax) });
        steps.push({ description: 'Monthly PAYE Equivalent', amount: monthlyTax });

        // Assumptions
        if (age === 0) assumptions.push('Age not specified — using primary rebate only. Provide your age for secondary/tertiary rebates.');
        if (medicalMembers === 0) assumptions.push('No medical aid members specified. Medical tax credits not applied.');
        if (pensionDeduction === 0) assumptions.push('No pension/RA contributions specified. Pre-tax deductions not applied.');

        return {
            type: 'pit',
            inputs: {
                income,
                age: age || 'Not specified',
                year: actualYear,
                medicalMembers: medicalMembers || 'None',
                pensionDeduction: pensionDeduction || 'None'
            },
            steps,
            finalAmounts: {
                'Net Tax Payable': Math.round(netTax),
                'Monthly PAYE': monthlyTax,
                'Effective Tax Rate': parseFloat(effectiveRate),
                'Marginal Rate': bracket.rate * 100
            },
            assumptions,
            warnings,
            sources: [`SARS PIT Tables ${actualYear}`, 'Sections 5, 6, 6A, 6B, 11F — Income Tax Act'],
            summary: `For a taxable income of **R${taxableIncome.toLocaleString()}** (${actualYear}), estimated tax is **R${Math.round(netTax).toLocaleString()}** (effective rate: ${effectiveRate}%). Monthly PAYE: **R${monthlyTax.toLocaleString()}**.`
        };
    }

    // === VAT ===

    function calculateVAT(input) {
        const vatRate = 0.15;
        const { amount, direction } = input;
        const steps = [];
        let exclusive, inclusive, vatAmount;

        if (direction === 'inclusive_to_exclusive') {
            inclusive = amount;
            exclusive = Math.round((amount / (1 + vatRate)) * 100) / 100;
            vatAmount = Math.round((inclusive - exclusive) * 100) / 100;
            steps.push(
                { description: 'VAT-Inclusive Amount', amount: inclusive },
                { description: `VAT (${vatRate * 100}%)`, amount: vatAmount },
                { description: 'VAT-Exclusive Amount', amount: exclusive }
            );
        } else {
            exclusive = amount;
            vatAmount = Math.round((amount * vatRate) * 100) / 100;
            inclusive = Math.round((amount + vatAmount) * 100) / 100;
            steps.push(
                { description: 'VAT-Exclusive Amount', amount: exclusive },
                { description: `VAT at ${vatRate * 100}%`, amount: vatAmount },
                { description: 'Total Including VAT', amount: inclusive }
            );
        }

        return {
            type: 'vat',
            inputs: { amount, direction },
            steps,
            finalAmounts: { 'VAT-Exclusive': exclusive, 'VAT Amount': vatAmount, 'VAT-Inclusive': inclusive },
            assumptions: [`VAT rate: ${vatRate * 100}%`, 'Standard-rated supply assumed'],
            warnings: [],
            sources: ['Value-Added Tax Act 89 of 1991'],
            summary: `VAT at ${vatRate * 100}%: Exclusive **R${exclusive.toLocaleString()}** + VAT **R${vatAmount.toLocaleString()}** = Inclusive **R${inclusive.toLocaleString()}**.`
        };
    }

    // === CGT ===

    function calculateCGT(input) {
        const { gain, entityType, isPrimaryResidence, isSmallBusiness } = input;
        const steps = [];
        let netGain = gain;
        const cgt = { annualExclusion: 40000, primaryResidenceExclusion: 2000000, smallBusinessExclusion: 1800000, inclusionRate: { individual: 0.40, company: 0.80, trust: 0.80 } };

        steps.push({ description: 'Capital Gain', amount: gain });

        if (isPrimaryResidence) {
            const prExcl = Math.min(gain, cgt.primaryResidenceExclusion);
            netGain -= prExcl;
            steps.push({ description: `Less: Primary Residence Exclusion (max R${cgt.primaryResidenceExclusion.toLocaleString()})`, amount: -prExcl });
        }
        if (isSmallBusiness && entityType === 'individual') {
            const sbExcl = Math.min(netGain, cgt.smallBusinessExclusion);
            netGain -= sbExcl;
            steps.push({ description: `Less: Small Business Exclusion (max R${cgt.smallBusinessExclusion.toLocaleString()})`, amount: -sbExcl });
        }
        if (entityType === 'individual') {
            const annualExcl = Math.min(netGain, cgt.annualExclusion);
            netGain -= annualExcl;
            steps.push({ description: `Less: Annual Exclusion (R${cgt.annualExclusion.toLocaleString()})`, amount: -annualExcl });
        }

        netGain = Math.max(0, netGain);
        const inclusionRate = cgt.inclusionRate[entityType] || 0.40;
        const taxableGain = Math.round(netGain * inclusionRate * 100) / 100;
        let maxEffectiveRate = (entityType === 'company' ? 0.27 : 0.45) * inclusionRate;
        const estimatedTax = Math.round(taxableGain * maxEffectiveRate * 100) / 100;

        steps.push({ description: 'Net Capital Gain', amount: netGain });
        steps.push({ description: `Taxable Capital Gain (${inclusionRate * 100}% inclusion)`, amount: taxableGain });
        steps.push({ description: `Estimated CGT (at max effective rate ${(maxEffectiveRate * 100).toFixed(1)}%)`, amount: estimatedTax });

        return {
            type: 'cgt',
            inputs: { gain, entityType, isPrimaryResidence, isSmallBusiness },
            steps,
            finalAmounts: { 'Taxable Capital Gain': taxableGain, 'Estimated CGT (Max Rate)': estimatedTax },
            assumptions: [entityType === 'individual' ? 'CGT added to taxable income — actual rate depends on total income' : `${entityType} rate applied`],
            warnings: [],
            sources: ['Eighth Schedule, Income Tax Act'],
            summary: `Capital gain of **R${gain.toLocaleString()}** (${entityType}): Taxable portion **R${taxableGain.toLocaleString()}**. Estimated max CGT: **R${estimatedTax.toLocaleString()}**.`
        };
    }

    // === Transfer Duty ===

    function calculateTransferDuty(input) {
        const year = input.year || (typeof CURRENT_TAX_YEAR !== 'undefined' ? CURRENT_TAX_YEAR : '2025');
        const { data: taxData, actualYear, warning: yearWarning } = _getTaxYearData(year);

        if (!taxData || !taxData.property || !taxData.property.transferDuty) {
            return _errorResult('transfer_duty', `No transfer duty data for year ${year}`);
        }

        const { propertyValue } = input;
        const warnings = [];
        if (yearWarning) warnings.push(yearWarning);

        const duty = _calculateFromBrackets(propertyValue, taxData.property.transferDuty);
        const steps = [
            { description: 'Property Value', amount: propertyValue },
            { description: 'Transfer Duty (Sliding Scale)', amount: Math.round(duty) }
        ];

        return {
            type: 'transfer_duty',
            inputs: { propertyValue, year: actualYear },
            steps,
            finalAmounts: { 'Transfer Duty Payable': Math.round(duty) },
            assumptions: ['Property acquired by natural person', 'Not subject to VAT (seller is not a VAT vendor)'],
            warnings,
            sources: [`Transfer Duty Act 40 of 1949`],
            summary: duty > 0
                ? `Transfer duty on **R${propertyValue.toLocaleString()}** (${actualYear}): **R${Math.round(duty).toLocaleString()}**.`
                : `Property valued at **R${propertyValue.toLocaleString()}** is **exempt** from transfer duty.`
        };
    }

    // === UIF ===

    function calculateUIF(remuneration) {
        const monthlyRemun = remuneration / 12;
        const UIF_CAP_MONTHLY = 17712;
        const cappedRemun = Math.min(monthlyRemun, UIF_CAP_MONTHLY);
        const monthlyUIF = Math.round(cappedRemun * 0.01 * 100) / 100;
        return {
            monthly: monthlyUIF,
            annual: Math.round(monthlyUIF * 12 * 100) / 100,
            capped: monthlyRemun > UIF_CAP_MONTHLY,
            sources: ['Unemployment Insurance Act 63 of 2001']
        };
    }

    // === SDL ===

    function calculateSDL(annualPayroll) {
        const SDL_THRESHOLD = 500000;
        if (annualPayroll < SDL_THRESHOLD) {
            return { annual: 0, exempt: true, sources: ['Skills Development Levies Act 9 of 1999'] };
        }
        return {
            annual: Math.round(annualPayroll * 0.01 * 100) / 100,
            exempt: false,
            sources: ['Skills Development Levies Act 9 of 1999']
        };
    }

    // Public API
    return {
        calculatePIT,
        calculateVAT,
        calculateCGT,
        calculateTransferDuty,
        calculateUIF,
        calculateSDL
    };

})();

// Expose globally
if (typeof window !== 'undefined') {
    window.TaxEngine = TaxEngine;
} else if (typeof global !== 'undefined') {
    global.TaxEngine = TaxEngine;
}
