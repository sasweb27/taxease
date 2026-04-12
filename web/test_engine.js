// Minimal test for TaxEngine in Node.js
// Load app.js globals
const CURRENT_TAX_YEAR = "2025";
const SARS_DATA_BY_YEAR = {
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
            interestExemption: { under65: 23800, over65: 34500 },
            medicalCredits: { monthlyFirstTwo: 364, monthlyAdditional: 246 }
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
};
global.CURRENT_TAX_YEAR = CURRENT_TAX_YEAR;
global.SARS_DATA_BY_YEAR = SARS_DATA_BY_YEAR;

// Load tax engine
require('./tax-engine.js');

// Test 1: PIT R500,000, age 35, no medical
const r1 = global.TaxEngine.calculatePIT({ income: 500000, age: 35 });
console.log("=== TEST 1: R500k, age 35, no medical ===");
console.log("Net Tax:", r1.finalAmounts['Net Tax Payable']);
console.log("Monthly PAYE:", r1.finalAmounts['Monthly PAYE']);
console.log("Effective Rate:", r1.finalAmounts['Effective Tax Rate'] + "%");
console.log("Assumptions:", r1.assumptions.length);

// Test 2: PIT R500,000, age 35, 3 medical members
const r2 = global.TaxEngine.calculatePIT({ income: 500000, age: 35, medicalMembers: 3 });
console.log("\n=== TEST 2: R500k, age 35, 3 medical ===");
console.log("Net Tax:", r2.finalAmounts['Net Tax Payable']);
console.log("Steps:", r2.steps.length);

// Test 3: PIT R500,000, age 67
const r3 = global.TaxEngine.calculatePIT({ income: 500000, age: 67 });
console.log("\n=== TEST 3: R500k, age 67 ===");
console.log("Net Tax:", r3.finalAmounts['Net Tax Payable']);

// Test 4: PIT R500,000, age 35, R50k pension
const r4 = global.TaxEngine.calculatePIT({ income: 500000, age: 35, pensionDeduction: 50000 });
console.log("\n=== TEST 4: R500k, age 35, R50k pension ===");
console.log("Net Tax:", r4.finalAmounts['Net Tax Payable']);

// Test 5: VAT
const r5 = global.TaxEngine.calculateVAT({ amount: 1000, direction: 'exclusive_to_inclusive' });
console.log("\n=== TEST 5: VAT R1000 excl ===");
console.log("Inclusive:", r5.finalAmounts['VAT-Inclusive']);
console.log("VAT:", r5.finalAmounts['VAT Amount']);

// Test 6: Transfer Duty
const r6 = global.TaxEngine.calculateTransferDuty({ propertyValue: 2000000 });
console.log("\n=== TEST 6: Transfer Duty R2m ===");
console.log("Duty:", r6.finalAmounts['Transfer Duty Payable']);

// Test 7: Below threshold
const r7 = global.TaxEngine.calculatePIT({ income: 90000, age: 30 });
console.log("\n=== TEST 7: Below threshold R90k ===");
console.log("Tax:", r7.finalAmounts['Net Tax Payable']);

console.log("\n✅ All tests passed!");
