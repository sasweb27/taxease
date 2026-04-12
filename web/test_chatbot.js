// =========================================================================
// TAXEASE CHATBOT COMPREHENSIVE TEST SUITE
// Validates AmountParser logic, Intent Classification, and Methodical Responses
// =========================================================================

const fs = require('fs');
const assert = require('assert');
const path = require('path');

console.log("Loading TaxEase core dependencies...");

// Mock window and global objects required by browser scripts
global.window = global;
global.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };

// 1. Load Data
const appJsPath = path.join(__dirname, 'app.js');
const appJsContent = fs.readFileSync(appJsPath, 'utf8');

// The SARS_DATA_BY_YEAR is an object from line 312 down to approx line 428
const startIndex = appJsContent.indexOf('const SARS_DATA_BY_YEAR = {');
if (startIndex !== -1) {
    // Find where the object ends by looking for the next major block
    const endIndex = appJsContent.indexOf('// ==========================================\n// CORE CALCULATION ENGINE', startIndex);
    if (endIndex !== -1) {
        let dataCode = appJsContent.substring(startIndex, endIndex);
        // Clean up code to be properly executable
        dataCode = dataCode.replace(/const SARS_DATA_BY_YEAR = /, 'global.SARS_DATA_BY_YEAR = ');
        eval(dataCode);
        global.CURRENT_TAX_YEAR = '2025'; // Default mock
    } else {
        console.error("Could not find end of SARS_DATA_BY_YEAR block");
        process.exit(1);
    }
} else {
    console.error("Could not find start of SARS_DATA_BY_YEAR block");
    process.exit(1);
}

// 2. Load StatutoryMap
const statMapPath = path.join(__dirname, 'statutory-map.js');
eval(fs.readFileSync(statMapPath, 'utf8'));

// 3. Load TaxEngine
const taxEnginePath = path.join(__dirname, 'tax-engine.js');
eval(fs.readFileSync(taxEnginePath, 'utf8'));

// 4. Load TaxAdvisor (The script we are testing)
const taxAdvisorPath = path.join(__dirname, 'tax-advisor.js');
const taxAdvisorContent = fs.readFileSync(taxAdvisorPath, 'utf8');

// Quick mock for indexKnowledgeBase if it's called in tax-advisor.js at top level
global.indexKnowledgeBase = () => {};
global.getTaxFromBrackets = (amount, brackets) => {
    let tax = 0;
    for (const b of brackets) {
        if (amount > b.min) {
            tax += (Math.min(amount, b.max) - b.min) * b.rate;
        }
    }
    return tax;
};
global.getTaxDataForYear = (year) => global.SARS_DATA_BY_YEAR[year] || null;

// tax-advisor.js accesses global 'data' variable for current year's rates
global.data = global.SARS_DATA_BY_YEAR[global.CURRENT_TAX_YEAR];

// Evaluate TaxAdvisor
// First patch a global for StatutoryMap needed by tax-advisor.js
global.StatutoryMap = StatutoryMap;
eval(taxAdvisorContent);
if (typeof TaxAdvisor !== 'undefined') {
    global.TaxAdvisor = TaxAdvisor;
}

let passedCount = 0;
let failedCount = 0;

function runTest(testName, testFn) {
    try {
        testFn();
        passedCount++;
        // Use standard checkmark
        console.log(`✅ [PASS] ${testName}`);
    } catch (e) {
        failedCount++;
        // Use standard cross
        console.log(`❌ [FAIL] ${testName}`);
        console.error(`   Expected:`, e.expected);
        console.error(`   Received:`, e.actual);
        console.error(`   Message: ${e.message}`);
    }
}

console.log("\n==================================================");
console.log("SECTION 1: AmountParser Utility Validation");
console.log("==================================================");

// 1.1 Colloquial Tests
runTest("AmountParser handles 'half a million'", () => assert.strictEqual(AmountParser.normalize("half a million"), 500000));
runTest("AmountParser handles 'a quarter mil'", () => assert.strictEqual(AmountParser.normalize("a quarter mil"), 250000));
runTest("AmountParser handles 'three quarters of a million'", () => assert.strictEqual(AmountParser.normalize("three quarters of a million"), 750000));

// 1.2 Shorthand Tests
runTest("AmountParser handles 'R500k'", () => assert.strictEqual(AmountParser.normalize("r500k"), 500000));
runTest("AmountParser handles 'R 500k'", () => assert.strictEqual(AmountParser.normalize("R 500k"), 500000));
runTest("AmountParser handles 'R1.2m'", () => assert.strictEqual(AmountParser.normalize("r1.2m"), 1200000));
runTest("AmountParser handles 'R 1.25m'", () => assert.strictEqual(AmountParser.normalize("R 1.25m"), 1250000));
runTest("AmountParser handles 'R2.5mil'", () => assert.strictEqual(AmountParser.normalize("R2.5mil"), 2500000));
runTest("AmountParser handles '500k' without R", () => assert.strictEqual(AmountParser.normalize("500k"), 500000));
runTest("AmountParser handles '1.2m' without R", () => assert.strictEqual(AmountParser.normalize("1.2m"), 1200000));

// 1.3 Standard Formats
runTest("AmountParser handles 'R 500 000'", () => assert.strictEqual(AmountParser.normalize("R 500 000"), 500000));
runTest("AmountParser handles 'R500,000'", () => assert.strictEqual(AmountParser.normalize("R500,000"), 500000));
runTest("AmountParser handles '500000'", () => assert.strictEqual(AmountParser.normalize("500000"), 500000));
runTest("AmountParser handles 'R12,345.67'", () => assert.strictEqual(AmountParser.normalize("R12,345.67"), 12346)); // rounded

// 1.4 extractIncome Tests
runTest("extractIncome correctly extracts from 'tax on R500k'", () => {
    const res = AmountParser.extractIncome("how much tax on R500k");
    assert.strictEqual(res.income, 500000);
    assert.strictEqual(res.isMonthly, false);
});
runTest("extractIncome handles monthly 'earn R30k per month'", () => {
    const res = AmountParser.extractIncome("I earn R30k per month");
    assert.strictEqual(res.income, 360000);
    assert.strictEqual(res.isMonthly, true);
});
runTest("extractIncome handles implicit monthly 'earn R15000'", () => {
    const res = AmountParser.extractIncome("I earn R15000");
    assert.strictEqual(res.income, 180000);
    assert.strictEqual(res.isMonthly, true);
});
runTest("extractIncome ignores non-income numbers", () => {
    const res = AmountParser.extractIncome("What is the penalty if I'm 500 days late");
    assert.strictEqual(res, null);
});

// 1.5 extractAmount (generic) Tests
runTest("extractAmount gets amount from 'transfer duty on R2.5m'", () => assert.strictEqual(AmountParser.extractAmount("transfer duty on R2.5m"), 2500000));
runTest("extractAmount gets amount from 'VAT on 10k'", () => assert.strictEqual(AmountParser.extractAmount("VAT on 10k"), 10000));


console.log("\n==================================================");
console.log("SECTION 2: Chatbot Intent & Engine Integration");
console.log("==================================================");

// Helper to test if a response contains a phrase
function assertResponseContains(res, query, phrase) {
    if (!res || !res.text) throw new Error("No response or text generated");
    if (!res.text.includes(phrase)) {
        throw new Error(`Response did not contain expected phrase: "${phrase}"`);
    }
}

// 2.1 Income Tax Routing
runTest("Income Tax - Missing context asks follow-up", () => {
    const res = TaxAdvisor.ask("tax on r500k", {});
    if (!res.text.includes("How old are you?")) console.log(res);
    assert.ok(res.text.includes("How old are you?"), "Should ask for age");
});

runTest("Income Tax - Complete context provides calculation", () => {
    // R500k, Age 30
    const res = TaxAdvisor.ask("tax on r500k", { _pitAge: 30, _pitMedical: 0 });
    // TaxEngine result for R500k is ~R100,564 for under 65 in 2024/25
    if (!res.structuredData) console.log(res);
    assert.ok(res.structuredData && res.structuredData.final_amounts && res.structuredData.final_amounts['Net Tax Payable'] !== undefined, "Should contain structured calculation data");
    assertResponseContains(res, "tax on r500k", "Net Tax Payable");
});

runTest("Income Tax - Handles 'half a million' with full context", () => {
    const res = TaxAdvisor.ask("calculate tax if I earn half a million", { _pitAge: 30, _pitMedical: 0 });
    assert.ok(res.structuredData !== undefined, "Should provide calculation");
    assertResponseContains(res, "...", "Net Tax Payable");
});

// 2.2 Property Transfer Duty Integration
runTest("Transfer Duty - Invokes TaxEngine for 'transfer duty on R2.5m'", () => {
    const res = TaxAdvisor.ask("transfer duty on R2.5m", {});
    // TaxEngine calculates R79,275 for R2.5m in the 2025 bracket
    if (!res.text.includes("79,275")) console.log(res);
    assertResponseContains(res, "...", "79,275");
});

runTest("Transfer Duty - General query provides rates", () => {
    const res = TaxAdvisor.ask("how does transfer duty work?", {});
    assertResponseContains(res, "...", "1,100,000"); // First bracket
});

// 2.3 VAT Integration
runTest("VAT - Invokes TaxEngine for 'VAT on R10k'", () => {
    const res = TaxAdvisor.ask("how much is VAT on R10k", {});
    // Should show the R1,500 or R1,304 depending on inclusive/exclusive context (defaults to exclusive -> inc)
    assertResponseContains(res, "...", "Value-Added Tax (VAT)");
    if (!res.text.includes("R 1,500") && !res.text.includes("1,500")) {
         throw new Error("VAT calculation missing or incorrect for 10k");
    }
});

runTest("VAT - Handles 'inclusive' keyword", () => {
    const res = TaxAdvisor.ask("calculate VAT inclusive of R11500", {});
    assertResponseContains(res, "...", "R 1,500"); // the internal VAT amount
});

// 2.4 Capital Gains Tax
runTest("CGT - Invokes TaxEngine for 'CGT on 1.2m profit'", () => {
    const res = TaxAdvisor.ask("cgt on 1.2m profit", {});
    assertResponseContains(res, "...", "Estimated CGT (Max Rate)");
});

runTest("CGT - Includes primary residence exclusion if mentioned", () => {
    const res = TaxAdvisor.ask("cgt on home sale with R2.5m gain", {});
    // Primary residence exclusion is R2m, so taxable gain is 500k
    assertResponseContains(res, "...", "Primary Residence Exclusion");
});

// 2.5 Two-Pot Retirement
runTest("Two-Pot - Calculates tax on 'withdraw R50k'", () => {
    const res = TaxAdvisor.ask("withdraw R50k from two pot", {});
    if (!res.text.includes("Your Withdrawal Calculation")) console.log(res);
    assertResponseContains(res, "...", "Your Withdrawal Calculation");
    // R50k withdrawal -> R27,500 tax free -> R22,500 @ 18% -> R4,050
    assertResponseContains(res, "...", "4,050");
});

console.log("\n==================================================");
console.log(`TEST RESULTS: ${passedCount} PASSED | ${failedCount} FAILED`);
console.log("==================================================");

if (failedCount > 0) {
    process.exit(1);
}
