export const RESPONSE_TEMPLATES: Record<string, { template: string, sources: string[] }> = {
    greeting: {
        template: `{time_greeting}! I'm your TaxEase Tax Advisor — a SARS-compliant expert here to help with South African tax matters.

I can assist you with:
• **Income tax calculations** — just tell me your income
• **VAT, CGT, Transfer Duty** — all SARS-compliant
• **Tax deadlines, rebates, and procedures**
• **IRP5 source code lookups**

How can I assist you today?

**Disclaimer:** *The information provided is for educational and estimating purposes only. It does not constitute formal financial or tax advice. Please consult a registered tax practitioner or SARS directly for official guidance.*`,
        sources: []
    },

    greeting_personalized: {
        template: `{time_greeting}, {name}! Welcome back to TaxEase. How can I help you today?`,
        sources: []
    },

    contextual_welcome: {
        template: `Welcome to TaxEase! I'm glad you reached out{location_msg}.

{entity_context}Just tell me what you need — or share some financial details and I'll run the numbers for you.`,
        sources: []
    },

    who_am_i: {
        template: `I'm your **TaxEase Tax Advisor** — a specialist in South African tax compliance.

I use SARS-compliant formulas to provide **precise, deterministic calculations**. Every number I produce comes directly from the official SARS tax tables.

**How I can help:**
• Calculate Income Tax, VAT, CGT, Corp Tax, and Transfer Duty
• Look up IRP5 source codes and validate tax reference numbers
• Explain SARS rules, deadlines, and procedures
• Factor in rebates, medical credits, and pension deductions

Think of me as a SARS auditor who's **on your side**. How can I help?`,
        sources: []
    },

    thanks: {
        template: `You're very welcome! Feel free to ask anything else — I'm here whenever you need tax guidance.`,
        sources: []
    },

    small_talk: {
        template: `I'm the TaxEase Tax Advisor — I specialize in South African tax calculations and compliance.

**Try asking me to calculate something:**
• "What is the tax on R600,000 income?"
• "VAT on R10,000"
• "I earn R800k and I'm 67 years old"`,
        sources: []
    },

    pit_result: {
        template: `**TaxEase Calculator ({year})**

Here is your estimated tax breakdown based on a taxable income of **R{income}**:

| Description | Amount |
| :--- | :--- |
| **Gross Tax on Income** | R{grossTax} |
| Less: Primary Rebate | (R{primaryRebate}) |
| Less: Age Rebate (65+) | (R{secondaryRebate}) |
| Less: Medical Tax Credits | (R{medicalCredits}) |
| **Net Tax Payable** | **R{netTax}** |
| *Monthly Deduction (PAYE)* | *R{monthlyTax}* |

💡 **Pro-Tip:** {proTip}

⚠️ *Disclaimer: This is an estimate based on provided data. Actual assessment may vary.*`,
        sources: ['SARS PAYE Tables {year}', 'Income Tax Act']
    },

    ask_missing_info: {
        template: `**I need a few more details for 100% accuracy.**

To give you an exact calculation, I need to check for rebates and medical credits.

Please provide:
1.  Your **Age** (e.g., 40, 67)
2.  Number of **Medical Aid Members** (Main member + dependents)

*Reply with something like: "I am 35 with 2 medical dependents"*`,
        sources: []
    },

    transfer_duty_result: {
        template: `**Transfer Duty Calculation ({year})**

| Property Value | R{propertyValue} |
|----------------|------------------|
| **Transfer Duty** | **R{duty}** |

📋 *Transfer duty is payable within 6 months of acquisition. Properties under R1.1M are exempt.*`,
        sources: ['Transfer Duty Act {year}']
    },

    municipal_rates_result: {
        template: `**{municipality} Property Rates**

| Service | Rate/Tariff |
|---------|-------------|
| Property Rate | {rate} cents/rand |
| Rebate | R{rebate} |
| Water (base) | R{water}/kl |
| Electricity | R{elec}/kWh |

*Rates apply to market value minus rebate. Check your municipality for specific usage tiers.*`,
        sources: ['{municipality} Tariff Guide 2024/25']
    },

    vat_info: {
        template: `**Value Added Tax (VAT)**

**Rate:**
• Standard rate: 15%
• Zero-rated: 0% (e.g., basic foodstuffs, exported goods)

**Registration Threshold:**
• Compulsory: R1,000,000 taxable turnover in any 12-month period
• Voluntary: R50,000 taxable turnover in the past 12 months

💡 **Ask me:** "VAT on R10,000" or "Remove VAT from R11,500" for a calculation.`,
        sources: ['Value-Added Tax Act']
    },

    cgt_info: {
        template: `**Capital Gains Tax (CGT)**

**Inclusion Rates:**
• Individuals: 40% (effective rate max 18%)
• Companies: 80% (effective rate 21.6%)
• Trusts: 80% (effective rate 36%)

**Exclusions:**
• Annual exclusion: R40,000
• Primary residence: R2,000,000 capital gain exclusion
• Small business assets: R1,800,000 (if over age 55)

*Ask me: "CGT on R500,000 gain" for a calculation.*`,
        sources: ['Income Tax Act - Eighth Schedule']
    },

    balance_result: {
        template: `**Account Balance**

Your current outstanding balance is: **R{balance}**

If you have queries about this amount, please contact your municipal office or SARS directly.`,
        sources: ['Ledger Database']
    },

    need_amount: {
        template: `**I need a monetary amount to calculate.**

To calculate {type}, please provide an amount. For example:
• "Calculate tax on R500,000"
• "Tax on 1.5 million income"
• "Transfer duty for R2.5m"
• "VAT on R10,000"

I understand formats like: R1,000,000 | R 1 000 000 | 500k | 1.5 million`,
        sources: []
    },

    need_municipality: {
        template: `**Which municipality?**

I have rates for major municipalities including:
• **Gauteng**: Johannesburg, Tshwane, Ekurhuleni, Mogale City, Midvaal
• **Western Cape**: Cape Town, Stellenbosch, George, Knysna, Drakenstein
• **KZN**: eThekwini (Durban), uMsunduzi (PMB), Newcastle
• **Eastern Cape**: Nelson Mandela Bay, Buffalo City
• **Free State**: Mangaung
• **Mpumalanga**: Mbombela, Emalahleni
• **Limpopo**: Polokwane
• **North West**: Rustenburg

Please specify your municipality.`,
        sources: []
    },

    need_account: {
        template: `**Account Required**

To check your balance, I need your account details. Please ensure you're logged in with a linked account.`,
        sources: []
    },

    fallback: {
        template: `I'd love to help! Here are some things you can ask me:

• **"Tax on R600,000 income"** — Income tax calculation
• **"I earn R800k, age 67, 3 medical members"** — Full PIT with rebates
• **"VAT on R10,000"** or **"Remove VAT from R11,500"** — VAT calc
• **"Transfer duty on R3 million"** — Transfer duty
• **"What is source code 3601?"** — IRP5 code lookup
• **"When is the filing deadline?"** — SARS deadlines

**Or just tell me about your situation and I'll guide you from there.**`,
        sources: []
    },

    error: {
        template: `**Something went wrong**

I encountered an error processing your request. Please try again, or rephrase your question.

If the problem persists, contact support.`,
        sources: []
    },

    error_graceful: {
        template: `**I couldn't process that.**

I encountered an unexpected issue while trying to answer your question.

**Please try:**
• Rephrasing your question clearly.
• Checking for typos in numbers.
• Asking about a specific tax topic.`,
        sources: []
    },

    system_status: {
        template: `**System Status: {status}**

• **Version**: {version}
• **Engine**: {engine}
• **Tax Years Available**: {taxYears}
• **Last Update**: {last_update}

All systems are functioning normally. Tax calculations use deterministic SARS-compliant formulas.`,
        sources: []
    }
};
