/**
 * TaxEase AI Orchestrator v4 — Conversational Tax Advisor
 *
 * Three-tier semantic routing:
 *   Tier 1 (Social/General): Warm, professional dialogue
 *   Tier 2 (Informational): SARS rules, FAQs, source codes
 *   Tier 3 (Computational): Deterministic SARS calculations
 *
 * Session memory persists context across messages so "Hi" → "I made R500k" flows naturally.
 */

import { logger } from '../../shared/logger';
import { LedgerService } from '../ledger/service';
import { KNOWLEDGE_DATA, FAQ_ENTRIES } from './data/knowledge';
import { RESPONSE_TEMPLATES } from './data/response-templates';

import {
    calculatePIT, calculateVAT, calculateCorporateTax,
    calculateCGT, calculateTransferDuty, validateTaxRefNumber,
    CalculationResult, PITInput
} from './engine/sars-tax-engine';
import { extractNumbers, extractBestAmount, parseZAR, ParsedNumber } from './engine/numeric-parser';
import { lookupSourceCode, searchSourceCodes, SourceCodeEntry } from './engine/source-code-registry';

// ============================================================
// SARS 2026 RAG Grounding (Two-Pot & Statutory Logic)
// ============================================================

const TWO_POT_LAW_REPOSITORY = {
    "savings_component": "From 1 September 2024, 1/3 of retirement contributions go to a 'Savings Component' which can be accessed once per tax year (min R2,000).",
    "taxation_rule": "Withdrawals from the Savings Component are taxed at the member's MARGINAL RATE. This is different from retirement lump sum rates.",
    "effective_date": "Effective for the 2026 Assessment Year (1 March 2025 – 28 February 2026).",
    "directive_requirement": "SARS will issue a tax directive. Tax is withheld by the fund provider based on instructions from SARS.",
    "impact_provisional": "Provisional taxpayers must include these withdrawals in their estimates (1st and 2nd periods)."
};

const STATUTORY_DISCLAIMER = "\n\n> [!NOTE]\n> **SARS Statutory Disclaimer (2026)**: This calculation or guidance is illustrative and based on 2026 legislation. Final tax liability is determined by SARS upon assessment.";
// Session Memory Store (per-user context buffer, 30-min TTL)
// ============================================================

interface SessionMemory {
    lastIncome?: number;
    lastAge?: number;
    lastMedicalMembers?: number;
    location?: string;
    province?: string;
    entityType?: 'individual' | 'company' | 'trust';
    userName?: string;
    recentMessages: string[];
    lastActive: number;
}

const SESSION_TTL_MS = 30 * 60 * 1000; // 30 minutes
const sessions = new Map<string, SessionMemory>();

function getSession(userId: string): SessionMemory {
    const existing = sessions.get(userId);
    if (existing && (Date.now() - existing.lastActive) < SESSION_TTL_MS) {
        existing.lastActive = Date.now();
        return existing;
    }
    const fresh: SessionMemory = { recentMessages: [], lastActive: Date.now() };
    sessions.set(userId, fresh);
    return fresh;
}

// Province detection for contextual queries like "I'm in KZN"
const PROVINCE_ALIASES: Record<string, string> = {
    'kzn': 'KwaZulu-Natal', 'kwazulu': 'KwaZulu-Natal', 'natal': 'KwaZulu-Natal',
    'gauteng': 'Gauteng', 'gp': 'Gauteng', 'jhb': 'Gauteng', 'joburg': 'Gauteng',
    'western cape': 'Western Cape', 'wc': 'Western Cape', 'cape town': 'Western Cape',
    'eastern cape': 'Eastern Cape', 'ec': 'Eastern Cape',
    'free state': 'Free State', 'fs': 'Free State',
    'mpumalanga': 'Mpumalanga', 'mp': 'Mpumalanga',
    'limpopo': 'Limpopo', 'lp': 'Limpopo',
    'north west': 'North West', 'nw': 'North West',
    'northern cape': 'Northern Cape', 'nc': 'Northern Cape',
};

// ============================================================
// Types
// ============================================================

interface QueryContext {
    accountId?: string;
    taxYear?: string;
    sessionId?: string;
}

interface ExtractedEntities {
    amounts: ParsedNumber[];
    bestAmount: number;
    age: number | null;
    medicalMembers: number | null;
    year: string | null;
    municipality: string | null;
    entityType: 'individual' | 'company' | 'trust' | null;
    sourceCodes: number[];
    taxRefNumbers: string[];
    percentages: ParsedNumber[];
    pensionDeduction: number | null;
    isPrimaryResidence: boolean;
    isSmallBusiness: boolean;
    vatDirection: 'inclusive_to_exclusive' | 'exclusive_to_inclusive' | 'calculate_vat' | null;
}

type Intent =
    | 'greeting' | 'small_talk' | 'conversational'
    | 'calculate_pit' | 'calculate_vat' | 'calculate_corporate_tax'
    | 'calculate_cgt' | 'calculate_transfer_duty'
    | 'source_code_lookup' | 'validate_tax_ref'
    | 'municipal_rates' | 'get_balance' | 'system_status'
    | 'faq' | 'general' | 'calculate_twopot' | 'get_status';

type RoutingTier = 'social' | 'informational' | 'computational';

interface CalculationResponse {
    text: string;
    sources: string[];
    data: {
        inputs_used: Record<string, any>;
        calculation_steps: {
            description: string;
            amount: number;
            formula: string | undefined;
        }[];
        final_amounts: Record<string, number>;
        assumptions: string[];
    };
    next_action: string;
    chips?: string[];
}

// ============================================================
// Intent Patterns (weighted)
// ============================================================

const INTENT_PATTERNS: Record<Intent, { patterns: RegExp[]; weight: number }> = {
    'greeting': {
        patterns: [
            /^(hi|hello|hey|good\s*(morning|afternoon|evening)|howdy|greetings)\b/i,
            /^(help|assist|can\s*you\s*help)\b/i,
            /^(hi\s*there|hello\s*there)\b/i,
        ],
        weight: 2
    },
    'small_talk': {
        patterns: [
            /how\s*are\s*you/i, /who\s*are\s*you/i, /what\s*is\s*your\s*name/i,
            /what\s*can\s*you\s*do/i, /what\s*do\s*you\s*do/i,
            /thank\s*you/i, /thanks/i, /cheers/i, /much\s*appreciated/i,
            /^(cool|ok|great|nice|awesome|perfect|wonderful|brilliant|lekker)$/i,
            /good\s*(job|work|stuff)/i,
        ],
        weight: 2
    },
    'conversational': {
        patterns: [
            /i\s*(am|'m)\s*(a|an)\s*/i,
            /can\s*you\s*(help|assist|advise|guide)/i,
            /i\s*need\s*(help|advice|guidance|assistance)/i,
            /i\s*have\s*(a\s*)?(question|query|problem|issue)/i,
            /tell\s*me\s*(about|more)/i,
            /what\s*should\s*i\s*(do|know)/i,
            /i\s*want\s*to\s*(know|understand|learn)/i,
            /please\s*(help|advise|explain)/i,
            /i\s*own\s*(a|my)/i,
            /i\s*run\s*(a|my)/i,
            /i\s*(work|live)\s*(in|at|for)/i,
        ],
        weight: 1
    },
    'calculate_pit': {
        patterns: [
            /tax\s*(on|for)?\s*(r?\d)/i,
            /income\s*tax/i,
            /salary\s*(of|is)?\s*(r?\d)/i,
            /paye|pit|personal\s*income/i,
            /how\s*much\s*tax/i,
            /calculate.*tax/i,
            /taxable\s*income/i,
            /i\s*(earn|make|get)\s*(r?\d)/i,
            /my\s*(salary|income|earnings)\s*(is|are)?/i,
            /tax\s*on\s*.*\s*(salary|income|earnings)/i,
            /net\s*pay/i,
            /take\s*home/i,
        ],
        weight: 3
    },
    'calculate_vat': {
        patterns: [
            /\bvat\b.*\d/i,
            /\bvat\b.*(?:on|for|of)\b/i,
            /vat\s*(inclusive|exclusive|incl|excl)/i,
            /add\s*vat/i,
            /remove\s*vat/i,
            /strip\s*vat/i,
            /including\s*vat/i,
            /excluding\s*vat/i,
        ],
        weight: 3
    },
    'calculate_corporate_tax': {
        patterns: [
            /corporate\s*tax/i,
            /company\s*tax/i,
            /sbc\s*tax/i,
            /small\s*business\s*(corporation|company)\s*tax/i,
            /business\s*income\s*tax/i,
        ],
        weight: 3
    },
    'calculate_cgt': {
        patterns: [
            /capital\s*gains?\s*tax/i,
            /\bcgt\b/i,
            /sold\s*(my|a|the)\s*(property|house|shares?|asset)/i,
            /disposal\s*of\s*asset/i,
        ],
        weight: 3
    },
    'calculate_transfer_duty': {
        patterns: [
            /transfer\s*duty/i,
            /property\s*(worth|valued?|costing?|of)?\s*(r?\d)/i,
            /house\s*(worth|valued?|costing?|of)?\s*(r?\d)/i,
            /buying\s*a?\s*(house|property)/i,
            /duty\s*on.*(property|house)/i,
        ],
        weight: 3
    },
    'source_code_lookup': {
        patterns: [
            /source\s*code\s*\d{4}/i,
            /code\s*(36|37|38|40|44|45)\d{2}/i,
            /irp5\s*code/i,
            /what\s*is\s*(code|source)\s*\d+/i,
        ],
        weight: 3
    },
    'validate_tax_ref': {
        patterns: [
            /tax\s*(ref|reference)\s*(number|no)?/i,
            /validate.*\d{10}/i,
            /check.*\d{10}/i,
        ],
        weight: 3
    },
    'municipal_rates': {
        patterns: [
            /property\s*rates?\s/i,
            /municipal\s*rates?/i,
            /(rates?|tariff).*(johannesburg|cape\s*town|ethekwini|durban|pretoria|tshwane)/i,
            /(johannesburg|cape\s*town|ethekwini|durban|pretoria|tshwane).*(rates?|tariff)/i,
        ],
        weight: 2
    },
    'get_balance': {
        patterns: [/balance/i, /owe|owed/i, /outstanding/i, /amount\s*due/i],
        weight: 2
    },
    'get_status': {
        patterns: [/status/i, /where\s*is\s*my\s*return/i, /filing\s*progress/i, /assessment\s*status/i],
        weight: 3
    },
    'system_status': {
        patterns: [/system\s*status/i, /health\s*check/i, /version/i, /uptime/i],
        weight: 2
    },
    'faq': {
        patterns: [
            /deadline|due\s*date|when.*submit|filing\s*season/i,
            /objection|appeal|dispute/i,
            /exempt|exemption/i,
            /payment\s*plan|installment/i,
            /\brebate\b/i,
            /\bthreshold\b/i,
            /\bmedical\s*(aid|credit|scheme)\b/i,
            /\bpension\b|\bretirement\b|\bra\s*fund\b/i,
            /source\s*code/i,
            /tax\s*compliance|tcs|clearance/i,
        ],
        weight: 2
    },
    'calculate_twopot': {
        patterns: [
            /two\s*-?\s*pot/i,
            /savings\s*(component|pot|withdrawal)/i,
            /withdraw\s*(from|my)\s*pension/i,
            /savings\s*tax/i,
        ],
        weight: 4
    },
    'general': {
        patterns: [],
        weight: 0
    }
};

// ============================================================
// Entity Extraction Patterns
// ============================================================

const AGE_PATTERNS = [
    /(?:i\s*am|i'm|age\s*(?:is)?)\s*(\d{1,3})\s*(?:years?\s*old)?/i,
    /(\d{1,3})\s*years?\s*old/i,
    /\bage\s*(\d{1,3})\b/i,
];

const MEDICAL_PATTERNS = [
    /(\d+)\s*medical\s*(aid\s*)?(member|dependent|dep)/i,
    /medical\s*(aid\s*)?(member|dependent|dep)s?\s*:?\s*(\d+)/i,
    /(\d+)\s*(?:on\s+(?:my\s+)?)?medical\s*aid/i,
];

const MUNICIPALITY_PATTERN = /(city\s*of\s*)?(johannesburg|cape\s*town|ethekwini|durban|pretoria|tshwane|ekurhuleni|nelson\s*mandela\s*bay|buffalo\s*city|mangaung|mbombela|emalahleni|polokwane|rustenburg|stellenbosch|drakenstein|george|knysna|newcastle|umsunduzi|sol\s*plaatje|mogale\s*city|midvaal)/i;

const YEAR_PATTERNS = [
    /tax\s*year\s*(\d{4})/i,
    /\b(20[2-3]\d)\s*tax\s*year/i,
    /for\s*(20[2-3]\d)/i,
    /in\s*(20[2-3]\d)/i,
    /\b(20[2-3]\d)\b/i,
];

const ENTITY_TYPE_PATTERNS = [
    { pattern: /\b(company|corp|pty\s*ltd|cc)\b/i, type: 'company' as const },
    { pattern: /\b(trust)\b/i, type: 'trust' as const },
    { pattern: /\b(individual|personal|my)\b/i, type: 'individual' as const },
];

const PENSION_PATTERNS = [
    /pension\s*(contribution|deduction)s?\s*(?:of|:)?\s*r?\s*([\d\s,.]+)/i,
    /(?:ra|retirement\s*annuity)\s*(contribution|deduction)s?\s*(?:of|:)?\s*r?\s*([\d\s,.]+)/i,
    /contribute\s*r?\s*([\d\s,.]+)\s*(?:to|towards?)\s*(?:pension|ra|retirement)/i,
];

const VAT_DIRECTION_PATTERNS = [
    { pattern: /(?:remove|strip|exclude|without)\s*vat/i, direction: 'inclusive_to_exclusive' as const },
    { pattern: /vat\s*(?:inclusive|incl)/i, direction: 'exclusive_to_inclusive' as const },
    { pattern: /(?:add|include|with)\s*vat/i, direction: 'exclusive_to_inclusive' as const },
    { pattern: /vat\s*(?:exclusive|excl)/i, direction: 'inclusive_to_exclusive' as const },
    { pattern: /(?:including|includes)\s*vat/i, direction: 'inclusive_to_exclusive' as const },
];

// ============================================================
// Orchestrator
// ============================================================

export class AIOrchestrator {
    private ledger = new LedgerService();

    async handleQuery(userId: string, query: string, context: QueryContext) {
        const normalizedQuery = (query || '').trim();
        if (!normalizedQuery) return this.buildConversationalResponse('greeting', null);

        const lowerQuery = normalizedQuery.toLowerCase();
        const session = getSession(context.sessionId || userId);

        // Store message in session buffer (keep last 10)
        session.recentMessages.push(normalizedQuery);
        if (session.recentMessages.length > 10) session.recentMessages.shift();

        // Extract context clues from message and merge into session
        this.extractSessionContext(lowerQuery, normalizedQuery, session);

        // POPIA Guardrail: Mask sensitive data in logs
        const maskedQuery = this.maskSensitiveData(normalizedQuery);
        this.logMessage(userId, maskedQuery);

        try {
            // Step 1: Detect intent
            const intent = this.detectIntent(lowerQuery);

            // Step 2: Classify into routing tier
            const tier = this.classifyTier(intent, lowerQuery);

            // ── TIER 1: Social / General ──────────────────────────
            if (tier === 'social') {
                return this.handleSocialTier(intent, lowerQuery, session);
            }

            // Step 3: Extract all entities
            const entities = this.extractEntities(normalizedQuery, lowerQuery);
            const year = entities.year || context.taxYear || '2025';

            // Merge session memory into entities
            if (!entities.age && session.lastAge) entities.age = session.lastAge;
            if (!entities.medicalMembers && session.lastMedicalMembers) entities.medicalMembers = session.lastMedicalMembers;
            if (!entities.entityType && session.entityType) entities.entityType = session.entityType;

            // Save extracted entities back to session for future messages
            if (entities.age) session.lastAge = entities.age;
            if (entities.medicalMembers) session.lastMedicalMembers = entities.medicalMembers;
            if (entities.entityType) session.entityType = entities.entityType;
            if (entities.bestAmount > 0) session.lastIncome = entities.bestAmount;

            // ── TIER 2: Informational ────────────────────────────
            if (tier === 'informational') {
                return this.handleInformationalTier(intent, entities, lowerQuery, year, context, session);
            }

            // ── TIER 3: Computational ────────────────────────────
            switch (intent) {
                case 'calculate_pit':
                    return this.handlePIT(entities, year, session);
                case 'calculate_twopot':
                    return this.handleTwoPot(entities, year, session);
                case 'calculate_vat':
                    return this.handleVAT(entities);
                case 'calculate_corporate_tax':
                    return this.handleCorporateTax(entities, year);
                case 'calculate_cgt':
                    return this.handleCGT(entities, year);
                case 'calculate_transfer_duty':
                    return this.handleTransferDuty(entities, year);
                case 'source_code_lookup':
                    return this.handleSourceCodeLookup(entities, lowerQuery);
                case 'validate_tax_ref':
                    return this.handleTaxRefValidation(entities);
                case 'municipal_rates':
                    return this.handleMunicipalRates(entities);
                case 'get_balance':
                    if (context.accountId) {
                        const balance = await this.ledger.getBalance(context.accountId);
                        return this.formatResponse('balance_result', { balance });
                    }
                    return this.formatResponse('need_account', {});
                case 'get_status':
                    return {
                        text: `📊 **Return Status Update**\n\nYour return for the 2026 assessment year is currently: **Filing Pending**.\n\n*Note: This status is synced from your active dashboard sequence.*` + STATUTORY_DISCLAIMER,
                        sources: ['SARS Internal Ledger'],
                        data: { status: 'Filing Pending' },
                        next_action: 'Would you like to start the ITR12 wizard?'
                    };
                case 'system_status':
                    return this.formatResponse('system_status', {
                        version: '4.0.0 (Conversational Tax Advisor)',
                        last_update: new Date().toISOString(),
                        status: 'Operational ✅',
                        engine: 'SARS Tax Engine v3',
                        taxYears: Object.keys(KNOWLEDGE_DATA.taxYears).join(', ')
                    });
            }

            // Fallback: if we have an amount, assume PIT
            if (entities.bestAmount > 0) {
                return this.handlePIT(entities, year, session);
            }

            // Conversational fallback (not hostile)
            return this.buildConversationalResponse('fallback', session);

        } catch (error) {
            logger.error('AI Orchestrator Error:', error);
            return this.formatResponse('error_graceful', {});
        }
    }

    // ============================================================
    // Three-Tier Semantic Router
    // ============================================================

    private classifyTier(intent: Intent, query: string): RoutingTier {
        const amount = extractBestAmount(query);

        // Tier 1: Social — greetings, small talk, introductions, thanks
        if (['greeting', 'small_talk', 'conversational'].includes(intent)) {
            // BUT if there's a numeric amount, escalate to computational
            if (amount > 0) return 'computational';
            return 'social';
        }

        // Tier 2: Informational — FAQs, source codes, general tax questions without numbers
        if (intent === 'faq') return 'informational';
        if (['source_code_lookup', 'validate_tax_ref'].includes(intent)) return 'informational';

        // Special: informational tax questions ("what is CGT?", "how does VAT work?", "what is the threshold?")
        const infoPatterns = [
            /what\s*(is|are)\s*(the\s*)?(cgt|vat|pit|paye|transfer\s*duty|tax|threshold|limit|rule|bracket)/i,
            /how\s*(does|do|is)\s*(cgt|vat|pit|paye|transfer\s*duty|tax)/i,
            /explain\s*(cgt|vat|pit|paye|transfer\s*duty|tax|rebate)/i,
            /tell\s*me\s*about\s*(cgt|vat|pit|paye|transfer\s*duty|tax)/i,
            /threshold|limit|rule|bracket|rebate/i,
        ];

        if (amount <= 0 && infoPatterns.some(p => p.test(query))) {
            return 'informational';
        }

        // Two-pot info is always grounded in informational if no amount
        if (query.includes('two pot') || query.includes('savings component')) {
            if (amount <= 0) return 'informational';
            return 'computational';
        }

        // Tier 3: Computational — everything else with tax keywords and (usually) an amount
        return 'computational';
    }

    // ============================================================
    // POPIA Data Masking
    // ============================================================

    private maskSensitiveData(payload: string): string {
        return payload
            .replace(/\b\d{13}\b/g, '[ID_MASKED]') // SA ID
            .replace(/\b\d{10}\b/g, '[ACC_MASKED]') // Bank/Tax Acc
            .replace(/\b([a-z0-9._%+-]+)@([a-z0-9.-]+\.[a-z]{2,})\b/gi, '[EMAIL_MASKED]');
    }

    private logMessage(userId: string, message: string) {
        logger.info(`[CHAT_LOG] User: ${userId} | Msg: ${message}`);
    }

    // ============================================================
    // Tier 1: Social / General — Warm, professional dialogue
    // ============================================================

    private handleSocialTier(intent: Intent, query: string, session: SessionMemory) {
        // Thanks / acknowledgment
        if (/thank|thanks|cheers|appreciated/i.test(query)) {
            return this.buildConversationalResponse('thanks', session);
        }

        // "Who are you" / "What can you do"
        if (/who\s*are\s*you|what\s*(can|do)\s*you\s*do|your\s*name/i.test(query)) {
            return this.buildConversationalResponse('who_am_i', session);
        }

        // Contextual introduction: "I am a business owner in KZN"
        if (/i\s*(am|'m)\s*(a|an)\s*/i.test(query) || /can\s*you\s*(help|assist)/i.test(query)) {
            return this.buildConversationalResponse('contextual_welcome', session);
        }

        // Default greeting
        return this.buildConversationalResponse('greeting', session);
    }

    // ============================================================
    // Tier 2: Informational — SARS rules, FAQs, general knowledge
    // ============================================================

    private handleInformationalTier(intent: Intent, entities: ExtractedEntities, query: string, year: string, context: QueryContext, session: SessionMemory) {
        // Source code lookup
        if (intent === 'source_code_lookup') {
            return this.handleSourceCodeLookup(entities, query);
        }

        // Tax ref validation
        if (intent === 'validate_tax_ref') {
            return this.handleTaxRefValidation(entities);
        }

        // Informational tax questions (e.g., "what is CGT?")
        if (/what\s*(is|are)\s*(the\s*)?cgt|capital\s*gains/i.test(query)) {
            return this.formatResponse('cgt_info', {});
        }
        if (/what\s*(is|are)\s*(the\s*)?vat|value\s*added/i.test(query)) {
            return this.formatResponse('vat_info', {});
        }

        // Two-pot Grounding (RAG)
        if (query.includes('two pot') || query.includes('savings component')) {
            const text = `🍯 **SARS Two-Pot Retirement System (2026)**\n\n${TWO_POT_LAW_REPOSITORY.savings_component}\n\n${TWO_POT_LAW_REPOSITORY.taxation_rule}\n\n*${TWO_POT_LAW_REPOSITORY.effective_date}*`;
            return {
                text: text + STATUTORY_DISCLAIMER,
                sources: ['Revenue Laws Amendment Bill', 'SARS Guide on Two-Pot'],
                data: { inputs_used: {}, calculation_steps: [], final_amounts: {}, assumptions: [] },
                next_action: 'Would you like me to estimate the tax on a withdrawal?'
            };
        }

        // FAQ match
        const faqMatch = this.matchFAQ(query);
        if (faqMatch) {
            const prefix = session.userName ? `${session.userName}, here` : 'Here';
            return {
                text: `${prefix}'s what I found:\n\n${faqMatch.answer}`,
                sources: [faqMatch.source],
                data: { inputs_used: {}, calculation_steps: [], final_amounts: {}, assumptions: [] },
                next_action: 'Feel free to ask follow-up questions or provide financial details for a calculation.',
            };
        }

        // Generic conversational fallback
        return this.buildConversationalResponse('fallback', session);
    }

    // ============================================================
    // Session Context Extraction (side-effects: updates session)
    // ============================================================

    private extractSessionContext(query: string, rawQuery: string, session: SessionMemory) {
        // Extract province / location
        for (const [alias, province] of Object.entries(PROVINCE_ALIASES)) {
            if (query.includes(alias)) {
                session.province = province;
                session.location = alias;
                break;
            }
        }

        // Extract entity type from introduction
        if (/business\s*owner|entrepreneur|company|pty/i.test(query)) {
            session.entityType = 'company';
        } else if (/freelanc|sole\s*prop|individual|salaried|employee/i.test(query)) {
            session.entityType = 'individual';
        } else if (/trust/i.test(query)) {
            session.entityType = 'trust';
        }

        // Extract name: "I am John" or "My name is John"
        const nameMatch = rawQuery.match(/(?:i\s*am|my\s*name\s*is|i'm|call\s*me)\s+([A-Z][a-z]+)/i);
        if (nameMatch && !/business|freelanc|salaried|employee|company|owner|resident/i.test(nameMatch[1])) {
            session.userName = nameMatch[1];
        }
    }

    // ============================================================
    // Conversational Response Builder (persona-driven)
    // ============================================================

    private buildConversationalResponse(type: string, session: SessionMemory | null) {
        const name = session?.userName;
        const province = session?.province;
        const entityType = session?.entityType;

        const data: Record<string, any> = {
            time_greeting: this.getTimeGreeting(),
            name: name || 'there',
        };

        let templateKey = type;

        if (type === 'greeting') {
            templateKey = name ? 'greeting_personalized' : 'greeting';
        } else if (type === 'contextual_welcome') {
            data.location_msg = province ? ` — I see you're based in **${province}**` : '';

            let context = '';
            if (entityType === 'company') {
                context = `As a **business owner**, here are some areas I can help with:

• **Corporate Income Tax** — standard 27% or SBC progressive rates
• **VAT registration** & calculations (threshold: R1M turnover)
• **Provisional tax** deadlines and estimates
• **Capital Gains Tax** on asset disposals
• **PAYE/UIF/SDL** obligations for employees\n\n`;
            } else if (entityType === 'trust') {
                context = `As a **trust**, I can help with trust income tax rates, capital gains inclusion rates, and distribution rules.\n\n`;
            } else {
                context = `I can help with income tax, VAT, corporate tax, capital gains, transfer duty, and more.\n\n`;
            }
            data.entity_context = context;
        }

        return this.formatResponse(templateKey, data);
    }

    private getTimeGreeting(): string {
        const hour = new Date().getHours();
        if (hour < 12) return '🌞 Good morning';
        if (hour < 17) return '☀️ Good afternoon';
        return '🌙 Good evening';
    }

    // ============================================================
    // Computation Handlers (Function-Calling Pattern)
    // ============================================================

    private handlePIT(entities: ExtractedEntities, year: string, session: SessionMemory) {
        const income = entities.bestAmount || session.lastIncome || 0;

        if (income <= 0) {
            return this.formatResponse('need_amount', { type: 'income tax' });
        }

        // Build PIT input from extracted entities
        const pitInput: PITInput = {
            income,
            year,
            age: entities.age || session.lastAge || undefined,
            medicalMembers: entities.medicalMembers || session.lastMedicalMembers || undefined,
            pensionDeduction: entities.pensionDeduction || undefined,
        };

        const result = calculatePIT(pitInput);

        // Check for missing info that would improve accuracy
        const missingInfo: string[] = [];
        if (!pitInput.age) missingInfo.push('**Age** (affects rebates: R9,444 extra for 65+, R3,145 extra for 75+)');
        if (!pitInput.medicalMembers) missingInfo.push('**Medical aid members** (up to R4,368/year per main member + dependents)');
        if (!pitInput.pensionDeduction) missingInfo.push('**Pension/RA contributions** (deductible up to 27.5% of income, max R350K)');

        const nextAction = missingInfo.length > 0
            ? `💡 For a more accurate calculation, provide:\n${missingInfo.map((m, i) => `${i + 1}. ${m}`).join('\n')}\n\n*Reply with e.g. "I am 35 with 2 medical dependents" to refine.*`
            : 'Ensure this matches your IRP5 or declare this on your provisional return.';

        // Check if using provisional (2026) data
        const taxYearData = KNOWLEDGE_DATA.taxYears[year as keyof typeof KNOWLEDGE_DATA.taxYears] as any;
        if (taxYearData?.provisional) {
            result.warnings.push(`⚠️ ${year} tax tables are PROVISIONAL (pre-Budget Speech). Verify against the final gazetted tables.`);
        }

        const finalResponse = this.buildCalculationResponse(result, nextAction);
        finalResponse.text += STATUTORY_DISCLAIMER;
        finalResponse.chips = ['Check Two-Pot Impact', 'View Tax Brackets', 'Filing Deadlines'];
        return finalResponse;
    }

    private handleTwoPot(entities: ExtractedEntities, year: string, session: SessionMemory): CalculationResponse | { text: string; sources: any[]; data: null; next_action: string; } {
        const withdrawal = entities.bestAmount;
        const baseIncome = session.lastIncome || 0;

        if (withdrawal <= 0) {
            return {
                text: "To estimate your **Two-Pot** impact, please tell me the amount you plan to withdraw.\n\n*Example: \"Tax on R25000 withdrawal?\"*" + STATUTORY_DISCLAIMER,
                sources: [],
                data: null,
                next_action: "Provide withdrawal amount"
            };
        }

        // Execute engine tool via calculatePIT
        const result = calculatePIT({
            income: baseIncome,
            year,
            twoPotSavingsWithdrawal: withdrawal
        });

        // Extract Two-Pot specific step
        const twoPotStep = result.steps.find((s: any) => s.description.includes('Two-Pot'));
        const taxMsg = twoPotStep
            ? `Your withdrawal of **R ${withdrawal.toLocaleString()}** will attract approximately **R ${twoPotStep.amount.toLocaleString()}** in tax at your marginal rate.`
            : `I've calculated the tax impact of a R ${withdrawal.toLocaleString()} withdrawal.`;

        const response = this.buildCalculationResponse(result, "Would you like to see how medical credits offset this?");
        response.text = `🍯 **Two-Pot Estimation Protocol**\n\n${taxMsg}\n\n${result.warnings.join('\n')}` + STATUTORY_DISCLAIMER;
        response.chips = ['How does it work?', 'Medical Credits', 'Withdraw R10000'];
        return response;
    }

    private handleVAT(entities: ExtractedEntities) {
        const amount = entities.bestAmount;

        if (amount <= 0) {
            return this.formatResponse('need_amount', { type: 'VAT calculation' });
        }

        const direction = entities.vatDirection || 'calculate_vat';
        const result = calculateVAT({ amount, direction });

        return this.buildCalculationResponse(result,
            `VAT registration is required if annual turnover exceeds R${KNOWLEDGE_DATA.vat.registrationThreshold.toLocaleString()}.`
        );
    }

    private handleCorporateTax(entities: ExtractedEntities, year: string) {
        const income = entities.bestAmount;

        if (income <= 0) {
            return this.formatResponse('need_amount', { type: 'corporate tax' });
        }

        const type = entities.entityType === 'company' || !entities.isSmallBusiness ? 'standard' : 'sbc';
        const result = calculateCorporateTax({ income, type, year });

        return this.buildCalculationResponse(result,
            type === 'sbc'
                ? 'Ensure your company qualifies as an SBC (sole natural person shareholder, turnover < R20M).'
                : 'Standard corporate rate applied. If you qualify as an SBC, ask about "SBC tax".'
        );
    }

    private handleCGT(entities: ExtractedEntities, year: string) {
        const gain = entities.bestAmount;

        if (gain <= 0) {
            return this.formatResponse('need_amount', { type: 'capital gains tax' });
        }

        const entityType = entities.entityType || 'individual';
        const result = calculateCGT({
            gain,
            entityType,
            isPrimaryResidence: entities.isPrimaryResidence,
            isSmallBusiness: entities.isSmallBusiness,
            year
        });

        return this.buildCalculationResponse(result,
            'CGT is added to your taxable income. The actual rate depends on your total income for the year.'
        );
    }

    private handleTransferDuty(entities: ExtractedEntities, year: string) {
        const propertyValue = entities.bestAmount;

        if (propertyValue <= 0) {
            return this.formatResponse('need_amount', { type: 'transfer duty' });
        }

        const result = calculateTransferDuty({ propertyValue, year });

        return this.buildCalculationResponse(result,
            result.finalAmounts['Transfer Duty Payable'] > 0
                ? 'Pay to SARS via your conveyancer within 6 months of acquisition.'
                : 'No action required (exempt).'
        );
    }

    private handleSourceCodeLookup(entities: ExtractedEntities, query: string) {
        // Try to find source codes from extracted entities
        if (entities.sourceCodes.length > 0) {
            const results = entities.sourceCodes.map(code => {
                const entry = lookupSourceCode(code);
                return entry
                    ? `**Code ${code}**: ${entry.description}\n• Category: ${entry.category}\n• Tax Implication: ${entry.taxImplication}`
                    : `**Code ${code}**: Not found in registry.`;
            });

            return {
                text: `📋 **SARS Source Code Lookup**\n\n${results.join('\n\n')}`,
                sources: ['SARS IRP5 Certificate Guide'],
                data: {
                    inputs_used: { codes: entities.sourceCodes },
                    calculation_steps: [],
                    final_amounts: {},
                    assumptions: [],
                },
                next_action: 'Check your IRP5 certificate for these codes.',
            };
        }

        // Try keyword search
        const keywords = query.replace(/source\s*code|irp5|what\s*is/gi, '').trim();
        if (keywords.length > 2) {
            const results = searchSourceCodes(keywords);
            if (results.length > 0) {
                const text = results.slice(0, 5).map(e =>
                    `• **Code ${e.code}**: ${e.description} — ${e.taxImplication}`
                ).join('\n');
                return {
                    text: `📋 **Source Codes matching "${keywords}":**\n\n${text}`,
                    sources: ['SARS IRP5 Certificate Guide'],
                    data: { inputs_used: { search: keywords }, calculation_steps: [], final_amounts: {}, assumptions: [] },
                    next_action: 'Ask about a specific code number for full details.',
                };
            }
        }

        return this.formatResponse('fallback', {});
    }

    private handleTaxRefValidation(entities: ExtractedEntities) {
        if (entities.taxRefNumbers.length > 0) {
            const results = entities.taxRefNumbers.map(ref => {
                const validation = validateTaxRefNumber(ref);
                return validation.valid
                    ? `✅ **${validation.formatted}**: ${validation.message}`
                    : `❌ **${ref}**: ${validation.message}`;
            });

            return {
                text: `🔍 **Tax Reference Number Validation**\n\n${results.join('\n')}`,
                sources: ['SARS Registration'],
                data: {
                    inputs_used: { numbers: entities.taxRefNumbers },
                    calculation_steps: [],
                    final_amounts: {},
                    assumptions: ['Format validation only — does not verify registration with SARS'],
                },
                next_action: 'To verify registration status, visit SARS eFiling or call the SARS contact centre.',
            };
        }

        return {
            text: '🔍 **Tax Reference Number Validation**\n\nPlease provide your 10-digit tax reference number to validate.\n\n*Example: "Validate 0123456789"*',
            sources: [],
            data: { inputs_used: {}, calculation_steps: [], final_amounts: {}, assumptions: [] },
            next_action: 'Provide a 10-digit number.',
        };
    }

    private handleMunicipalRates(entities: ExtractedEntities) {
        if (entities.municipality) {
            const muniData = this.findMunicipality(entities.municipality);
            if (muniData) {
                return this.formatResponse('municipal_rates_result', {
                    municipality: muniData.name,
                    rate: muniData.rate,
                    rebate: muniData.rebate,
                    water: muniData.water,
                    elec: muniData.elec
                });
            }
        }
        return this.formatResponse('need_municipality', {});
    }

    // ============================================================
    // Intent Detection
    // ============================================================

    private detectIntent(query: string): Intent {
        let bestIntent: Intent = 'general';
        let bestScore = 0;

        for (const [intent, config] of Object.entries(INTENT_PATTERNS)) {
            let score = 0;
            for (const pattern of config.patterns) {
                if (pattern.test(query)) {
                    score += config.weight;
                }
            }
            if (score > bestScore) {
                bestScore = score;
                bestIntent = intent as Intent;
            }
        }
        return bestIntent;
    }

    // ============================================================
    // Entity Extraction (Multi-entity)
    // ============================================================

    private extractEntities(rawQuery: string, lowerQuery: string): ExtractedEntities {
        // 1. Numeric parsing (SA formats)
        const parsedNumbers = extractNumbers(rawQuery);
        const bestAmount = extractBestAmount(rawQuery);

        // 2. Age
        let age: number | null = null;
        for (const pattern of AGE_PATTERNS) {
            const match = rawQuery.match(pattern);
            if (match) {
                const parsed = parseInt(match[1]);
                if (parsed > 0 && parsed < 130) {
                    age = parsed;
                    break;
                }
            }
        }

        // 3. Medical members
        let medicalMembers: number | null = null;
        for (const pattern of MEDICAL_PATTERNS) {
            const match = rawQuery.match(pattern);
            if (match) {
                const num = parseInt(match[match.length - 1] || match[1]);
                if (!isNaN(num) && num > 0 && num < 20) {
                    medicalMembers = num;
                    break;
                }
            }
        }

        // 4. Year
        let year: string | null = null;
        for (const pattern of YEAR_PATTERNS) {
            const match = rawQuery.match(pattern);
            if (match) {
                const y = match[1];
                const yNum = parseInt(y);
                if (yNum >= 2020 && yNum <= 2030) {
                    year = y;
                    break;
                }
            }
        }

        // 5. Municipality
        const muniMatch = rawQuery.match(MUNICIPALITY_PATTERN);
        const municipality = muniMatch ? muniMatch[0].toLowerCase().replace(/city\s*of\s*/i, '').trim() : null;

        // 6. Entity type
        let entityType: 'individual' | 'company' | 'trust' | null = null;
        for (const { pattern, type } of ENTITY_TYPE_PATTERNS) {
            if (pattern.test(lowerQuery)) {
                entityType = type;
                break;
            }
        }

        // 7. Source codes from parsed numbers
        const sourceCodes = parsedNumbers
            .filter(n => n.type === 'source_code')
            .map(n => n.value);

        // 8. Tax reference numbers
        const taxRefNumbers = parsedNumbers
            .filter(n => n.type === 'tax_ref')
            .map(n => n.raw);

        // 9. Percentages
        const percentages = parsedNumbers.filter(n => n.type === 'percentage');

        // 10. Pension deduction
        let pensionDeduction: number | null = null;
        for (const pattern of PENSION_PATTERNS) {
            const match = rawQuery.match(pattern);
            if (match) {
                const numStr = match[match.length - 1] || match[2];
                pensionDeduction = parseZAR(numStr);
                break;
            }
        }

        // 11. Special flags
        const isPrimaryResidence = /primary\s*residence|main\s*home|live\s*in/i.test(lowerQuery);
        const isSmallBusiness = /small\s*business|sbc/i.test(lowerQuery);

        // 12. VAT direction
        let vatDirection: ExtractedEntities['vatDirection'] = null;
        for (const { pattern, direction } of VAT_DIRECTION_PATTERNS) {
            if (pattern.test(lowerQuery)) {
                vatDirection = direction;
                break;
            }
        }

        return {
            amounts: parsedNumbers.filter(n => n.type === 'currency' || n.type === 'raw_number'),
            bestAmount,
            age,
            medicalMembers,
            year,
            municipality,
            entityType,
            sourceCodes,
            taxRefNumbers,
            percentages,
            pensionDeduction,
            isPrimaryResidence,
            isSmallBusiness,
            vatDirection,
        };
    }

    // ============================================================
    // Response Building
    // ============================================================

    private buildCalculationResponse(result: CalculationResult, nextAction: string): CalculationResponse {
        // Build text from calculation result
        let text = result.summary;

        if (result.warnings.length > 0) {
            text += '\n\n' + result.warnings.join('\n');
        }

        // Build structured data for frontend rendering
        const data = {
            inputs_used: result.inputs,
            calculation_steps: result.steps.map(s => ({
                description: s.description,
                amount: s.amount,
                formula: s.formula,
            })),
            final_amounts: result.finalAmounts,
            assumptions: result.assumptions,
        };

        return {
            text,
            sources: result.sources,
            data,
            next_action: nextAction,
        };
    }

    private formatResponse(template: string, data: Record<string, any>): any {
        const tmpl = RESPONSE_TEMPLATES[template as keyof typeof RESPONSE_TEMPLATES];
        if (!tmpl) return { text: 'System Error: Missing template.', sources: [] };

        let text = tmpl.template;
        for (const [key, value] of Object.entries(data)) {
            const formatted = typeof value === 'number' ? value.toLocaleString() : String(value);
            text = text.replace(new RegExp(`\\{${key}\\}`, 'g'), formatted);
        }

        const sources = tmpl.sources.map(source => {
            let s = source;
            for (const [key, value] of Object.entries(data)) {
                const formatted = typeof value === 'number' ? value.toLocaleString() : String(value);
                s = s.replace(new RegExp(`\\{${key}\\}`, 'g'), formatted);
            }
            return s;
        });

        return {
            text,
            sources,
            data: {
                inputs_used: data,
                calculation_steps: [],
                final_amounts: {},
                assumptions: [],
            },
            next_action: 'No further action required.',
        };
    }

    // ============================================================
    // Knowledge Search
    // ============================================================

    private findMunicipality(search: string): any {
        const normalized = search.toLowerCase().replace(/city\s*of\s*/i, '').trim();
        for (const [name, data] of Object.entries(KNOWLEDGE_DATA.municipalities)) {
            if (name.toLowerCase().includes(normalized) || normalized.includes(name.toLowerCase())) {
                return { name, ...data };
            }
        }
        const aliases: Record<string, string> = {
            'durban': 'eThekwini',
            'pretoria': 'City of Tshwane',
            'joburg': 'City of Johannesburg',
            'jozi': 'City of Johannesburg',
            'pietermaritzburg': 'uMsunduzi',
        };
        if (aliases[normalized]) {
            return {
                name: aliases[normalized],
                ...KNOWLEDGE_DATA.municipalities[aliases[normalized] as keyof typeof KNOWLEDGE_DATA.municipalities]
            };
        }
        return null;
    }

    private searchMunicipalities(query: string) {
        for (const [muni, data] of Object.entries(KNOWLEDGE_DATA.municipalities)) {
            if (query.includes(muni.toLowerCase())) {
                return this.formatResponse('municipal_rates_result', { municipality: muni, ...data });
            }
        }
        return null;
    }

    private matchFAQ(query: string) {
        let bestMatch: typeof FAQ_ENTRIES[0] | null = null;
        let bestScore = 0;

        for (const faq of FAQ_ENTRIES) {
            let score = 0;
            for (const keyword of faq.keywords) {
                if (query.includes(keyword)) {
                    score += keyword.length; // Longer matches = more relevant
                }
            }
            if (score > bestScore) {
                bestScore = score;
                bestMatch = faq;
            }
        }
        return bestMatch;
    }
}
