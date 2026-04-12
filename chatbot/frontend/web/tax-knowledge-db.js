// ==========================================
// TAXEASE KNOWLEDGE DATABASE (tax-knowledge-db.js)
// ==========================================
// Structured JSON database — maps to SQL tables.
// 43 topics, 50+ legislation refs, 30+ source codes.
// ==========================================

const TAX_KNOWLEDGE_DB = {

    // ==========================================
    // TABLE: BEHAVIORAL RULES
    // ==========================================
    behavioral: {
        prohibited: [
            "I think", "It's simple", "Congratulations", "I hope this helps",
            "Don't worry", "Easy!", "No problem", "Just do", "Simply"
        ],
        mandatory: {
            actReference: "Under the Income Tax Act",
            procedure: "The procedure is structured as follows",
            implications: "The implications are",
            disclaimer: "This information is for tax compliance purposes only. Consult a registered financial advisor for personal investment strategy.",
            popia: "Please do not share sensitive personal identification in this chat. Under the Protection of Personal Information Act (POPIA), this platform does not process or store ID numbers or tax reference numbers.",
            fais: "Under the Financial Advisory and Intermediary Services (FAIS) Act, providing personalised financial recommendations is a regulated activity. Consult a registered tax practitioner or financial advisor for personal circumstances.",
            futureYear: "Pending Budget Speech announcement. Rates for this year of assessment have not been gazetted.",
            avoidance: "Under the Tax Administration Act, non-disclosure of taxable income is a criminal offence. SARS employs automated risk engines and third-party data matching."
        }
    },

    // ==========================================
    // TABLE: TOPICS (43 topics)
    // ==========================================
    topics: [
        {
            id: "pit_calc", title: "Personal Income Tax Calculation", category: "Income Tax",
            keywords: ["tax on", "earn", "income", "salary", "make", "making", "calculate", "compute", "how much tax", "pit", "pay tax", "paye"],
            aliases: ["income tax", "personal tax", "tax calculation", "what tax"]
        },

        {
            id: "brackets", title: "Tax Brackets & Rates", category: "Income Tax",
            keywords: ["tax bracket", "bracket", "marginal rate", "tax rate", "tax table", "how tax work", "sliding scale", "progressive"],
            aliases: ["rates", "tax rates", "brackets explained"]
        },

        {
            id: "rebates", title: "Tax Rebates (Section 6)", category: "Income Tax",
            keywords: ["rebate", "tax rebate", "reduce tax", "primary rebate", "secondary rebate", "tertiary rebate"],
            aliases: ["section 6", "age rebate"]
        },

        {
            id: "thresholds", title: "Tax Thresholds", category: "Income Tax",
            keywords: ["threshold", "minimum income", "tax free", "do i need to pay tax", "below threshold", "exempt income", "tax free threshold"],
            aliases: ["minimum tax", "when do I pay tax"]
        },

        {
            id: "bracket_creep", title: "Bracket Creep & GNU Context", category: "Income Tax",
            keywords: ["bracket creep", "inflation tax", "gnu", "government national", "budget 2025", "not adjusted", "fiscal drag"],
            aliases: ["fiscal drag", "inflation adjustment", "bracket freeze"]
        },

        {
            id: "two_pot", title: "Two-Pot Retirement System", category: "Retirement",
            keywords: ["two pot", "two-pot", "savings pot", "withdraw retire", "retirement withdraw", "savings withdraw", "vested", "seed"],
            aliases: ["2pot", "two pot system", "savings withdrawal"]
        },

        {
            id: "section_11f", title: "Section 11F — Retirement Deduction (3-Tier)", category: "Retirement",
            keywords: ["pension", "retirement", "ra fund", "retirement annuity", "provident", "fund contribution", "section 11f", "deduct retire", "ra cap", "retirement limit"],
            aliases: ["ra deduction", "pension deduction", "retirement contribution"]
        },

        {
            id: "retirement_lump", title: "Retirement Lump Sum Tax", category: "Retirement",
            keywords: ["lump sum", "retrenchment", "retirement lump", "severance", "withdrawal benefit", "retirement benefit"],
            aliases: ["lump sum tax", "retrenchment tax", "retirement payout"]
        },

        {
            id: "transfer_duty", title: "Transfer Duty", category: "Property",
            keywords: ["transfer duty", "buy property", "property purchase", "property cost", "duty property", "stamp duty"],
            aliases: ["property tax", "stamp duty", "property transfer"]
        },

        {
            id: "cgt", title: "Capital Gains Tax", category: "Property/Investments",
            keywords: ["capital gain", "cgt", "sell property", "sell share", "sell asset", "disposal", "capital gain tax", "eighth schedule"],
            aliases: ["cgt explained", "gains tax", "capital gains"]
        },

        {
            id: "primary_residence", title: "Primary Residence Exclusion", category: "Property",
            keywords: ["primary residence", "home exclusion", "r2 million", "sell house", "sell home", "main home"],
            aliases: ["residence exclusion", "home sale exclusion"]
        },

        {
            id: "vat", title: "Value-Added Tax", category: "Corporate",
            keywords: ["vat", "value added tax", "15%", "vat reg", "zero rat", "exempt supply", "vat return", "output vat", "input vat", "vat increase"],
            aliases: ["vat rate", "vat registration", "vat explained"]
        },

        {
            id: "corporate_tax", title: "Corporate Income Tax / SBC", category: "Corporate",
            keywords: ["corporate tax", "company tax", "business tax", "sbc", "small business", "turnover tax", "trust tax", "company rate"],
            aliases: ["company tax rate", "business tax rate"]
        },

        {
            id: "dividends_tax", title: "Dividends Withholding Tax", category: "Corporate",
            keywords: ["dividend", "dividends tax", "withholding dividend", "dwt", "section 64", "shareholder"],
            aliases: ["dividend tax", "dwt explained"]
        },

        {
            id: "turnover_tax", title: "Turnover Tax (Micro Businesses)", category: "Corporate",
            keywords: ["turnover tax", "micro business", "small business turnover", "schedule 6", "simplified tax"],
            aliases: ["micro business tax"]
        },

        {
            id: "section_6quat", title: "Section 6quat — Foreign Tax Credits", category: "International",
            keywords: ["6quat", "foreign tax credit", "double tax", "foreign credit", "tax credit foreign", "dta", "double taxation"],
            aliases: ["foreign tax credit", "dta credit"]
        },

        {
            id: "expat_tax", title: "Expatriate Tax — Section 10(1)(o)", category: "International",
            keywords: ["expat", "expatriate", "work abroad", "foreign employ", "section 10(1)(o)", "work overseas", "seafar", "maritime"],
            aliases: ["expat tax", "work abroad tax", "foreign employment"]
        },

        {
            id: "crs_aeoi", title: "CRS/AEOI International Reporting", category: "International",
            keywords: ["crs", "aeoi", "common reporting", "automatic exchange", "fatca", "offshore reporting", "foreign account"],
            aliases: ["international reporting", "offshore disclosure"]
        },

        {
            id: "medical_credits", title: "Medical Tax Credits (S6A/S6B)", category: "Deductions",
            keywords: ["medical", "medical aid", "medical credit", "medical tax", "section 6a", "section 6b", "medical scheme", "gap cover"],
            aliases: ["medical credits", "medical deduction"]
        },

        {
            id: "travel_allowance", title: "Travel Allowance (S8(1)(b))", category: "Allowances",
            keywords: ["travel allowance", "travel deduction", "logbook", "section 8", "car allowance", "vehicle allowance", "km rate", "kilomet", "476"],
            aliases: ["car allowance", "travel deduction", "logbook"]
        },

        {
            id: "donations_tax", title: "Donations Tax (S54-64)", category: "Deductions",
            keywords: ["donation", "gift", "donations tax", "section 54", "section 56", "bequeath", "donate"],
            aliases: ["gift tax", "donations"]
        },

        {
            id: "solar_s12b", title: "Solar Energy Deductions (S12B/S12BA)", category: "Deductions",
            keywords: ["solar", "panel", "energy", "section 12b", "section 12ba", "renewable", "photovoltaic", "inverter", "rooftop"],
            aliases: ["solar tax break", "solar deduction"]
        },

        {
            id: "home_office", title: "Home Office Deductions", category: "Deductions",
            keywords: ["home office", "work from home", "study deduction", "section 11(a)", "home study", "remote work"],
            aliases: ["wfh deduction", "home study deduction"]
        },

        {
            id: "interest_exempt", title: "Interest Income Exemption (S10(1)(i))", category: "Exemptions",
            keywords: ["interest", "interest exempt", "interest income", "savings interest", "interest free", "section 10(1)(i)"],
            aliases: ["interest exemption", "savings interest"]
        },

        {
            id: "tfsa", title: "Tax-Free Savings Account (S12T)", category: "Exemptions",
            keywords: ["tfsa", "tax free saving", "tax free investment", "section 12t"],
            aliases: ["tax-free savings", "tfsa explained"]
        },

        {
            id: "foreign_exempt", title: "Foreign Employment Exemption", category: "Exemptions",
            keywords: ["foreign exempt", "r1.25 million", "r1.25m", "183 days", "60 days", "foreign income exempt"],
            aliases: ["expat exemption", "foreign income"]
        },

        {
            id: "filing_deadlines", title: "Filing Deadlines & Season", category: "Administrative",
            keywords: ["deadline", "filing", "submit", "due date", "when file", "filing season", "when return", "submission"],
            aliases: ["filing dates", "submission deadlines"]
        },

        {
            id: "provisional_tax", title: "Provisional Tax", category: "Administrative",
            keywords: ["provisional tax", "provisional taxpayer", "itr6", "top up", "estimated tax", "provisional return"],
            aliases: ["provisional explained", "estimated tax"]
        },

        {
            id: "efiling", title: "SARS eFiling & MobiApp", category: "Administrative",
            keywords: ["efiling", "e-filing", "sars online", "sars app", "mobapp", "register sars", "create account"],
            aliases: ["efiling guide", "sars online"]
        },

        {
            id: "source_codes", title: "IRP5/IT3 Source Codes", category: "Administrative",
            keywords: ["source code", "irp5", "it3", "tax certificate", "3601", "3615", "4001", "4003", "4474", "4493", "3623", "3651", "3673"],
            aliases: ["irp5 codes", "source codes explained"]
        },

        {
            id: "objections", title: "Objections & Appeals (RFR→NOO→NOA)", category: "Compliance",
            keywords: ["appeal", "dispute sars", "disagree assessment", "object assessment", "notice of objection", "rule 7", "rfr", "noo", "noa"],
            aliases: ["sars dispute", "tax appeal"]
        },

        {
            id: "penalties", title: "Penalties & Interest (S208-223)", category: "Compliance",
            keywords: ["penalt", "fine", "interest rate", "late pay", "non comply", "admin penalt", "understatement", "penalties"],
            aliases: ["sars penalties", "late payment"]
        },

        {
            id: "vdp", title: "Voluntary Disclosure Programme", category: "Compliance",
            keywords: ["vdp", "voluntary disclosure", "come clean", "disclose to sars", "voluntary"],
            aliases: ["vdp programme", "voluntary disclosure"]
        },

        {
            id: "tcs", title: "Tax Compliance Status", category: "Compliance",
            keywords: ["tax compliance", "tcs", "tax clearance", "good standing", "clearance certificate", "emigrat", "foreign invest"],
            aliases: ["tax clearance", "tcs pin"]
        },

        {
            id: "payment_arrange", title: "Payment Arrangements (S167)", category: "Compliance",
            keywords: ["payment plan", "installment", "can't pay", "arrangement", "owe sars", "debt sars", "payment arrangement"],
            aliases: ["payment plan", "sars debt"]
        },

        {
            id: "uif_sdl", title: "UIF & SDL", category: "Employment",
            keywords: ["uif", "unemployment", "sdl", "skills development", "development levy", "unemployment insurance"],
            aliases: ["uif explained", "sdl levy"]
        },

        {
            id: "crypto", title: "Cryptocurrency Taxation", category: "Investments",
            keywords: ["crypto", "bitcoin", "btc", "eth", "ethereum", "digital asset", "nft", "blockchain", "binance", "luno", "valr", "altcoin"],
            aliases: ["crypto tax", "bitcoin tax"]
        },

        {
            id: "municipal", title: "Municipal Property Rates & Objections", category: "Property",
            keywords: ["municipal", "rates", "property rate", "valuation", "objection", "object", "property object", "municipal bill", "rate in rand", "general valuation"],
            aliases: ["municipal rates", "property rates"]
        },

        {
            id: "estate_duty", title: "Estate Duty", category: "Wealth",
            keywords: ["estate duty", "estate tax", "death", "inherit", "inheritance", "deceased", "executor"],
            aliases: ["death tax", "inheritance tax"]
        },

        {
            id: "wear_tear", title: "Wear & Tear Allowances", category: "Corporate",
            keywords: ["wear and tear", "depreciation", "section 11(e)", "asset write off", "write-off", "allowance schedule"],
            aliases: ["depreciation", "asset allowance"]
        },

        {
            id: "eti", title: "Employment Tax Incentive (ETI)", category: "Corporate",
            keywords: ["eti", "employment tax incentive", "youth employment", "wage subsidy", "section 8 eti"],
            aliases: ["youth incentive", "eti explained"]
        },

        {
            id: "section_18a", title: "Section 18A — PBO Donations", category: "Deductions",
            keywords: ["section 18a", "pbo", "public benefit", "charitable", "charity deduction", "s18a", "approved organisation"],
            aliases: ["charity deduction", "pbo donation"]
        },

        {
            id: "assessed_loss", title: "Assessed Losses", category: "Corporate",
            keywords: ["assessed loss", "carry forward", "loss offset", "tax loss", "section 20", "accumulated loss"],
            aliases: ["tax loss", "loss carry forward"]
        }
    ],

    // ==========================================
    // TABLE: LEGISLATION REFERENCES
    // ==========================================
    legislation: [
        {
            act: "Income Tax Act", number: "No. 58 of 1962", sections: [
                { ref: "S6", desc: "Tax Rebates (Primary, Secondary, Tertiary)" },
                { ref: "S6A", desc: "Medical Scheme Fees Tax Credit" },
                { ref: "S6B", desc: "Additional Medical Expenses Tax Credit" },
                { ref: "S6quat", desc: "Foreign Tax Credits / Rebate" },
                { ref: "S8(1)(b)", desc: "Travel Allowance Deductions" },
                { ref: "S10(1)(i)", desc: "Interest Income Exemption" },
                { ref: "S10(1)(o)(i)", desc: "Seafarer Foreign Employment Exemption" },
                { ref: "S10(1)(o)(ii)", desc: "Land-Based Foreign Employment Exemption (R1.25m)" },
                { ref: "S11(a)", desc: "General Deductions (incl. Home Office)" },
                { ref: "S11(e)", desc: "Wear & Tear / Depreciation Allowances" },
                { ref: "S11F", desc: "Retirement Fund Contribution Deduction (3-tier)" },
                { ref: "S12B", desc: "Accelerated Depreciation (Renewable Energy, 100%)" },
                { ref: "S12BA", desc: "Solar PV 125% Deduction (EXPIRED 28 Feb 2025)" },
                { ref: "S12E", desc: "Small Business Corporation (SBC) Tax Rates" },
                { ref: "S12T", desc: "Tax-Free Savings Accounts" },
                { ref: "S18A", desc: "Donations to Approved PBOs" },
                { ref: "S20", desc: "Set-Off of Assessed Losses" },
                { ref: "S26A", desc: "Capital Gains Tax (Eighth Schedule)" },
                { ref: "S54-64", desc: "Donations Tax" },
                { ref: "S64E-64N", desc: "Dividends Withholding Tax" },
                { ref: "Eighth Schedule", desc: "Capital Gains Tax Rules" },
                { ref: "Fourth Schedule", desc: "Provisional Tax / PAYE" }
            ]
        },
        {
            act: "Tax Administration Act", number: "No. 28 of 2011", sections: [
                { ref: "S89", desc: "Provisional Tax Penalties" },
                { ref: "S164(3)", desc: "Suspension of Payment Pending Dispute" },
                { ref: "S167", desc: "Payment Arrangements" },
                { ref: "S208-223", desc: "Administrative Penalties & Understatement" },
                { ref: "S235", desc: "Criminal Offences" },
                { ref: "Ch9", desc: "Objections & Appeals" },
                { ref: "Ch11A", desc: "Tax Compliance Status" }
            ]
        },
        {
            act: "VAT Act", number: "No. 89 of 1991", sections: [
                { ref: "S7(1)(a)", desc: "Standard VAT Rate (15%)" },
                { ref: "S23", desc: "Registration Requirements" }
            ]
        },
        {
            act: "Transfer Duty Act", number: "No. 40 of 1949", sections: [
                { ref: "S2", desc: "Transfer Duty Rates & Thresholds" }
            ]
        },
        {
            act: "Estate Duty Act", number: "No. 45 of 1955", sections: [
                { ref: "S4", desc: "Estate Duty Rates & Abatement" }
            ]
        },
        {
            act: "Taxation Laws Amendment Act", number: "2024", sections: [
                { ref: "Two-Pot", desc: "Two-Pot Retirement System (eff. 1 Sep 2024)" }
            ]
        },
        {
            act: "FAIS Act", number: "No. 37 of 2002", sections: [
                { ref: "S1(3)", desc: "Definition of Financial Advice" }
            ]
        },
        {
            act: "POPIA", number: "No. 4 of 2013", sections: [
                { ref: "S14", desc: "Conditions for Lawful Processing" }
            ]
        },
        { act: "UIF Act", number: "No. 63 of 2001", sections: [] },
        { act: "SDL Act", number: "No. 9 of 1999", sections: [] },
        { act: "MPRA", number: "No. 6 of 2004", sections: [] },
        { act: "ETI Act", number: "No. 26 of 2013", sections: [] }
    ],

    // ==========================================
    // TABLE: IRP5/IT3 SOURCE CODES
    // ==========================================
    sourceCodes: [
        // Income Codes (3xxx)
        { code: "3601", desc: "Gross Remuneration (salary/wages)", category: "Income" },
        { code: "3602", desc: "Annual payment (bonus)", category: "Income" },
        { code: "3605", desc: "Commission", category: "Income" },
        { code: "3606", desc: "Overtime", category: "Income" },
        { code: "3607", desc: "Annual bonus / 13th cheque", category: "Income" },
        { code: "3610", desc: "Annuity from pension fund", category: "Income" },
        { code: "3611", desc: "Annuity from provident fund", category: "Income" },
        { code: "3615", desc: "Travel allowance (taxable portion)", category: "Income" },
        { code: "3616", desc: "Reimbursive travel allowance", category: "Income" },
        { code: "3623", desc: "Antedated salary / back pay", category: "Income" },
        { code: "3651", desc: "Foreign employment income", category: "Income" },
        { code: "3667", desc: "Non-taxable income (exempt portion)", category: "Income" },
        { code: "3673", desc: "Antedated salary adjustment", category: "Income" },
        { code: "3695", desc: "Restraint of trade payment", category: "Income" },
        { code: "3696", desc: "Other lump sum (not retirement)", category: "Income" },
        { code: "3701", desc: "Taxable lump sum (retrenchment)", category: "Lump Sum" },
        { code: "3702", desc: "Lump sum — withdrawal from pension", category: "Lump Sum" },
        { code: "3703", desc: "Lump sum — withdrawal from provident", category: "Lump Sum" },
        { code: "3706", desc: "Lump sum — retirement from pension", category: "Lump Sum" },
        { code: "3707", desc: "Lump sum — retirement from provident", category: "Lump Sum" },
        // Benefit Codes (38xx)
        { code: "3801", desc: "Taxable benefit — use of motor vehicle", category: "Benefit" },
        { code: "3802", desc: "Taxable benefit — right of use of asset", category: "Benefit" },
        { code: "3805", desc: "Taxable benefit — subsidised meals", category: "Benefit" },
        { code: "3808", desc: "Taxable benefit — free/cheap services", category: "Benefit" },
        { code: "3810", desc: "Taxable benefit — accommodation", category: "Benefit" },
        { code: "3813", desc: "Taxable benefit — other", category: "Benefit" },
        // Deduction Codes (4xxx)
        { code: "4001", desc: "Medical scheme contributions (main member)", category: "Deduction" },
        { code: "4002", desc: "Medical scheme contributions (dependant)", category: "Deduction" },
        { code: "4003", desc: "Pension fund contributions (employee)", category: "Deduction" },
        { code: "4005", desc: "Provident fund contributions (employee)", category: "Deduction" },
        { code: "4006", desc: "Retirement annuity contributions", category: "Deduction" },
        { code: "4018", desc: "Employer pension fund contributions", category: "Deduction" },
        { code: "4024", desc: "Employer provident fund contributions", category: "Deduction" },
        { code: "4030", desc: "Employer RA fund contributions", category: "Deduction" },
        { code: "4474", desc: "Total PAYE deducted", category: "Tax" },
        { code: "4493", desc: "UIF contributions (employee)", category: "Tax" },
        { code: "4497", desc: "SDL contributions (employer only)", category: "Tax" }
    ],

    // ==========================================
    // TABLE: PROCEDURES
    // ==========================================
    procedures: {
        dispute: {
            title: "SARS Dispute Resolution Path",
            steps: [
                { phase: "RFR", full: "Request for Reasons", deadline: "30 days from assessment", action: "Optional. Submit via eFiling: Disputes → Request Reasons. SARS must respond within 45 days." },
                { phase: "NOO", full: "Notice of Objection", deadline: "30 business days from assessment (or 30 days from receiving reasons)", action: "Mandatory. Submit via eFiling: Disputes → Lodge Objection. State grounds clearly with supporting documents." },
                { phase: "NOA", full: "Notice of Appeal", deadline: "30 business days from objection outcome", action: "If objection denied. SARS may propose ADR (Alternative Dispute Resolution)." },
                { phase: "Tax Court", full: "Tax Court / Tax Board", deadline: "If ADR fails", action: "Formal proceedings. Legal representation recommended." }
            ],
            important: "Filing a dispute does NOT suspend payment obligation. Apply for suspension under S164(3)."
        },
        efiling: {
            title: "SARS eFiling Registration",
            steps: [
                "Go to www.sarsefiling.co.za",
                "Click 'Register'",
                "Provide ID number, contact details, banking information",
                "Verify via OTP",
                "Enable two-factor authentication"
            ]
        },
        twoFactor: "Enable two-factor authentication for security."
    },

    // ==========================================
    // TABLE: COMPLIANCE CHECKLISTS
    // ==========================================
    checklists: {
        pit_calc: ["IRP5/IT3(a) certificate from employer", "Medical aid certificate (S6A)", "Retirement fund certificate (S11F)", "Travel logbook (if applicable)", "IT3(b) — interest certificates", "IT3(c) — capital gains data"],
        section_11f: ["RA fund contribution certificate", "IRP5 (source codes 4003/4005/4006)", "Proof of total remuneration", "Rental/other income documentation (for taxable income calculation)"],
        section_6quat: ["Foreign tax assessment/payment receipts", "Source code 3651 on IRP5", "Proof of days abroad (passport stamps)", "Double Tax Agreement certificate (if applicable)"],
        expat_tax: ["Passport stamps / travel records (183+/60+ days)", "Foreign employment contract", "Source code 3651 on IRP5", "Foreign tax return / certificates", "Proof of continuous period abroad"],
        travel_allowance: ["Detailed logbook (date, destination, purpose, km)", "Fuel receipts", "Vehicle service/maintenance records", "Vehicle insurance documents", "Vehicle purchase/lease agreement"],
        medical_credits: ["Medical aid certificate", "Out-of-pocket medical receipts (S6B)", "Chronic medication prescriptions", "Disability certificates (if applicable)"],
        cgt: ["Purchase agreements (base cost)", "Transfer duty receipts", "Improvement/renovation invoices", "Agent commission receipts", "Disposal/sale agreement"],
        filing: ["IRP5/IT3(a)", "IT3(b) — interest", "IT3(c) — gains/losses", "Medical aid certificate", "Retirement fund certificate", "Section 18A certificates (donations)", "Travel logbook"],
        tcs: ["All tax returns filed and up to date", "No outstanding tax debt (or payment arrangement)", "Registered for all applicable tax types"],
        crypto: ["Transaction history from exchanges (Luno, VALR, Binance)", "Records of each trade (date, amount, price)", "Distinction: revenue vs capital account", "Proof of acquisition cost (base cost)"]
    },

    // ==========================================
    // TABLE: CALCULATIONS (formulas & data)
    // ==========================================
    calculations: {
        pit: {
            latex: "\\text{Tax} = \\text{Base} + \\text{Rate} \\times (\\text{Income} - \\text{Bracket Min})",
            steps: ["Determine Gross Income", "Less: Exemptions (S10)", "Less: Deductions (S11F, S11(a))", "= Taxable Income", "Apply bracket rates (progressive)", "Less: Rebates (S6)", "= Tax Payable"]
        },
        cgt: {
            latex: "\\text{CGT} = (\\text{Gain} - \\text{Annual Exclusion}) \\times \\text{Inclusion Rate} \\times \\text{Marginal Rate}",
            inclusionRates: { individual: 0.40, company: 0.80, trust: 0.80 },
            exclusions: { annual: 40000, primaryResidence: 2000000, death: 300000, smallBusiness: 1800000 }
        },
        section11f: {
            latex: "\\text{Deduction} = \\min(R350{,}000,\\ 27.5\\% \\times \\max(\\text{Rem}, \\text{TI}),\\ \\text{Subtotal TI})",
            limits: ["R350,000 per annum", "27.5% of higher of remuneration or taxable income", "Subtotal taxable income before S11F and S18A"]
        },
        twoPot: {
            note: "Savings pot withdrawals are taxed using the withdrawal benefit tax table. The separate table applies — NOT the marginal PIT rates of normal income.",
            latex: "\\text{Tax} = \\text{Base} + \\text{Rate} \\times (\\text{Withdrawal} - \\text{Bracket Min})"
        },
        transferDuty: {
            latex: "\\text{Duty} = \\text{Base} + \\text{Rate} \\times (\\text{Price} - \\text{Bracket Min})"
        }
    },

    // ==========================================
    // TABLE: ADDITIONAL KNOWLEDGE
    // ==========================================
    knowledge: {
        vat_reversal: "The 2025 Budget proposal to increase VAT from 15% to 15.5% (and subsequently 16%) was REVERSED and WITHDRAWN following political and legal challenges under the Government of National Unity (GNU). The standard rate remains 15%.",
        bracket_creep: "The 2025/26 tax brackets were NOT adjusted for inflation. This constitutes bracket creep / fiscal drag — an effective tax increase without a rate change, as inflation-linked salary increases push taxpayers into higher brackets.",
        two_pot_date: "The Two-Pot Retirement System became effective on 1 September 2024, not 2025.",
        solar_expiry: "Section 12BA (125% solar deduction for individuals) expired on 28 February 2025. Section 12B (100% write-off for business assets < 1MW) remains available.",
        privacy: "Under POPIA (Protection of Personal Information Act, No. 4 of 2013), this platform does not request, process, or store personally identifiable tax information.",
        travel_rate: "The SARS-prescribed travel reimbursement rate for 2025/26 is 476c/km (R4.76/km).",
        eti: "The Employment Tax Incentive (ETI) provides a wage subsidy of up to R1,000/month for qualifying employees aged 18-29, earning below R6,500/month, in the first 12 months, and R500/month for months 13-24."
    }
};
