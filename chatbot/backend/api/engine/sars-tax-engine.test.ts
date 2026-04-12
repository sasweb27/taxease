import {
    calculatePIT, calculateVAT, calculateCorporateTax,
    calculateCGT, calculateTransferDuty, validateTaxRefNumber
} from './sars-tax-engine';

// ============================================================
// Personal Income Tax (PIT)
// ============================================================

describe('calculatePIT', () => {
    test('R237,100 income (2025) — at threshold boundary, should have minimal tax', () => {
        const result = calculatePIT({ income: 237100, year: '2025' });
        // Tax: 237100 × 18% = 42678, minus primary rebate 17235 = 25443
        expect(result.finalAmounts['Net Tax Payable']).toBe(25443);
    });

    test('R95,750 income (2025) — below threshold, no tax', () => {
        const result = calculatePIT({ income: 95750, year: '2025' });
        expect(result.finalAmounts['Net Tax Payable']).toBe(0);
    });

    test('R500,000 income (2025) — mid bracket', () => {
        const result = calculatePIT({ income: 500000, year: '2025' });
        // Bracket: 370501-512800, base 77362, rate 31%
        // Tax: 77362 + (500000 - 370500) * 0.31 = 77362 + 40145 = 117507
        // After primary rebate (17235): 100272
        expect(result.finalAmounts['Net Tax Payable']).toBe(100272);
    });

    test('R1,000,000 income, age 67 — secondary rebate applied', () => {
        const result = calculatePIT({ income: 1000000, year: '2025', age: 67 });
        // Bracket: 857901-1817000, base 251258, rate 41%
        // Tax: 251258 + (1000000 - 857900) * 0.41 = 251258 + 58261 = 309519
        // After primary (17235) + secondary (9444): 282840
        expect(result.finalAmounts['Net Tax Payable']).toBe(282840);
    });

    test('R1,000,000 income, age 76 — tertiary rebate applied', () => {
        const result = calculatePIT({ income: 1000000, year: '2025', age: 76 });
        // Same gross: 309519
        // After primary (17235) + secondary (9444) + tertiary (3145): 279695
        expect(result.finalAmounts['Net Tax Payable']).toBe(279695);
    });

    test('medical credits applied for 3 members', () => {
        const result = calculatePIT({ income: 500000, year: '2025', medicalMembers: 3 });
        // Med credits: main 364*12=4368, 1st dep 364*12=4368, 1 additional 246*12=2952 = 11688
        // Tax without medical: 100272
        // After medical: 100272 - 11688 = 88584
        expect(result.finalAmounts['Net Tax Payable']).toBe(88584);
    });

    test('calculates monthly PAYE', () => {
        const result = calculatePIT({ income: 500000, year: '2025' });
        expect(result.finalAmounts['Monthly PAYE']).toBe(Math.round(100272 / 12));
    });

    test('calculates effective tax rate', () => {
        const result = calculatePIT({ income: 500000, year: '2025' });
        expect(result.finalAmounts['Effective Tax Rate']).toBeCloseTo(20.1, 0);
    });

    test('below threshold for age 65+', () => {
        const result = calculatePIT({ income: 148000, year: '2025', age: 67 });
        expect(result.finalAmounts['Net Tax Payable']).toBe(0);
    });

    test('below threshold for age 75+', () => {
        const result = calculatePIT({ income: 165000, year: '2025', age: 76 });
        expect(result.finalAmounts['Net Tax Payable']).toBe(0);
    });

    test('pension deduction reduces taxable income', () => {
        const result = calculatePIT({ income: 500000, year: '2025', pensionDeduction: 50000 });
        // Taxable: 500000 - 50000 = 450000
        // Bracket: 370501-512800, base 77362, rate 31%
        // Tax: 77362 + (450000 - 370500) * 0.31 = 77362 + 24645 = 102007
        // After primary rebate: 102007 - 17235 = 84772
        expect(result.finalAmounts['Net Tax Payable']).toBe(84772);
    });

    test('uses 2024 tax tables correctly', () => {
        const result = calculatePIT({ income: 500000, year: '2024' });
        // 2024 bracket: 488701-641400, base 115762, rate 36%
        // Tax: 115762 + (500000 - 488700) * 0.36 = 115762 + 4068 = 119830
        // After primary rebate (16425): 103405
        expect(result.finalAmounts['Net Tax Payable']).toBe(103405);
    });

    test('2026 provisional data works', () => {
        const result = calculatePIT({ income: 500000, year: '2026' });
        // Should match 2025 values since 2026 is provisional mirror
        expect(result.finalAmounts['Net Tax Payable']).toBe(100272);
        // Note: Provisional warnings are applied at the orchestrator layer, not the engine
    });

    test('adds assumptions when age not specified', () => {
        const result = calculatePIT({ income: 500000, year: '2025' });
        expect(result.assumptions.some(a => a.includes('Age not specified'))).toBe(true);
    });
});

// ============================================================
// VAT
// ============================================================

describe('calculateVAT', () => {
    test('inclusive to exclusive: R1,150 → R1,000 + R150', () => {
        const result = calculateVAT({ amount: 1150, direction: 'inclusive_to_exclusive' });
        expect(result.finalAmounts['VAT-Exclusive']).toBe(1000);
        expect(result.finalAmounts['VAT Amount']).toBe(150);
        expect(result.finalAmounts['VAT-Inclusive']).toBe(1150);
    });

    test('exclusive to inclusive: R1,000 → R1,150', () => {
        const result = calculateVAT({ amount: 1000, direction: 'exclusive_to_inclusive' });
        expect(result.finalAmounts['VAT-Inclusive']).toBe(1150);
        expect(result.finalAmounts['VAT Amount']).toBe(150);
    });

    test('calculate VAT on amount', () => {
        const result = calculateVAT({ amount: 10000, direction: 'calculate_vat' });
        expect(result.finalAmounts['VAT Amount']).toBe(1500);
        expect(result.finalAmounts['VAT-Inclusive']).toBe(11500);
    });
});

// ============================================================
// Transfer Duty
// ============================================================

describe('calculateTransferDuty', () => {
    test('R1,000,000 — exempt (below R1.1M)', () => {
        const result = calculateTransferDuty({ propertyValue: 1000000, year: '2025' });
        expect(result.finalAmounts['Transfer Duty Payable']).toBe(0);
    });

    test('R1,100,000 — exempt (equal to threshold)', () => {
        const result = calculateTransferDuty({ propertyValue: 1100000, year: '2025' });
        expect(result.finalAmounts['Transfer Duty Payable']).toBe(0);
    });

    test('R2,000,000 — sliding scale', () => {
        const result = calculateTransferDuty({ propertyValue: 2000000, year: '2025' });
        // Bracket: 1512501-2117500, base 12375, rate 6%
        // Duty: 12375 + (2000000 - 1512500) * 0.06 = 12375 + 29250 = 41625
        expect(result.finalAmounts['Transfer Duty Payable']).toBe(41625);
    });

    test('R5,000,000 — higher bracket', () => {
        const result = calculateTransferDuty({ propertyValue: 5000000, year: '2025' });
        // Bracket: 2722501-12100000, base 97075, rate 11%
        // Duty: 97075 + (5000000 - 2722500) * 0.11 = 97075 + 250525 = 347600
        expect(result.finalAmounts['Transfer Duty Payable']).toBe(347600);
    });
});

// ============================================================
// Corporate Tax
// ============================================================

describe('calculateCorporateTax', () => {
    test('standard rate: 27% on R1,000,000', () => {
        const result = calculateCorporateTax({ income: 1000000, type: 'standard', year: '2025' });
        expect(result.finalAmounts['Corporate Tax Payable']).toBe(270000);
    });

    test('SBC: R95,750 — zero bracket', () => {
        const result = calculateCorporateTax({ income: 95750, type: 'sbc', year: '2025' });
        expect(result.finalAmounts['Corporate Tax Payable']).toBe(0);
    });

    test('SBC: R500,000 — progressive', () => {
        const result = calculateCorporateTax({ income: 500000, type: 'sbc', year: '2025' });
        // Bracket: 365001-550000, base 18848, rate 21%
        // Tax: 18848 + (500000 - 365000) * 0.21 = 18848 + 28350 = 47198
        expect(result.finalAmounts['Corporate Tax Payable']).toBe(47198);
    });
});

// ============================================================
// Capital Gains Tax
// ============================================================

describe('calculateCGT', () => {
    test('individual: R200,000 gain, no exclusions', () => {
        const result = calculateCGT({ gain: 200000, entityType: 'individual' });
        // Net gain: 200000 - 40000 (annual) = 160000
        // Taxable: 160000 × 40% = 64000
        // Max tax: 64000 × 45% = 28800
        expect(result.finalAmounts['Taxable Capital Gain']).toBe(64000);
    });

    test('individual: primary residence exclusion', () => {
        const result = calculateCGT({ gain: 1000000, entityType: 'individual', isPrimaryResidence: true });
        // Net gain: 1000000 - 1000000 (PR excl capped at gain) = 0
        // Then annual exclusion doesn't matter — already 0
        expect(result.finalAmounts['Taxable Capital Gain']).toBe(0);
    });

    test('company: 80% inclusion rate', () => {
        const result = calculateCGT({ gain: 500000, entityType: 'company' });
        // No annual exclusion for companies
        // Taxable: 500000 × 80% = 400000
        expect(result.finalAmounts['Taxable Capital Gain']).toBe(400000);
    });
});

// ============================================================
// Tax Reference Number Validation
// ============================================================

describe('validateTaxRefNumber', () => {
    test('valid 10-digit number', () => {
        const result = validateTaxRefNumber('0123456789');
        expect(result.valid).toBe(true);
        expect(result.formatted).toBe('012-345-6789');
    });

    test('rejects 9-digit number', () => {
        const result = validateTaxRefNumber('012345678');
        expect(result.valid).toBe(false);
    });

    test('rejects 11-digit number', () => {
        const result = validateTaxRefNumber('01234567890');
        expect(result.valid).toBe(false);
    });

    test('warns about unusual prefix', () => {
        const result = validateTaxRefNumber('5123456789');
        expect(result.valid).toBe(false);
    });
});
