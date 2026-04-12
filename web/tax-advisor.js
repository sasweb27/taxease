// ==========================================
// TAXEASE ADVANCED SA TAX INTELLIGENCE ENGINE
// ==========================================
// Role: Senior SA Tax Consultant (CA(SA) / Registered Tax Practitioner)
// Context: 2024–2027 South African Fiscal Landscape (Post-GNU Budget)
// Self-contained, client-side. No backend required.
// ==========================================

function indexKnowledgeBase() {
    console.log('[TaxAdvisor] SA Tax Intelligence Engine ready. Year:', typeof CURRENT_TAX_YEAR !== 'undefined' ? CURRENT_TAX_YEAR : '2025');
}

// ==========================================
// AMOUNT PARSER — Universal SA Currency Normalizer
// Handles: R500k, R1.2m, half a million, 500 000,
//          R2,500,000, "a million rand", "quarter mil", etc.
// ==========================================
const AmountParser = {
    // Word-to-number map
    _wordNums: {
        'zero': 0, 'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5,
        'six': 6, 'seven': 7, 'eight': 8, 'nine': 9, 'ten': 10,
        'eleven': 11, 'twelve': 12, 'thirteen': 13, 'fourteen': 14, 'fifteen': 15,
        'sixteen': 16, 'seventeen': 17, 'eighteen': 18, 'nineteen': 19,
        'twenty': 20, 'thirty': 30, 'forty': 40, 'fifty': 50,
        'sixty': 60, 'seventy': 70, 'eighty': 80, 'ninety': 90
    },

    _multiplierWords: {
        'hundred': 100, 'thousand': 1000, 'k': 1000,
        'million': 1000000, 'mil': 1000000, 'm': 1000000,
        'billion': 1000000000, 'b': 1000000000
    },

    // Colloquial phrases
    _phrases: [
        { pattern: /\b(?:a\s+)?quarter\s+(?:of\s+a\s+)?(?:mil(?:lion)?|m)\b/i, value: 250000 },
        { pattern: /\bhalf\s+(?:a\s+)?(?:mil(?:lion)?|m)\b/i, value: 500000 },
        { pattern: /\bthree[\s-]?quarter(?:s)?\s+(?:of\s+a\s+)?(?:mil(?:lion)?|m)\b/i, value: 750000 },
        { pattern: /\ba\s+mil(?:lion)?\b/i, value: 1000000 },
        { pattern: /\bhalf\s+(?:a\s+)?billion\b/i, value: 500000000 },
    ],

    /**
     * Normalize a single amount string to a number.
     * Handles: "500k", "1.2m", "R 500 000", "R500,000", "R2.5mil", etc.
     */
    normalize(text) {
        if (text == null) return NaN;
        let s = String(text).trim().toLowerCase();

        // Check colloquial phrases first
        for (const p of this._phrases) {
            if (p.pattern.test(s)) return p.value;
        }

        // Strip currency prefix
        s = s.replace(/^r\s*/i, '');

        // Handle "X.Y k/m/mil/million/b/billion" or "Xk", "Xm" etc.
        const shorthandMatch = s.match(/^([\d\s,]+(?:\.\d+)?)\s*(k|m|mil|million|b|billion|thousand|hundred)\b/i);
        if (shorthandMatch) {
            const num = parseFloat(shorthandMatch[1].replace(/[\s,]/g, ''));
            const suffix = shorthandMatch[2].toLowerCase();
            const mult = this._multiplierWords[suffix] || 1;
            if (!isNaN(num)) return Math.round(num * mult);
        }

        // Handle plain numbers: "500000", "500 000", "500,000", "500,000.00"
        const cleaned = s.replace(/[\s,]/g, '');
        const num = parseFloat(cleaned);
        if (!isNaN(num) && num > 0) return Math.round(num);

        return NaN;
    },

    /**
     * Extract ALL monetary amounts from a text string.
     * Returns array of { raw, value, startIndex }.
     */
    extractAll(text) {
        if (!text) return [];
        const results = [];
        const t = text.toLowerCase();

        // 1. Check colloquial phrases
        for (const p of this._phrases) {
            const m = t.match(p.pattern);
            if (m) {
                results.push({ raw: m[0], value: p.value, startIndex: m.index });
            }
        }

        // 2. Pattern: R-prefixed amounts with optional suffix (R500k, R1.2m, R 500 000)
        const rPrefixed = /r\s*([\d]+(?:[\s,]\d{3})*(?:\.\d+)?)\s*(k|m|mil|million|b|billion|thousand)?\b/gi;
        let match;
        while ((match = rPrefixed.exec(text)) !== null) {
            const numPart = match[1].replace(/[\s,]/g, '');
            const suffix = (match[2] || '').toLowerCase();
            let val = parseFloat(numPart);
            if (!isNaN(val)) {
                if (suffix && this._multiplierWords[suffix]) {
                    val = Math.round(val * this._multiplierWords[suffix]);
                } else {
                    val = Math.round(val);
                }
                if (val > 0 && !results.some(r => Math.abs(r.value - val) < 1)) {
                    results.push({ raw: match[0], value: val, startIndex: match.index });
                }
            }
        }

        // 3. Pattern: standalone numbers with suffix (500k, 1.2m, 1.5million)
        const standalone = /\b([\d]+(?:[\s,]\d{3})*(?:\.\d+)?)\s*(k|m|mil|million|b|billion|thousand)\b/gi;
        while ((match = standalone.exec(text)) !== null) {
            const numPart = match[1].replace(/[\s,]/g, '');
            const suffix = match[2].toLowerCase();
            let val = parseFloat(numPart);
            if (!isNaN(val) && this._multiplierWords[suffix]) {
                val = Math.round(val * this._multiplierWords[suffix]);
                if (val > 0 && !results.some(r => Math.abs(r.value - val) < 1)) {
                    results.push({ raw: match[0], value: val, startIndex: match.index });
                }
            }
        }

        // 4. Pattern: plain large numbers (R 500 000 or 500000 or 500,000) — only if > 100 to avoid noise
        const plainNums = /\b([\d]{1,3}(?:[\s,]\d{3})+(?:\.\d{1,2})?)\b/g;
        while ((match = plainNums.exec(text)) !== null) {
            const val = Math.round(parseFloat(match[1].replace(/[\s,]/g, '')));
            if (val > 100 && !results.some(r => Math.abs(r.value - val) < 1)) {
                results.push({ raw: match[0], value: val, startIndex: match.index });
            }
        }

        return results.sort((a, b) => a.startIndex - b.startIndex);
    },

    /**
     * Extract an income amount from a natural language query.
     * Returns { income, isMonthly } or null.
     */
    extractIncome(query) {
        const q = query.toLowerCase().trim();

        // Bail out if query is explicitly asking for another tax type that isn't income tax
        if (/\b(vat|transfer duty|cgt|capital gain|two.?pot|withdraw.*retire)\b/i.test(q)) {
            return null;
        }

        // Step 1: Try colloquial phrases first
        for (const p of this._phrases) {
            if (p.pattern.test(q)) {
                const isMonthly = /month|pm|p\.m|per\s*month/i.test(q);
                return { income: isMonthly ? p.value * 12 : p.value, isMonthly };
            }
        }

        // Step 2: Try R-prefixed with suffix (R500k, R1.2m, R 500k)
        const rSuffix = q.match(/r\s*([\d]+(?:[.,]\d+)?)\s*(k|m|mil|million|b|billion|thousand)/i);
        if (rSuffix) {
            const num = parseFloat(rSuffix[1].replace(/,/g, ''));
            const suffix = rSuffix[2].toLowerCase();
            const mult = this._multiplierWords[suffix] || 1;
            const val = Math.round(num * mult);
            if (val > 0) {
                const isMonthly = /month|pm|p\.m|per\s*month/i.test(q);
                return { income: isMonthly || val < 20000 ? val * 12 : val, isMonthly: isMonthly || val < 20000 };
            }
        }

        // Step 3: Try standalone number with suffix (500k, 1.2m)
        const standaloneSuffix = q.match(/\b([\d]+(?:[.,]\d+)?)\s*(k|m|mil|million|b|billion|thousand)\b/i);
        if (standaloneSuffix) {
            const num = parseFloat(standaloneSuffix[1].replace(/,/g, ''));
            const suffix = standaloneSuffix[2].toLowerCase();
            const mult = this._multiplierWords[suffix] || 1;
            const val = Math.round(num * mult);
            if (val > 0) {
                const isMonthly = /month|pm|p\.m|per\s*month/i.test(q);
                return { income: isMonthly || val < 20000 ? val * 12 : val, isMonthly: isMonthly || val < 20000 };
            }
        }

        // Step 4: Try R-prefixed plain numbers (R500000, R 500 000, R500,000)
        const rPlain = q.match(/r\s*([\d]+(?:[\s,]\d{3})*(?:\.\d{1,2})?)/i);
        if (rPlain) {
            const val = Math.round(parseFloat(rPlain[1].replace(/[\s,]/g, '')));
            if (val > 0) {
                const isMonthly = /month|pm|p\.m|per\s*month/i.test(q);
                return { income: isMonthly || val < 20000 ? val * 12 : val, isMonthly: isMonthly || val < 20000 };
            }
        }

        // Step 5: Try contextual patterns like "tax on 500000", "earn 30000"
        const contextual = q.match(/(?:tax\s+on|earn(?:ing)?|income\s+(?:of|is)?|salary\s+(?:of|is)?|mak(?:e|ing)|get(?:ting)?|calculate\s+(?:tax|pit)\s+.*?)\s*([\d]+(?:[\s,]\d{3})*(?:\.\d{1,2})?)(?!\s*(?:k|m|mil|million|b|billion|thousand))/i);
        if (contextual) {
            const val = Math.round(parseFloat(contextual[1].replace(/[\s,]/g, '')));
            if (val > 0) {
                const isMonthly = /month|pm|p\.m|per\s*month/i.test(q);
                return { income: isMonthly || val < 20000 ? val * 12 : val, isMonthly: isMonthly || val < 20000 };
            }
        }

        // Step 6: Try any standalone large number in the query (when intent is clear from context)
        const anyNum = q.match(/(?:^|\s)([\d]+(?:[\s,]\d{3})*)(?!\s*(?:k|m|mil|million|b|billion|thousand))(?=$|\s|[^a-z0-9])/i);
        if (anyNum) {
            const val = Math.round(parseFloat(anyNum[1].replace(/[\s,]/g, '')));
            // Only accept if query clearly implies a tax/income context
            if (val > 0 && /\b(tax|income|earn|salary|pay|paye|calculate|compute|how much|owe|refund)\b/i.test(q)) {
                const isMonthly = /month|pm|p\.m|per\s*month/i.test(q);
                return { income: isMonthly || val < 20000 ? val * 12 : val, isMonthly: isMonthly || val < 20000 };
            }
        }

        return null;
    },

    /**
     * Extract a single amount from a query (for non-income contexts like transfer duty, VAT, etc.)
     * Returns the numeric value or null.
     */
    extractAmount(query) {
        const q = query.toLowerCase().trim();

        // Colloquial phrases
        for (const p of this._phrases) {
            if (p.pattern.test(q)) return p.value;
        }

        // R-prefixed with suffix
        const rSuffix = q.match(/r\s*([\d]+(?:[.,]\d+)?)\s*(k|m|mil|million|b|billion|thousand)/i);
        if (rSuffix) {
            const num = parseFloat(rSuffix[1].replace(/,/g, ''));
            const suffix = rSuffix[2].toLowerCase();
            return Math.round(num * (this._multiplierWords[suffix] || 1));
        }

        // Standalone with suffix
        const standSuffix = q.match(/\b([\d]+(?:[.,]\d+)?)\s*(k|m|mil|million|b|billion|thousand)\b/i);
        if (standSuffix) {
            const num = parseFloat(standSuffix[1].replace(/,/g, ''));
            const suffix = standSuffix[2].toLowerCase();
            return Math.round(num * (this._multiplierWords[suffix] || 1));
        }

        // R-prefixed plain
        const rPlain = q.match(/r\s*([\d]+(?:[\s,]\d{3})*(?:\.\d{1,2})?)/i);
        if (rPlain) {
            return Math.round(parseFloat(rPlain[1].replace(/[\s,]/g, '')));
        }

        // Any standalone number
        const anyNum = q.match(/\b([\d]+(?:[\s,]\d{3})*)\b/);
        if (anyNum) {
            const val = Math.round(parseFloat(anyNum[1].replace(/[\s,]/g, '')));
            if (val > 0) return val;
        }

        return null;
    }
};

// Expose globally for testing
if (typeof window !== 'undefined') window.AmountParser = AmountParser;
else if (typeof global !== 'undefined') global.AmountParser = AmountParser;

// ==========================================
// PROMPT ANALYZER - Breaks down complex queries
// ==========================================
const PromptAnalyzer = {
    // Break down a complex query into sub-questions
    decompose(query) {
        const q = query.toLowerCase().trim();
        const subQueries = [];

        // Check for multiple questions separated by 'and', 'also', 'plus'
        const connectors = [' and ', ' also ', ' plus ', ' as well as ', ' besides '];
        let parts = [q];

        for (const connector of connectors) {
            const newParts = [];
            for (const part of parts) {
                if (part.includes(connector)) {
                    newParts.push(...part.split(connector).map(p => p.trim()).filter(p => p));
                } else {
                    newParts.push(part);
                }
            }
            parts = newParts;
        }

        // Check for question patterns
        const questionPatterns = [
            /what is (.+?)\?/gi,
            /how (?:do|does|can|should|would|will) (.+?)\?/gi,
            /when (?:is|do|does|will) (.+?)\?/gi,
            /where (?:is|can|do) (.+?)\?/gi,
            /why (?:is|do|does) (.+?)\?/gi,
            /can i (.+?)\?/gi
        ];

        for (const pattern of questionPatterns) {
            const matches = [...q.matchAll(pattern)];
            for (const match of matches) {
                if (match[1] && !subQueries.includes(match[0])) {
                    subQueries.push(match[0]);
                }
            }
        }

        return parts.length > 1 ? parts : (subQueries.length > 0 ? subQueries : null);
    },

    // Extract key entities from query
    extractEntities(query) {
        const entities = {
            amounts: [],
            dates: [],
            ages: [],
            taxTypes: [],
            locations: []
        };

        // Extract monetary amounts (using AmountParser for full shorthand support)
        const parsedAmounts = AmountParser.extractAll(query);
        for (const pa of parsedAmounts) {
            if (pa.value > 0) entities.amounts.push(pa.value);
        }

        // Extract ages
        const ageMatch = query.match(/(\d{1,3})\s*(?:years?\s*old|yo|age)/i);
        if (ageMatch) {
            entities.ages.push(parseInt(ageMatch[1]));
        }

        // Extract tax types
        const taxTypes = ['vat', 'income tax', 'cgt', 'capital gains', 'transfer duty',
            'dividends tax', 'estate duty', 'donations tax', 'paye',
            'provisional tax', 'two-pot', 'retirement'];
        for (const type of taxTypes) {
            if (query.toLowerCase().includes(type)) {
                entities.taxTypes.push(type);
            }
        }

        // Extract locations/municipalities
        const locations = ['johannesburg', 'cape town', 'durban', 'pretoria', 'ekurhuleni',
            'gauteng', 'western cape', 'kwazulu-natal', 'eastern cape'];
        for (const loc of locations) {
            if (query.toLowerCase().includes(loc)) {
                entities.locations.push(loc);
            }
        }

        return entities;
    },

    // Determine if query needs calculation
    needsCalculation(query) {
        return /\b(calculate|compute|how much|what (?:is|will|would) (?:my|the) tax|tax on|owe|pay|refund|deduction|credit)\b/i.test(query);
    },

    // Determine query complexity
    getComplexity(query) {
        const wordCount = query.split(/\s+/).length;
        const hasMultipleQuestions = /(?:what|how|when|where|why|can|should|do|does|is|are).*(?:and|also|plus|as well)/i.test(query);
        const hasNumbers = /\d+/.test(query);

        if (wordCount > 20 || hasMultipleQuestions) return 'complex';
        if (wordCount > 10 || hasNumbers) return 'moderate';
        return 'simple';
    }
};

// ==========================================
// CONVERSATION ENGINE — adds personality,
// memory, follow-ups, and progressive disclosure
// ==========================================
const ConversationEngine = {
    // Random picker helper
    pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; },

    // Openers by mood
    openers: {
        neutral: [
            "Here's what you need to know:",
            "Let me break that down for you.",
            "Good question — here are the details:",
            "Sure thing, here's the breakdown:",
            "Alright, let's walk through this together."
        ],
        warm: [
            "Great question! 😊",
            "Glad you asked about this!",
            "That's a really common question — let me help.",
            "Absolutely, let me explain.",
            "Happy to help with that!"
        ],
        empathy: [
            "I understand this can feel stressful — let me walk you through it.",
            "You're not alone in wondering about this. Here's what applies:",
            "This is a tricky area — let me make it clearer for you.",
            "I know dealing with SARS can be daunting. Here's the situation:",
            "You're doing the right thing by checking. Let me explain."
        ],
        followUp: [
            "Building on what we just discussed:",
            "Good follow-up! Here's the related info:",
            "Continuing from our conversation:",
            "That connects nicely to what we covered — here's more:",
            "Great question to follow up with:"
        ],
        returning: [
            "Welcome back! Let me help with that.",
            "Another good question — here you go:",
            "Still here to help! Here's what I've got:"
        ]
    },

    // Transition phrases
    transitions: [
        "\n\n💡 *By the way — this relates to ",
        "\n\n🔗 *This connects to ",
        "\n\n📎 *Related topic: "
    ],

    // Topic labels for follow-up context
    topicLabels: {
        'income_tax': 'income tax', 'brackets': 'tax brackets', 'rebates': 'tax rebates',
        'thresholds': 'tax thresholds', 'vat': 'VAT', 'cgt': 'capital gains tax',
        'transfer_duty': 'transfer duty', 'two_pot': 'Two-Pot retirement',
        'medical': 'medical tax credits', 'retirement': 'retirement deductions',
        'filing': 'filing deadlines', 'provisional': 'provisional tax',
        'crypto': 'cryptocurrency tax', 'municipal': 'municipal rates',
        'travel': 'travel allowance', 'donations': 'donations tax',
        'estate': 'estate duty', 'corporate': 'corporate tax',
        'dividends': 'dividends tax', 'interest': 'interest exemption',
        'tfsa': 'tax-free savings', 'solar': 'solar deductions',
        'expat': 'expatriate tax', 'foreign_credit': 'foreign tax credits',
        'tcs': 'tax compliance', 'penalties': 'penalties & interest',
        'payment': 'payment arrangements', 'source_codes': 'IRP5 source codes',
        'efiling': 'SARS eFiling', 'objections': 'objections & appeals',
        'uif_sdl': 'UIF & SDL', 'avoidance': 'tax compliance warning',
        'fais': 'FAIS disclosure', 'exemptions': 'tax exemptions',
        'bracket_creep': 'bracket creep'
    },

    // Follow-up patterns
    isFollowUp(query) {
        return /^(what about|how about|and (?:if|what|how)|tell me more|more (?:about|on|details)|expand|explain (?:more|further)|go (?:on|deeper)|but what|what if|how does that|can you explain|elaborate)/i.test(query)
            || /^(it|that|this|those|the same|them)\b/i.test(query)
            || query.split(/\s+/).length <= 4;
    },

    // Detect if query is ambiguous (matches too broadly)
    isAmbiguous(query) {
        const q = query.toLowerCase().trim();
        const vague = /^(tax|help|money|calculate|what|how|tell me|explain|info|information|question|query)$/i;
        const reflectsGreeting = /^(hi|hello|hey|howzit|good\s*(morning|afternoon|evening))\b/i.test(q);
        
        return (vague.test(q) || q.split(/\s+/).length <= 1) && !reflectsGreeting;
    },

    // Get opener based on context
    getOpener(context, topic) {
        if (!context) return this.pick(this.openers.neutral);

        // Empathy topics
        const empathyTopics = ['penalties', 'avoidance', 'payment', 'objections'];
        if (empathyTopics.includes(topic)) return this.pick(this.openers.empathy);

        // Follow-up
        if (context.lastTopic && this.isFollowUp(context.lastQuery || '')) {
            return this.pick(this.openers.followUp);
        }

        // Deep conversation (5+ messages)
        if (context.messageCount > 5) return this.pick(this.openers.returning);

        // First few messages
        if (context.messageCount <= 2) return this.pick(this.openers.warm);

        return this.pick(this.openers.neutral);
    },

    // Suggest related topics not yet discussed
    getRelatedChips(topic, discussed) {
        const relations = {
            'income_tax': ['Tax brackets', 'Medical credits', 'Retirement deductions'],
            'brackets': ['Tax on R500,000', 'Rebates explained', 'Bracket creep'],
            'vat': ['Corporate tax', 'Filing deadlines', 'VAT registration'],
            'cgt': ['Transfer duty', 'Primary residence exclusion', 'Tax-free savings'],
            'two_pot': ['Retirement deductions', 'Tax on R50,000 withdrawal', 'Tax brackets'],
            'filing': ['Penalties & interest', 'Provisional tax', 'eFiling guide'],
            'penalties': ['Payment arrangement', 'VDP explained', 'Filing deadlines'],
            'crypto': ['CGT explained', 'Tax brackets', 'Filing deadlines'],
            'medical': ['Tax rebates', 'Retirement deductions', 'Tax on R400,000'],
            'transfer_duty': ['CGT on property', 'Municipal rates', 'Tax brackets'],
            'municipal': ['Rates estimator', 'Objection builder', 'Transfer duty']
        };
        const defaults = ['Tax on R500,000', 'Filing deadlines', 'Two-Pot explained'];
        const suggestions = relations[topic] || defaults;
        // Filter out already-discussed topics (basic filter)
        return suggestions.filter(s => !(discussed || []).some(d => s.toLowerCase().includes(d)));
    },

    // Wrap a response with conversational elements
    wrap(result, topic, context) {
        const opener = this.getOpener(context, topic);
        const discussed = (context && context.topicsDiscussed) || [];
        const smartChips = this.getRelatedChips(topic, discussed);

        // Add opener to text
        result.text = `${opener}\n\n${result.text}`;

        // Only override chips if the handler didn't already set meaningful ones
        // (e.g. decision tree action chips like "I'm 35" must be preserved)
        if (smartChips.length > 0 && (!result.chips || result.chips.length === 0)) {
            result.chips = smartChips;
        }

        // Preserve all existing properties (_pendingCalc, structuredData, etc.)
        result._topic = topic;
        result._wrapped = true;
        return result;
    },

    // Generate clarifying question for ambiguous queries
    clarify(query) {
        return {
            text: `🤔 I'd love to help! Could you tell me a bit more about what you're looking for?\n\nFor example, I can assist with:\n\n• **Income Tax** — "How much tax on R500,000?"\n• **VAT** — "How does VAT work?"\n• **Capital Gains** — "CGT on property sale"\n• **Retirement** — "Two-Pot system explained"\n• **Filing** — "When are the SARS deadlines?"\n• **Crypto** — "How is Bitcoin taxed?"\n\nJust ask in your own words — I'll figure out the rest! 😊`,
            sources: [{ title: 'TaxEase Advisor' }],
            chips: ['Tax on R500,000', 'Two-Pot explained', 'Filing deadlines', 'VAT basics']
        };
    },

    // Handle conversational acknowledgments
    handleAcknowledgment(query, context) {
        const q = query.toLowerCase().trim();
        // "got it", "ok thanks", "makes sense", "cool", "understood"
        if (/^(got it|okay|ok|makes sense|understood|cool|alright|right|sure|perfect|awesome|neat|nice|i see|ah okay|oh okay|cheers|ta)\b/i.test(q)) {
            const discussed = (context && context.topicsDiscussed) || [];
            const lastLabel = context && context.lastTopic ? (this.topicLabels[context.lastTopic] || 'that topic') : 'that';
            const suggestions = this.getRelatedChips(context && context.lastTopic, discussed);
            return {
                text: `👍 Glad that was helpful! If you have any more questions about ${lastLabel} or anything else, I'm right here.\n\nHere are some things you might want to explore next:`,
                sources: [{ title: 'TaxEase' }],
                chips: suggestions.length > 0 ? suggestions : ['Tax on R500,000', 'Two-Pot explained', 'Filing deadlines']
            };
        }
        return null;
    },

    // Handle "tell me more" / "more details" when there's a previous topic
    handleMoreDetails(query, context) {
        const q = query.toLowerCase().trim();
        if (/^(tell me more|more details|more info|expand|elaborate|go deeper|full details|show more|explain more|keep going)/i.test(q) && context && context.lastTopic) {
            return context.lastTopic; // Signal to re-query with full detail
        }
        return null;
    }
};

const TaxAdvisor = {

    respond(query, context) {
        const q = query.toLowerCase().trim();
        const year = typeof CURRENT_TAX_YEAR !== 'undefined' ? CURRENT_TAX_YEAR : '2025';
        const data = typeof getTaxDataForYear === 'function' ? getTaxDataForYear(year) : null;

        // --- CONVERSATIONAL INTERCEPTS ---
        // 1. Handle acknowledgments ("got it", "thanks", "cool")
        const ackResult = ConversationEngine.handleAcknowledgment(q, context);
        if (ackResult) return ackResult;

        // 2. Handle "tell me more" / "expand" with previous context
        const moreTopicKey = ConversationEngine.handleMoreDetails(q, context);
        if (moreTopicKey) {
            // Re-route to the previous topic's full handler
            const topicQueries = {
                'income_tax': 'tax brackets', 'brackets': 'tax brackets', 'vat': 'vat',
                'cgt': 'capital gains tax', 'two_pot': 'two-pot', 'filing': 'filing deadline',
                'penalties': 'penalties', 'crypto': 'crypto tax', 'medical': 'medical credits',
                'transfer_duty': 'transfer duty', 'municipal': 'municipal rates',
                'retirement': 'retirement deduction', 'travel': 'travel allowance',
                'donations': 'donations tax', 'estate': 'estate duty', 'corporate': 'corporate tax',
                'dividends': 'dividends tax', 'interest': 'interest exemption',
                'tfsa': 'tax free savings', 'solar': 'solar deduction',
                'expat': 'expatriate tax', 'foreign_credit': 'section 6quat',
                'tcs': 'tax compliance', 'payment': 'payment arrangement',
                'source_codes': 'source codes irp5', 'efiling': 'efiling',
                'objections': 'dispute sars', 'uif_sdl': 'uif sdl',
                'provisional': 'provisional tax', 'exemptions': 'exemptions',
                'rebates': 'rebates', 'thresholds': 'thresholds',
                'bracket_creep': 'bracket creep'
            };
            const expandQuery = topicQueries[moreTopicKey] || moreTopicKey;
            const expandResult = this.respond(expandQuery, { ...context, _expanding: true });
            expandResult.text = `📖 **More on ${ConversationEngine.topicLabels[moreTopicKey] || moreTopicKey}:**\n\n` + expandResult.text.replace(/^.*?\n\n/, '');
            return expandResult;
        }

        // 3. Handle GREETINGS / HELP (Prioritized over ambiguity)
        if (/^(hi|hello|hey|howzit|good\s*(morning|afternoon|evening)|help|what can you do|how does this work|who are you)\b/.test(q)) {
            return {
                text: `**Welcome to TaxEase Advisor.**\n\nI'm your AI tax assistant — grounded in current South African tax legislation (${year} tax year).\n\n**I can assist with:**\n• **Income Tax** — brackets, rebates, live calculations\n• **Two-Pot Retirement** — withdrawal rules & tax (eff. 1 Sep 2024)\n• **Section 11F** — retirement fund deduction limits (3-tier cap)\n• **Section 6quat** — foreign tax credits\n• **Expatriate Tax** — S10(1)(o)(ii) R1.25m exemption\n• **VAT** — current 15% rate, registration, zero-rating\n• **Capital Gains Tax** — inclusion rates, exclusions\n• **Transfer Duty** — property purchase costs\n• **Medical Credits** — S6A/S6B tax credits\n• **Crypto Taxation** — SARS treatment of digital assets\n• **Solar Deductions** — S12B (post-S12BA expiry)\n• **Filing, Penalties, TCS, UIF/SDL** and more\n\nJust ask a factual question like *"How much tax on R50,000?"* or *"Explain the Two-Pot system"*.\n\n**POPIA Notice:** Do not share ID numbers, tax reference numbers, or sensitive personal information in this chat.\n\n*Disclaimer: The information provided is for educational and estimating purposes only. It does not constitute formal financial or tax advice. Please consult a registered tax practitioner or SARS directly for official guidance.*`,
                sources: [{ title: 'TaxEase Advisor' }],
                chips: ['Tax on R500,000', 'Two-Pot explained', 'Filing deadlines']
            };
        }

        // 4. Handle THANKS
        if (/^(thanks|thank you|thx|cheers|ta|awesome|great|perfect)\b/.test(q)) {
            return {
                text: `You're welcome! Feel free to ask anything else about SA tax. I'm here to help.\n\nSome things you might want to explore:`,
                sources: [{ title: 'TaxEase' }],
                chips: ['Medical tax credits', 'Travel allowance', 'CGT explained']
            };
        }

        // 5. Handle CRITICAL INTERCEPTS (FAIS, Compliance, Future Year)
        if (/\b(should i|what'?s best|recommend|best for me|advise me|what do you suggest|is it worth)\b/.test(q)) {
            return {
                text: `⚖️ **Important Disclosure**\n\nUnder the **Financial Advisory and Intermediary Services (FAIS) Act**, providing personalised financial recommendations is a regulated activity reserved for licensed practitioners.\n\nWhile the tax implications of your query are outlined below, **you should consult a registered tax practitioner or financial advisor** to determine the best course for your personal circumstances.\n\nThe procedure is structured as follows — I can provide:\n• **Objective tax rates and calculations** (permitted — factual information)\n• **Administrative/procedural guidance** (permitted — eFiling, filing dates)\n• **Legislative references** (permitted — Act sections, SARS guides)\n\nI **cannot** provide:\n• Personal recommendations on whether to invest, withdraw, or restructure\n\nPlease rephrase your question as a factual query (e.g. *"What tax will I pay on a R50,000 withdrawal?"*) and I'll give you the precise figures.\n\n📜 *FAIS Act, Section 1(3). FAIS Code of Conduct.*`,
                sources: [{ title: 'FAIS Act' }],
                chips: ['Two-Pot withdrawal tax', 'Tax on R500,000', 'Retirement deductions']
            };
        }

        if (/\b(avoid.*tax|evade|loophole|cheat|hide.*income|not.*declare|skip.*sars|don'?t.*pay.*tax|offshore.*hide)\b/.test(q)) {
            return {
                text: `🚨 **SARS Compliance Warning**\n\nUnder the Tax Administration Act, non-disclosure of taxable income is a **criminal offence** carrying penalties of up to **200% of the tax shortfall** and potential prosecution.\n\n**SARS Detection Capabilities:**\n• Automated risk engines cross-reference data from banks, employers, exchanges (Luno, VALR), CIPC, and Deeds Office\n• Third-party data matching from 40+ institutions\n• International exchange agreements (CRS/AEOI) for offshore assets\n• Crypto exchange data agreements with SA platforms\n\n| Behaviour | Penalty (Standard) | Penalty (Obstructive) |\n|-----------|-------------------|-----------------------|\n| Substantial understatement | 10% | 20% |\n| Reasonable care not taken | 25% | 50% |\n| Gross negligence | 50% | 100% |\n| Intentional tax evasion | 75% | 150% |\n\n**Voluntary Disclosure Programme (VDP):** If you have undisclosed income, approaching SARS through the VDP *before* they find you can significantly reduce penalties.\n\n📜 *Sections 208–223, Tax Administration Act. Section 235 (criminal offences).*`,
                sources: [{ title: 'Tax Administration Act S208-235' }],
                chips: ['VDP explained', 'Penalties & interest', 'TCS']
            };
        }

        if (/\b(2027|2028|2029|2030)\b.*\b(tax|rate|bracket|budget)\b/.test(q) || /\b(tax|rate|bracket|budget)\b.*\b(2027|2028|2029|2030)\b/.test(q)) {
            const match = q.match(/\b(202[7-9]|2030)\b/);
            const futureYear = match ? match[0] : 'future';
            return {
                text: `📅 **Pending Budget Speech Announcement**\n\nThe tax rates, brackets, and thresholds for the **${futureYear}** year of assessment have not yet been gazetted.\n\nUnder the current legislative framework, new fiscal parameters are announced during the annual **Budget Speech** (typically February) and promulgated via the Rates and Monetary Amounts and Amendment of Revenue Laws Act.\n\nFor the current ${year} tax year, I can provide precise calculations based on gazetted figures.\n\n📜 *Rates and Monetary Amounts Act.*`,
                sources: [{ title: 'National Treasury' }],
                chips: ['Current tax brackets', 'Tax on R500,000', 'Filing deadlines']
            };
        }

        // 6. Handle ambiguous / too-vague queries
        if (ConversationEngine.isAmbiguous(q) && !(context && context._expanding)) {
            return ConversationEngine.clarify(q);
        }

        // === DECISION TREE: INCOME TAX CALCULATION ===
        // Step 1: Detect income amount in query (using AmountParser for R500k, R1.2m, etc.)
        const incomeData = AmountParser.extractIncome(q);
        if (incomeData && data) {
            let income = incomeData.income;
            const isMonthly = incomeData.isMonthly;
            if (!isNaN(income) && income > 0) {

                // Step 2: Extract any context provided in the query itself
                const ageMatch = q.match(/(\d{2,3})\s*(?:years?\s*old|year\s*old|age|yr)/i) ||
                    q.match(/(?:i'?m|i am|age)\s*(\d{2,3})/i);
                const providedAge = ageMatch ? parseInt(ageMatch[1]) : null;

                const medMatch = q.match(/(\d+)\s*(?:medical|med\s*aid|dependant|dependent|member)/i);
                const providedMedical = medMatch ? parseInt(medMatch[1]) : null;

                // Step 3: Check accumulated context from previous conversation turns
                // Use != null to correctly handle 0 (e.g. "no medical" → _pitMedical=0)
                const ctxAge = providedAge != null ? providedAge : (context && context._pitAge != null ? context._pitAge : null);
                const ctxMedical = providedMedical != null ? providedMedical : (context && context._pitMedical != null ? context._pitMedical : null);
                const ctxPension = (context && context._pitPension != null) ? context._pitPension : null;

                // Step 4: DECISION — Are we missing critical variables?
                const missingFields = [];
                if (ctxAge === null) missingFields.push('age');
                if (ctxMedical === null) missingFields.push('medicalMembers');

                if (missingFields.length > 0) {
                    // PIVOT: Ask for missing variables instead of guessing
                    const prompts = [];
                    if (ctxAge === null) prompts.push("**How old are you?** (This affects your tax rebate — taxpayers 65+ and 75+ receive additional rebates worth up to R12,589.)");
                    if (ctxMedical === null) prompts.push("**Do you have medical aid dependants?** If so, how many members including yourself? (This determines your Section 6A medical tax credits.)");

                    return {
                        text: `I see you're looking at the tax on **R${income.toLocaleString()} per annum**${isMonthly ? ' (converted from monthly)' : ''} — I can give you an exact, to-the-cent figure.\n\nTo ensure 100% accuracy, I need ${missingFields.length === 1 ? 'one more detail' : 'two more details'}:\n\n${prompts.map((p, i) => `${i + 1}. ${p}`).join('\n\n')}\n\nOnce I have these, I'll run the deterministic SARS calculation engine — no estimates, no guessing.\n\n${typeof StatutoryMap !== 'undefined' ? StatutoryMap.getFooter('income_tax') : '📜 *Based on Section 5, Income Tax Act 58 of 1962.*'}`,
                        sources: [{ title: 'Income Tax Act' }],
                        chips: ["I'm 35", "I'm 65, 2 dependants", "Just estimate it"],
                        _topic: 'income_tax',
                        _pendingCalc: { income, isMonthly }
                    };
                }

                // Step 5: CALCULATE — All context present, run full deterministic engine
                const useEngine = typeof TaxEngine !== 'undefined' && typeof TaxEngine.calculatePIT === 'function';
                if (useEngine) {
                    const result = TaxEngine.calculatePIT({
                        income: income,
                        age: ctxAge,
                        year: year,
                        medicalMembers: ctxMedical > 0 ? ctxMedical : 0,
                        pensionDeduction: ctxPension || 0
                    });

                    // Active Listening + Chunked Response
                    let responseText = `💰 **Income Tax Calculation (${year} Tax Year)**\n\n`;
                    responseText += `I see you're earning **R${income.toLocaleString()}** per annum${isMonthly ? ' (converted from monthly)' : ''}`;
                    if (ctxAge) responseText += `, age **${ctxAge}**`;
                    if (ctxMedical > 0) responseText += `, with **${ctxMedical}** medical aid member${ctxMedical > 1 ? 's' : ''}`;
                    responseText += `. Here's your exact breakdown:\n\n`;

                    // Build step-by-step table
                    responseText += `| Step | Amount |\n|------|--------|\n`;
                    result.steps.forEach(step => {
                        const amt = step.amount >= 0 ? `R ${Math.round(step.amount).toLocaleString()}` : `-R ${Math.abs(Math.round(step.amount)).toLocaleString()}`;
                        responseText += `| ${step.description} | ${amt} |\n`;
                    });

                    // Assumptions
                    if (result.assumptions.length > 0) {
                        responseText += `\n⚠️ **Assumptions:**\n`;
                        result.assumptions.forEach(a => { responseText += `• ${a}\n`; });
                    }

                    // Chunking: suggest next optimization
                    responseText += `\nWould you like to see how you can **reduce this further** through retirement fund contributions (Section 11F) or other deductions?`;

                    // Statutory footer
                    responseText += `\n\n${typeof StatutoryMap !== 'undefined' ? StatutoryMap.getFooter('income_tax') : '📜 *Based on Section 5, Income Tax Act 58 of 1962.*'}`;

                    return {
                        text: responseText,
                        sources: result.sources.map(s => ({ title: s })),
                        chips: ['Retirement deductions (S11F)', 'Medical credits explained', 'What are the brackets?'],
                        _topic: 'income_tax',
                        structuredData: {
                            inputs_used: result.inputs,
                            calculation_steps: result.steps,
                            final_amounts: result.finalAmounts
                        }
                    };
                }

                // Fallback: legacy calculation if TaxEngine not loaded
                const grossTax = getTaxFromBrackets(income, data.individual.brackets);
                const tax = calculatePIT(income, ctxAge || 30);
                const monthlyTax = Math.round(tax / 12);
                const effectiveRate = income > 0 ? ((tax / income) * 100).toFixed(1) : '0';
                const bracket = data.individual.brackets.find(b => income >= b.min && income <= b.max) || data.individual.brackets[data.individual.brackets.length - 1];

                return {
                    text: `💰 **Income Tax Calculation (${year} Tax Year)**\n\n**Taxable Income:** R ${income.toLocaleString()} per annum${isMonthly ? ' (converted from monthly)' : ''}\n**Age:** ${ctxAge || 30}\n\n• **Gross Tax:** R ${Math.round(grossTax).toLocaleString()}\n• **Less Primary Rebate:** -R ${data.individual.rebates.primary.toLocaleString()}\n${(ctxAge || 30) >= 65 ? '• **Less Secondary Rebate:** -R ' + data.individual.rebates.secondary.toLocaleString() + '\n' : ''}${(ctxAge || 30) >= 75 ? '• **Less Tertiary Rebate:** -R ' + data.individual.rebates.tertiary.toLocaleString() + '\n' : ''}• **Net Tax Payable:** R ${Math.round(tax).toLocaleString()}\n• **Monthly PAYE:** ~R ${monthlyTax.toLocaleString()}\n• **Effective Rate:** ${effectiveRate}%\n• **Marginal Rate:** ${(bracket.rate * 100)}%\n\n${typeof StatutoryMap !== 'undefined' ? StatutoryMap.getFooter('income_tax') : '📜 *Based on Section 5, Income Tax Act 58 of 1962.*'}`,
                    sources: [{ title: `SARS ${year} Tax Tables` }, { title: 'Income Tax Act' }],
                    chips: ['Medical credits', 'Retirement deductions', 'What are the brackets?'],
                    _topic: 'income_tax',
                    structuredData: {
                        inputs_used: { 'Taxable Income': `R ${income.toLocaleString()}`, 'Age': ctxAge || 30, 'Tax Year': year },
                        calculation_steps: [
                            { description: 'Gross tax on taxable income', amount: Math.round(grossTax) },
                            { description: 'Less: Primary rebate', amount: -data.individual.rebates.primary },
                            ...((ctxAge || 30) >= 65 ? [{ description: 'Less: Secondary rebate (65+)', amount: -data.individual.rebates.secondary }] : []),
                            ...((ctxAge || 30) >= 75 ? [{ description: 'Less: Tertiary rebate (75+)', amount: -data.individual.rebates.tertiary }] : [])
                        ],
                        final_amounts: { 'Net Tax Payable': Math.round(tax), 'Monthly PAYE': monthlyTax, 'Effective Rate': effectiveRate + '%' }
                    }
                };
            }
        }

        // --- TAX BRACKETS ---
        if (/\b(tax brackets?|brackets?|marginal rates?|tax rates?|tax tables?|how.*tax.*work|sliding scale)/i.test(q) && data) {
            const rows = data.individual.brackets.map(b => {
                const maxStr = b.max === Infinity ? '+' : ` – R ${b.max.toLocaleString()}`;
                return `• **R ${b.min.toLocaleString()}${maxStr}:** ${(b.rate * 100)}% (base: R ${b.base.toLocaleString()})`;
            }).join('\n');

            return {
                text: `📊 **Individual Tax Brackets (${year} Tax Year)**\n\nSouth Africa uses a progressive ("sliding scale") system. You only pay the higher rate on the portion of income in that bracket.\n\n${rows}\n\n**How it works:** If you earn R400,000, you pay 18% on the first R237,100, then 26% on the next R133,400, and 31% on the remaining R29,500 — not 31% on the whole amount.\n\n> ⚠️ **GNU Context:** The 2025/26 brackets were **NOT adjusted for inflation** (bracket creep). A salary increase matching inflation effectively pushes you into a higher bracket — a real tax increase without a rate change.\n\n📜 *Source: SARS ${year} Tax Tables, Income Tax Act.*`,
                sources: [{ title: `SARS ${year} Tax Tables` }],
                chips: ['Tax on R500,000', 'Bracket creep explained', 'Tax thresholds']
            };
        }

        // --- REBATES ---
        if (/\b(rebate|tax rebate|reduce.?tax|primary rebate|secondary rebate|tertiary rebate)\b/.test(q) && data) {
            return {
                text: `🎯 **Tax Rebates (${year} Tax Year)**\n\nRebates reduce your calculated tax directly (not your income):\n\n• **Primary rebate** (all taxpayers): R ${data.individual.rebates.primary.toLocaleString()}\n• **Secondary rebate** (age 65+): R ${data.individual.rebates.secondary.toLocaleString()} additional\n• **Tertiary rebate** (age 75+): R ${data.individual.rebates.tertiary.toLocaleString()} additional\n\n**Example:** If your calculated tax is R50,000 and you're under 65, you pay R50,000 – R${data.individual.rebates.primary.toLocaleString()} = R${(50000 - data.individual.rebates.primary).toLocaleString()}.\n\n📜 *Section 6 of the Income Tax Act.*`,
                sources: [{ title: 'Income Tax Act S6' }],
                chips: ['Tax thresholds', 'Medical credits', 'Tax on R300,000']
            };
        }

        // --- TAX THRESHOLDS ---
        if (/\b(threshold|minimum income|tax.?free|do i need to pay tax|below threshold|exempt.?income)\b/.test(q) && data) {
            return {
                text: `📋 **Tax Thresholds (${year} Tax Year)**\n\nYou do **not pay tax** if your taxable income is below:\n\n• **Under 65:** R ${data.individual.thresholds.under65.toLocaleString()}\n• **Age 65–74:** R ${data.individual.thresholds.age65to75.toLocaleString()}\n• **Age 75+:** R ${data.individual.thresholds.over75.toLocaleString()}\n\n⚠️ **Important:** You may still need to **file a return** even if you're below the threshold (e.g. if you have more than one income source or received a travel allowance).\n\n📜 *Derived from rebates in Section 6, Income Tax Act.*`,
                sources: [{ title: 'Income Tax Act' }],
                chips: ['Tax brackets', 'Filing deadlines', 'Do I need to file?']
            };
        }

        // --- MEDICAL TAX CREDITS ---
        if (/\b(medical|medical aid|medical credit|medical tax|section 6a|section 6b|medical scheme|gap cover)\b/.test(q) && data) {
            const m = data.individual.medicalCredits;
            return {
                text: `🏥 **Medical Tax Credits (${year} Tax Year)**\n\n**Section 6A — Monthly Credits:**\n• Main member: R${m.monthlyFirstTwo}/month\n• First dependent: R${m.monthlyFirstTwo}/month\n• Each additional dependent: R${m.monthlyAdditional}/month\n\n**Section 6B — Additional Credit:**\nIf your qualifying out-of-pocket medical expenses exceed 7.5% of your taxable income, you can claim an additional credit. This is particularly beneficial for:\n• Taxpayers 65+ (or their dependents who are disabled)\n• Those with chronic conditions requiring ongoing medication\n\n**Example:** Family of 4 → R${m.monthlyFirstTwo} + R${m.monthlyFirstTwo} + R${m.monthlyAdditional} + R${m.monthlyAdditional} = R${(m.monthlyFirstTwo * 2 + m.monthlyAdditional * 2).toLocaleString()}/month or R${((m.monthlyFirstTwo * 2 + m.monthlyAdditional * 2) * 12).toLocaleString()}/year in tax savings.\n\n📜 *Sections 6A & 6B, Income Tax Act.*`,
                sources: [{ title: 'Income Tax Act S6A, S6B' }],
                chips: ['Retirement deductions', 'Tax rebates', 'Tax on R400,000']
            };
        }

        // --- RETIREMENT / PENSION / RA (Section 11F — Three-Tier Limit) ---
        if (/\b(pension|retirement|ra fund|retirement annuity|provident|fund contribution|section 11f|deduct.*retire|ra cap|retirement.*limit)\b/i.test(q) && !/two.?pot|withdraw|savings/i.test(q)) {
            return {
                text: `🏦 **Retirement Fund Deductions — Section 11F (${year} Tax Year)**\n\nSection 11F allows deductions for contributions to pension, provident, and RA funds. The deduction is the **lesser of three limits:**\n\n| Limit | Calculation |\n|-------|------------|\n| **Absolute cap** | R350,000 per annum |\n| **Percentage cap** | 27.5% of the *higher* of remuneration or taxable income (excl. lump sums) |\n| **Subtotal cap** | Your taxable income *before* Section 11F and Section 18A deductions |\n\n**The third limit is critical:** It prevents a retirement contribution from creating an assessed loss against ordinary income.\n\n**Example:** Salary R100,000, rental loss R80,000 → Subtotal taxable income = R20,000. Even if you contributed R100,000 to an RA, the deduction is capped at **R20,000**. The remaining R80,000 carries forward to future tax years.\n\n**Mechanism & Implications:** The carry-forward provision means excess contributions are never lost — they apply in future assessment periods when taxable income is sufficient.\n\n**Compliance Checklist:**\n• RA fund certificate / contribution statement\n• IRP5 (source codes 4003/4005/4006)\n• Proof of total remuneration\n\n📜 *Section 11F, Income Tax Act. SARS Interpretation Note 24.*`,
                sources: [{ title: 'Income Tax Act S11F' }, { title: 'SARS IN24' }],
                chips: ['Two-Pot withdrawal tax', 'Tax on R600,000', 'Section 6quat']
            };
        }

        // --- TWO-POT RETIREMENT ---
        if (/\b(two.?pot|savings.?pot|withdraw.*retire|retirement.*withdraw|savings.*withdraw|vested|seed)\b/.test(q)) {
            const withdrawalAmount = AmountParser.extractAmount(q);
            let withdrawalInfo = '';

            if (withdrawalAmount > 0 && data && data.retirement) {
                const tax = typeof TaxEngine !== 'undefined' ? 
                    TaxEngine.calculatePIT({ income: withdrawalAmount, age: 30 }).steps.find(s => s.description.includes('Tax'))?.amount || getTaxFromBrackets(withdrawalAmount, data.retirement.withdrawal)
                    : getTaxFromBrackets(withdrawalAmount, data.retirement.withdrawal);
                
                withdrawalInfo = `\n\n**Your Withdrawal Calculation:**\n| Item | Amount |\n|------|--------|\n| Withdrawal amount | R ${withdrawalAmount.toLocaleString()} |\n| Estimated Tax | R ${Math.round(tax).toLocaleString()} |\n| Net receiving | R ${(withdrawalAmount - Math.round(tax)).toLocaleString()} |\n\n*The first R27,500 is tax-free. Amounts above are taxed per the withdrawal tax table.*`;
            }

            return {
                text: `🍯 **Two-Pot Retirement System (Effective 1 September 2024)**\n\nThe Two-Pot system restructures retirement fund contributions into three components:\n\n| Component | Source | Access |\n|-----------|--------|--------|\n| **Vested Pot** | All contributions before 1 Sep 2024 | Normal retirement rules apply |\n| **Savings Pot** | ⅓ of new contributions post-1 Sep 2024 | One withdrawal per tax year (min R2,000) |\n| **Retirement Pot** | ⅔ of new contributions post-1 Sep 2024 | Locked until retirement (preserved) |\n\n**Seed Capital:** Min(10%, R30,000) of your vested amount was transferred to your savings pot on 1 September 2024.\n\n**Tax on Savings Pot Withdrawals:**\n| Taxable Amount | Rate |\n|---------------|------|\n| First R27,500 | 0% |\n| R27,501 – R726,000 | 18% |\n| R726,001 – R1,089,000 | 27% |\n| R1,089,001+ | 36% |${withdrawalInfo}\n\n**Mechanism & Implications:** The ⅔ preservation rule exists to prevent elderly poverty by ensuring the bulk of retirement savings remains intact until retirement age. SARS debt recovery applies to Two-Pot withdrawals.\n\n⚠️ Your fund administrator deducts the tax before paying you.\n\n📜 *Taxation Laws Amendment Act, 2024. Revenue Laws Amendment Act, 2024.*`,
                sources: [{ title: 'Taxation Laws Amendment Act 2024' }, { title: 'SARS Two-Pot Guide' }],
                chips: ['Withdraw R50,000', 'Section 11F limits', 'Tax brackets']
            };
        }

        // --- TRANSFER DUTY ---
        if (/\b(transfer duty|buy.*property|property.*purchase|property.*cost|duty.*property|stamp duty)\b/.test(q) && data) {
            const dutyAmount = AmountParser.extractAmount(q);
            let calcInfo = '';

            if (dutyAmount > 0 && typeof TaxEngine !== 'undefined') {
                const result = TaxEngine.calculateTransferDuty({ propertyValue: dutyAmount, year: year });
                const duty = result.finalAmounts['Transfer Duty Payable'];
                calcInfo = `\n\n**Your Calculation:**\n| Item | Amount |\n|------|--------|\n| Property price | R ${dutyAmount.toLocaleString()} |\n| Transfer duty payable | **R ${Math.round(duty).toLocaleString()}** |\n| Effective rate | ${dutyAmount > 0 ? ((duty / dutyAmount) * 100).toFixed(2) : 0}% |\n\n*Note: VAT-inclusive properties (new developments from a developer) are exempt from transfer duty — you pay VAT instead.*`;
            } else if (dutyAmount > 0) {
                const duty = getTaxFromBrackets(dutyAmount, data.property.transferDuty);
                calcInfo = `\n\n**Your Calculation:**\n• Property price: R ${dutyAmount.toLocaleString()}\n• Transfer duty payable: R ${Math.round(duty).toLocaleString()}\n• Effective rate: ${dutyAmount > 0 ? ((duty / dutyAmount) * 100).toFixed(2) : 0}%\n\n*Note: VAT-inclusive properties (new developments from a developer) are exempt from transfer duty — you pay VAT instead.*`;
            }

            const rows = data.property.transferDuty.map(b => {
                const maxStr = b.max === Infinity ? '+' : ` – R ${b.max.toLocaleString()}`;
                return `• **R ${b.min.toLocaleString()}${maxStr}:** ${(b.rate * 100)}%`;
            }).join('\n');

            return {
                text: `🏠 **Transfer Duty (${year} Tax Year)**\n\nPayable when purchasing property in South Africa:\n\n${rows}\n\nProperties up to **R1,100,000** are transfer duty **free** — great news for first-time buyers!${calcInfo}\n\n📜 *Transfer Duty Act, No. 40 of 1949.*`,
                sources: [{ title: 'Transfer Duty Act' }],
                chips: ['Transfer duty on R2,000,000', 'CGT on property', 'What are municipal rates?']
            };
        }

        // --- CAPITAL GAINS TAX ---
        if (/\b(capital gain|cgt|sell.*property|sell.*share|sell.*asset|disposal|capital.*gain.*tax|eighth schedule)\b/.test(q)) {
            const gainAmount = AmountParser.extractAmount(q);
            let calcInfo = '';
            
            if (gainAmount > 0 && typeof TaxEngine !== 'undefined') {
                const isPR = /primary residence|home|house/i.test(q);
                const isSB = /small business|sbc/i.test(q);
                const result = TaxEngine.calculateCGT({ gain: gainAmount, entityType: 'individual', isPrimaryResidence: isPR, isSmallBusiness: isSB });
                
                calcInfo = `\n\n**Your CGT Calculation:**\n| Step | Amount |\n|------|--------|\n`;
                result.steps.forEach(step => {
                    calcInfo += `| ${step.description} | R ${Math.round(step.amount).toLocaleString()} |\n`;
                });
                calcInfo += `| **Estimated CGT (Max Rate)** | **R ${Math.round(result.finalAmounts['Estimated CGT (Max Rate)']).toLocaleString()}** |`;
            }

            return {
                text: `📈 **Capital Gains Tax (CGT)**\n\nWhen you sell an asset for more than you paid, the profit (capital gain) is partially included in your taxable income.\n\n**Inclusion Rates:**\n• **Individuals:** 40% of the gain is included in taxable income\n• **Companies:** 80%\n• **Trusts:** 80%\n\n**Annual Exclusion:** R40,000 per year (individuals)\n**Primary Residence Exclusion:** R2,000,000 (on the sale of your primary home)\n**Small Business Exclusion:** R1,800,000 (if over 55, on qualifying small business assets)\n**Death Exclusion:** R300,000 (in the year of death)\n\n**Example:** You sell shares for a R100,000 profit. After the R40,000 exclusion, R60,000 × 40% = R24,000 is added to your taxable income. If your marginal rate is 31%, the CGT portion costs you R7,440.\n\n**Base Cost:** You can deduct the purchase price + transfer costs + improvements (keep records!).${calcInfo}\n\n📜 *Eighth Schedule, Income Tax Act (Section 26A).*`,
                sources: [{ title: 'Income Tax Act, Eighth Schedule' }],
                chips: ['Primary residence exclusion', 'Transfer duty', 'Tax on R500,000']
            };
        }

        // --- VAT ---
        if (/\b(vat|value added tax|15%|vat reg|zero.?rat|exempt.*supply|vat return|output.*vat|input.*vat)\b/.test(q)) {
            const vatAmount = AmountParser.extractAmount(q);
            let calcInfo = '';
            
            if (vatAmount > 0 && typeof TaxEngine !== 'undefined') {
                const direction = /inclusive|include/i.test(q) ? 'inclusive_to_exclusive' : 'exclusive_to_inclusive';
                const result = TaxEngine.calculateVAT({ amount: vatAmount, direction: direction });
                
                calcInfo = `\n\n**Your VAT Calculation (15%):**\n| Step | Amount |\n|------|--------|\n`;
                result.steps.forEach(step => {
                    calcInfo += `| ${step.description} | R ${Math.round(step.amount).toLocaleString()} |\n`;
                });
            }

            return {
                text: `🧾 **Value-Added Tax (VAT)**\n\n• **Standard rate:** 15%\n\n> ⚠️ **Important (2025 Update):** The 2025 Budget proposal to increase VAT to 15.5% (and subsequently 16%) was **REVERSED and WITHDRAWN** following political and legal challenges under the Government of National Unity (GNU). The rate remains at **15%**.\n\n• **Mandatory registration:** Taxable turnover exceeds **R1,000,000** in any 12-month period\n• **Voluntary registration:** Taxable turnover exceeds **R50,000**\n\n**Zero-Rated Items (0% VAT):**\n• Brown bread, maize meal, rice, fresh fruit & vegetables, milk, cooking oil, pilchards\n• Exports, international transport, certain agricultural goods\n\n**Exempt Supplies (No VAT at all):**\n• Financial services, residential accommodation, educational services, public transport\n\n**Filing:** VAT vendors file returns every 2 months (or monthly for large vendors). Due by the 25th of the month following the tax period.\n\n**Input vs Output:** Output VAT (charged to customers) minus Input VAT (paid on business purchases) = Amount owed to SARS.${calcInfo}\n\n📜 *VAT Act No. 89 of 1991.*`,
                sources: [{ title: 'VAT Act 89/1991' }],
                chips: ['VAT registration', 'Corporate tax rate', 'Filing deadlines']
            };
        }

        // --- FILING DEADLINES ---
        if (/\b(deadline|filing|submit|due date|when.*file|filing season|when.*return|submission)\b/.test(q)) {
            return {
                text: `📅 **SARS Filing Season (${year} Tax Year)**\n\n**Individual Taxpayers (Non-Provisional):**\n• eFiling opens: **1 July ${parseInt(year)}**\n• eFiling deadline: **21 October ${parseInt(year)}** (auto-assessed) / **January ${parseInt(year) + 1}** (manual)\n\n**Provisional Taxpayers:**\n• 1st period: **31 August ${parseInt(year)}** (for period ending last day of Feb)\n• 2nd period: **28/29 February** (end of tax year)\n• Optional 3rd "top-up": **30 September** (after year-end)\n\n**Companies:**\n• 12 months after financial year-end\n• Provisional returns: 6 months after year-end and at year-end\n\n**Late Filing Penalties:**\n• R250 per month for each month late (individual)\n• Up to R16,000/month for non-compliance\n• Fixed penalty based on taxable income for large amounts\n\n⚠️ **Tip:** Even if you owe no tax, you may still need to file. Check SARS's "Am I required to file?" tool.\n\n📜 *Tax Administration Act, No. 28 of 2011.*`,
                sources: [{ title: 'Tax Administration Act' }, { title: 'SARS Filing Guide' }],
                chips: ['Provisional tax explained', 'Penalties & interest', 'Tax thresholds']
            };
        }

        // --- PROVISIONAL TAX ---
        if (/\b(provisional tax|provisional taxpayer|itr6|top.?up|estimated tax|provisional return)\b/.test(q)) {
            return {
                text: `📋 **Provisional Tax**\n\nYou're a **provisional taxpayer** if you earn income other than a salary (e.g. rental, freelance, business, investment income above R30,000).\n\n**How it works:**\n1. Estimate your total annual income\n2. Pay tax in two instalments during the year\n3. The final "true-up" happens when you file your ITR12\n\n**Payment Dates:**\n• **1st payment:** 6 months into the tax year (31 August)\n• **2nd payment:** At year-end (last day of February)\n• **3rd (voluntary):** Within 6 months after year-end for a top-up\n\n**Penalties for Under-estimation:**\nIf your estimate is less than 80% (basic income < R1m) or 90% (basic income > R1m) of actual taxable income, SARS may charge a penalty of up to 20% of the shortfall.\n\n**Tip:** Overestimate slightly to avoid penalties. SARS will refund the excess.\n\n📜 *Fourth Schedule, Income Tax Act. Tax Administration Act S89.*`,
                sources: [{ title: 'Income Tax Act, Fourth Schedule' }],
                chips: ['Filing deadlines', 'Penalties', 'Tax brackets']
            };
        }

        // --- MUNICIPAL RATES & PROPERTY OBJECTIONS ---
        if (/\b(municipal|rates|property rate|valuation|objection|object|property.*object|municipal.*bill|rate.?in.?rand|general valuation)\b/.test(q)) {
            return {
                text: `🏘️ **Municipal Property Rates & Valuation Objections**\n\n**How Rates Work:**\n• Your municipality determines a **market value** for your property (General Valuation Roll)\n• They apply a **rate-in-the-rand** (e.g. 0.009126 for Joburg) to calculate your monthly rates\n• Most municipalities offer a **residential rebate** (e.g. R300,000 in Joburg — meaning the first R300k of value is exempt)\n\n**Objecting to Your Valuation:**\nIf you believe your property is overvalued, you can object:\n1. Wait for the **draft valuation roll** to be published (your municipality will announce this)\n2. Submit an objection within **30–60 days** (varies by municipality)\n3. Provide evidence: comparable sales, structural issues, location factors\n4. The municipal valuer reviews and may adjust\n\n**What TaxEase Can Do:**\nUse our **Rates Estimator** to calculate your expected monthly costs, and our **Objection Builder** to generate a formal objection pack with all required documentation.\n\n📜 *Municipal Property Rates Act (MPRA), No. 6 of 2004.*`,
                sources: [{ title: 'MPRA' }, { title: 'Municipal Rates Guide' }],
                chips: ['Open Rates Estimator', 'Open Objection Builder', 'Transfer duty']
            };
        }

        // --- INTEREST EXEMPTIONS ---
        if (/\b(interest|interest exempt|interest income|savings interest|interest.?free|section 10\(1\)\(i\))\b/.test(q) && data) {
            return {
                text: `💵 **Interest Income Exemption (${year} Tax Year)**\n\n**Annual Exemption:**\n• **Under 65:** R ${data.individual.interestExemption.under65.toLocaleString()}\n• **65 and older:** R ${data.individual.interestExemption.over65.toLocaleString()}\n\nInterest earned above these amounts is added to your taxable income and taxed at your marginal rate.\n\n**Includes:** Bank savings, fixed deposits, money market accounts, notice deposits, certain bonds.\n\n**Does NOT include:** Dividends (taxed differently), rental income, or crypto earnings.\n\n**Tip:** If you're earning significant interest, consider splitting savings between spouses to double the exemption.\n\n📜 *Section 10(1)(i), Income Tax Act.*`,
                sources: [{ title: 'Income Tax Act S10(1)(i)' }],
                chips: ['Dividend tax', 'Tax-free savings account', 'Tax brackets']
            };
        }

        // --- DIVIDENDS TAX ---
        if (/\b(dividend|dividends? tax|withholding.*dividend|dwt|section 64|shareholder)\b/.test(q) && data) {
            return {
                text: `💹 **Dividends Withholding Tax (DWT)**\n\n• **Rate:** ${(data.corporate.dividendsTax * 100)}%\n• **Who pays:** The company withholds the tax before paying you the dividend\n• **You receive:** 80% of the declared dividend (the company remits 20% to SARS)\n\n**Exemptions:**\n• Dividends between SA-resident companies\n• Dividends to certain tax-exempt entities (pension funds, PBOs)\n• Dividends to non-residents reduced by Double Tax Agreements (e.g. 5%-15% for some treaty countries)\n\n**Example:** If a company declares a R10,000 dividend, you receive R8,000 (R2,000 withheld by the company).\n\nDividends from SA companies are **exempt from income tax** in your hands — the DWT is the final tax.\n\n📜 *Sections 64E–64N, Income Tax Act.*`,
                sources: [{ title: 'Income Tax Act S64E-64N' }],
                chips: ['Interest exemption', 'CGT', 'Corporate tax rate']
            };
        }

        // --- CORPORATE TAX ---
        if (/\b(corporate tax|company tax|business tax|sbc|small business|turnover tax|trust.*tax|company rate)\b/.test(q) && data) {
            const sbcRows = data.corporate.sbc.map(b => {
                const maxStr = b.max === Infinity ? '+' : ` – R ${b.max.toLocaleString()}`;
                return `• R ${b.min.toLocaleString()}${maxStr}: ${(b.rate * 100)}%`;
            }).join('\n');

            return {
                text: `🏢 **Corporate Income Tax (${year} Tax Year)**\n\n**Standard Rate:** ${(data.corporate.standard * 100)}%\n**Trust Rate:** ${(data.corporate.trusts * 100)}%\n\n**Small Business Corporation (SBC) Rates:**\n${sbcRows}\n\n**SBC Qualifying Criteria:**\n• All shareholders must be natural persons\n• Gross income ≤ R20 million\n• Not a personal service provider\n• ≤ 20% of receipts from investment income\n\n**Dividends Tax:** ${(data.corporate.dividendsTax * 100)}% withholding tax on distributions\n\n📜 *Section 12E, Income Tax Act (SBC). Standard rate per SARS.*`,
                sources: [{ title: 'Income Tax Act S12E' }],
                chips: ['Dividend tax', 'VAT registration', 'Tax brackets']
            };
        }

        // --- TRAVEL ALLOWANCE ---
        if (/\b(travel allowance|travel deduction|logbook|section 8|car allowance|vehicle allowance|km rate|kilomet)\b/.test(q) && data) {
            return {
                text: `🚗 **Travel Allowance & Deductions (${year} Tax Year)**\n\n**If you receive a travel allowance:**\nYou can claim a deduction for business travel using one of two methods:\n\n**Method 1 — Actual Costs (Logbook Required):**\n• Keep a detailed logbook of all business trips\n• Claim actual fuel, maintenance, insurance, and depreciation costs\n• Multiply by (business km ÷ total km)\n\n**Method 2 — Deemed/Fixed Cost (SARS Table):**\n• Based on the value of your vehicle and distance driven\n• SARS prescribed rate: R${data.other.travelRate}/km (simplified)\n• 80% of the allowance is taxable if no logbook kept; reduced to 20% with a logbook proving >80% business use\n\n**Key Requirements:**\n• A logbook is essential for maximum deduction\n• Record: date, destination, purpose, km driven\n• Keep fuel receipts and vehicle service records\n\n📜 *Section 8(1)(b), Income Tax Act. SARS Interpretation Note 14.*`,
                sources: [{ title: 'Income Tax Act S8(1)(b)' }, { title: 'SARS IN14' }],
                chips: ['Tax brackets', 'Medical credits', 'Filing deadlines']
            };
        }

        // --- DONATIONS TAX ---
        if (/\b(donation|gift|donations? tax|section 54|section 56|bequeath|donate)\b/.test(q)) {
            return {
                text: `🎁 **Donations Tax**\n\n• **Rate:** 20% on the first R30,000,000, then 25% above that\n• **Annual Exemption:** R100,000 per individual per year\n• Donations between spouses are **exempt**\n• Donations to approved PBOs (Section 18A) are **deductible** (up to 10% of taxable income)\n\n**Who Pays:** The **donor** pays donations tax, not the recipient.\n\n**In Practice:**\nIf you donate R200,000 in a year:\n• R100,000 is exempt\n• R100,000 × 20% = R20,000 donations tax\n\n**Exception:** Donations made as bona fide business transactions, or under a government-funded scheme, may be exempt.\n\n📜 *Sections 54–64, Income Tax Act.*`,
                sources: [{ title: 'Income Tax Act S54-S64' }],
                chips: ['Estate duty', 'CGT exclusions', 'Tax deductions']
            };
        }

        // --- ESTATE DUTY ---
        if (/\b(estate duty|estate tax|death|inherit|inheritance|deceased|executor)\b/.test(q)) {
            return {
                text: `⚰️ **Estate Duty**\n\nWhen a person passes away, their estate may be subject to estate duty.\n\n• **Rate:** 20% on the first R30,000,000, then 25% above\n• **Abatement:** R3,500,000 (the first R3.5m is exempt)\n• **Spousal rollover:** Assets left to a surviving spouse are **exempt** from estate duty\n• The unused portion of a deceased spouse's abatement can be carried over\n\n**What's Included:**\n• All property owned at death (SA and worldwide)\n• Deemed property: life insurance payouts, retirement benefits (lump sum)\n• Less: Allowable deductions (debts, funeral costs, bequests to PBOs)\n\n**CGT on Death:**\nA separate capital gains tax event is triggered at death. The annual exclusion is R300,000 (instead of R40,000) and primary residence exclusion of R2,000,000 still applies.\n\n📜 *Estate Duty Act No. 45 of 1955. Income Tax Act (CGT on death).*`,
                sources: [{ title: 'Estate Duty Act' }],
                chips: ['Donations tax', 'CGT explained', 'Retirement']
            };
        }

        // --- CRYPTO TAX ---
        if (/\b(crypto|bitcoin|btc|eth|ethereum|digital asset|nft|blockchain|binance|luno|valr|altcoin)\b/.test(q)) {
            return {
                text: `₿ **Cryptocurrency Taxation in South Africa**\n\nSARS treats crypto as **property (an asset)**, not currency.\n\n**For Traders (Revenue Account):**\n• If you buy and sell crypto frequently, profits are taxed as **normal income** at your marginal rate (up to 45%)\n• Losses can be offset against other income\n\n**For Investors (Capital Account):**\n• If you hold crypto as a long-term investment, profits are taxed as **capital gains**\n• 40% inclusion rate for individuals → effectively up to 18% tax on gains\n• Annual exclusion of R40,000 applies\n\n**How SARS Determines Your Intent:**\n• Frequency of trades, holding period, intention, level of sophistication\n• No clear rule — SARS uses a "facts and circumstances" test\n\n**Reporting:**\n• You must declare crypto gains/losses in your ITR12 return\n• SARS has agreements with SA exchanges (Luno, VALR) to obtain your data\n• Non-disclosure is a criminal offence\n\n⚠️ **There is no "they can't track it" loophole.** SARS actively audits crypto holders.\n\n📜 *SARS Crypto Assets Tax Guide (2024). Income Tax Act.*`,
                sources: [{ title: 'SARS Crypto Assets Guide' }, { title: 'Income Tax Act' }],
                chips: ['CGT explained', 'Tax brackets', 'Filing deadlines']
            };
        }

        // --- TAX COMPLIANCE STATUS (TCS) ---
        if (/\b(tax compliance|tcs|tax clearance|good standing|clearance certificate|emigrat|foreign invest)\b/.test(q)) {
            return {
                text: `✅ **Tax Compliance Status (TCS)**\n\nA TCS PIN confirms you're in good standing with SARS.\n\n**Requirements:**\n• All tax returns filed and up to date\n• No outstanding tax debt (or a payment arrangement in place)\n• Registered for all applicable tax types\n\n**How to Apply:**\n1. Log in to SARS eFiling\n2. Go to: Tax Compliance Status → Request\n3. Select the reason (tender, good standing, emigration, foreign investment)\n4. SARS issues a TCS PIN (valid for 12 months)\n\n**When You Need It:**\n• Government tenders and contracts\n• Foreign investment allowance (R10m+)\n• Emigration / financial emigration\n• Certain licensing applications\n\n**Third-party Verification:**\nAnyone can verify your TCS status using your PIN on the SARS eFiling portal.\n\n📜 *Tax Administration Act, Chapter 11A. SARS Guide to TCS.*`,
                sources: [{ title: 'Tax Administration Act Ch11A' }],
                chips: ['Filing deadlines', 'Penalties', 'Tax thresholds']
            };
        }

        // --- UIF & SDL ---
        if (/\b(uif|unemployment|sdl|skills development|development levy|unemployment insurance)\b/.test(q)) {
            return {
                text: `👷 **UIF & SDL**\n\n**UIF (Unemployment Insurance Fund):**\n• **Contribution:** 1% of remuneration (employee) + 1% (employer) = 2% total\n• **Maximum:** Based on a ceiling of R17,712/month (R212,539.56/year)\n• **Benefits:** Temporary income if retrenched, maternity leave, illness, or death\n• **Claim:** Apply at your nearest Labour Centre or via uFiling\n\n**SDL (Skills Development Levy):**\n• **Rate:** 1% of total payroll\n• **Paid by:** Employer only (not deducted from employee)\n• **Exemption:** Employers with annual payroll ≤ R500,000\n• **Purpose:** Funds SETA training and skills development\n\n**On Your IRP5:**\n• **Source Code 4493:** UIF contributions\n• **SDL** doesn't appear on your IRP5 (it's an employer-only cost)\n\n📜 *Unemployment Insurance Act No. 63 of 2001. Skills Development Levies Act No. 9 of 1999.*`,
                sources: [{ title: 'UIF Act' }, { title: 'SDL Act' }],
                chips: ['Source codes', 'Tax brackets', 'Medical credits']
            };
        }

        // --- SOURCE CODES (IRP5) ---
        if (/\b(source code|irp5|it3|tax certificate|3601|3615|4001|4003|4474|4493|code\s*\d{4})\b/.test(q)) {
            const codeMatch = q.match(/\b(\d{4})\b/);
            let specificCode = '';
            if (codeMatch) {
                const codes = {
                    '3601': 'Gross Remuneration (salary/wages)',
                    '3605': 'Commission',
                    '3606': 'Overtime',
                    '3607': 'Annual bonus / 13th cheque',
                    '3610': 'Annuity from pension fund',
                    '3615': 'Travel allowance',
                    '3623': 'Antedated salary / back pay',
                    '3651': 'Foreign employment income',
                    '3673': 'Antedated salary adjustment',
                    '3701': 'Taxable lump sum (retrenchment)',
                    '3801': 'Taxable benefit (use of motor vehicle)',
                    '3810': 'Taxable benefit (accommodation)',
                    '3813': 'Taxable benefit (other)',
                    '4001': 'Medical scheme contributions (main member)',
                    '4003': 'Pension fund contributions',
                    '4005': 'Provident fund contributions',
                    '4006': 'Retirement annuity contributions',
                    '4474': 'Total PAYE deducted',
                    '4493': 'UIF contributions',
                    '4497': 'SDL contributions (employer)'
                };
                const desc = codes[codeMatch[1]];
                if (desc) {
                    specificCode = `\n\n🔎 **Source Code ${codeMatch[1]}:** ${desc}`;
                }
            }

            return {
                text: `📄 **IRP5/IT3(a) Source Codes**\n\nYour IRP5 certificate from your employer uses source codes. Here are the most common:${specificCode}\n\n**Income Codes:**\n• **3601** — Gross Remuneration (salary/wages)\n• **3605** — Commission\n• **3607** — Annual bonus / 13th cheque\n• **3615** — Travel allowance\n• **3701** — Retrenchment lump sum\n\n**Deduction Codes:**\n• **4001** — Medical scheme contributions\n• **4003** — Pension fund contributions\n• **4005** — Provident fund contributions\n• **4006** — Retirement annuity\n• **4474** — Total PAYE\n• **4493** — UIF contributions\n\n**Tip:** Your IRP5 is pre-populated on SARS eFiling. Always verify amounts match your payslips.\n\n📜 *SARS Business Requirements Specification (BRS).*`,
                sources: [{ title: 'SARS IRP5 Guide' }],
                chips: ['Tax calculation', 'Medical credits', 'Filing season']
            };
        }

        // --- PAYMENT ARRANGEMENTS ---
        if (/\b(payment plan|installment|can.?t pay|arrangement|owe sars|debt.*sars|payment arrangement)\b/.test(q)) {
            return {
                text: `💳 **SARS Payment Arrangements**\n\nIf you can't pay your full tax liability, you can apply for a payment plan:\n\n**How to Apply:**\n1. Log into SARS eFiling\n2. Go to: Payments → Payment Arrangement\n3. Propose monthly instalments (SARS may negotiate)\n4. Maximum term: **36 months**\n\n**Requirements:**\n• All tax returns must be filed and up to date\n• You must demonstrate inability to pay in full\n• May need to provide financial statements / bank statements\n\n**Important:**\n• **Interest** continues to accrue at the prescribed rate (currently ~10.25% p.a.)\n• If you miss a payment, the arrangement is cancelled and the full amount becomes due\n• SARS may require security (e.g. surety or cession) for large amounts\n\n**Tip:** Apply **before** the due date if possible — it shows good faith and may reduce penalty risk.\n\n📜 *Section 167, Tax Administration Act.*`,
                sources: [{ title: 'Tax Administration Act S167' }],
                chips: ['Penalties & interest', 'Filing deadlines', 'TCS']
            };
        }

        // --- PENALTIES & INTEREST ---
        if (/\b(penalt|fine|interest rate|late.?pay|non.?comply|admin.*penalt|understatement|penalties)\b/.test(q)) {
            return {
                text: `⚠️ **SARS Penalties & Interest**\n\n**Administrative Non-Compliance Penalties:**\n• **Late Filing:** Fixed penalty per month late, based on taxable income:\n  - Up to R250/month (income ≤ R250k)\n  - Up to R16,000/month (income > R50m)\n\n**Understatement Penalties (S222):**\n\n| Behaviour | Standard | Obstructive |\n|-----------|----------|-------------|\n| Substantial understatement | 10% | 20% |\n| Reasonable care not taken | 25% | 50% |\n| Gross negligence | 50% | 100% |\n| Intentional tax evasion | 75% | 150% |\n\n**Interest on Late Payment:**\n• Currently ~10.25% per annum (adjusted periodically)\n• Charged from the due date to the date of payment\n• Not tax-deductible\n\n**Voluntary Disclosure Programme (VDP):**\nIf you come to SARS before they find you, penalties may be significantly reduced or waived.\n\n📜 *Sections 208–223, Tax Administration Act No. 28 of 2011.*`,
                sources: [{ title: 'Tax Administration Act S208-223' }],
                chips: ['Payment arrangement', 'TCS', 'Filing deadlines']
            };
        }

        // --- EXEMPTIONS (General S10) ---
        if (/\b(exempt|exemption|not taxable|tax.?free|section 10|tax.?free saving|tfsa)\b/.test(q) && data) {
            return {
                text: `🔓 **Common Tax Exemptions (${year})**\n\n**Section 10 Exemptions:**\n• **Interest income:** Up to R${data.individual.interestExemption.under65.toLocaleString()} (under 65) / R${data.individual.interestExemption.over65.toLocaleString()} (65+)\n• **SA dividends:** Exempt from income tax (DWT withheld)\n• **Foreign employment income:** If you worked abroad for 183+ days (with 60+ consecutive), the first R1.25 million is exempt\n• **Retrenchment lump sums:** Calculated on a retirement fund table\n\n**Tax-Free Savings Account (TFSA):**\n• Contributions capped at R36,000/year, R500,000 lifetime\n• Interest, dividends, and capital gains in the account are **completely tax-free**\n• Over-contribution penalty: 40% of excess\n\n**Below-Threshold Income:**\n• Under 65: R${data.individual.thresholds.under65.toLocaleString()}\n• 65–74: R${data.individual.thresholds.age65to75.toLocaleString()}\n• 75+: R${data.individual.thresholds.over75.toLocaleString()}\n\n📜 *Section 10, Income Tax Act. SARS Tax-Free Savings Guide.*`,
                sources: [{ title: 'Income Tax Act S10' }],
                chips: ['Interest exemption', 'Tax thresholds', 'CGT exclusions']
            };
        }

        // --- TAX-FREE SAVINGS ---
        if (/\b(tfsa|tax.?free saving|tax free investment)\b/.test(q)) {
            return {
                text: `🏦 **Tax-Free Savings Account (TFSA)**\n\n• **Annual limit:** R36,000\n• **Lifetime limit:** R500,000\n• **Tax benefit:** Interest, dividends, and capital gains earned inside the account are **completely tax-free** — no tax ever\n\n**Rules:**\n• You can invest in unit trusts, ETFs, fixed deposits, or money market funds within a TFSA\n• Over-contribution penalty: **40% of the excess** — be very careful\n• You can withdraw anytime, but the withdrawal amount doesn't "restore" your annual/lifetime limit\n\n**Strategy:** Max out your R36,000/year consistently. Over 20 years at ~10% growth, this could grow to over R2 million — completely tax-free.\n\n📜 *Section 12T, Income Tax Act.*`,
                sources: [{ title: 'Income Tax Act S12T' }],
                chips: ['Interest exemption', 'Retirement deductions', 'Tax brackets']
            };
        }

        // --- SARS EFILING ---
        if (/\b(efiling|e.?filing|sars online|sars app|mobapp|register.*sars|create.*account)\b/.test(q)) {
            return {
                text: `🌐 **SARS eFiling**\n\n**How to Register:**\n1. Go to www.sarsefiling.co.za\n2. Click "Register"\n3. Provide your ID number, contact details, and banking info\n4. Verify via OTP\n\n**What You Can Do:**\n• File ITR12 (individual) and other returns\n• View assessments and statements of account\n• Request tax compliance status (TCS)\n• Set up payment arrangements\n• Submit objections and appeals\n• Apply for VAT/PAYE registration\n\n**SARS MobiApp:**\n• Available on iOS and Android\n• File simplified returns, view balances, book appointments\n\n**Tip:** Enable two-factor authentication for security.\n\n📜 *SARS eFiling User Guide.*`,
                sources: [{ title: 'SARS eFiling' }],
                chips: ['Filing deadlines', 'TCS', 'IRP5 source codes']
            };
        }

        // --- OBJECTIONS & APPEALS ---
        if (/\b(appeal|dispute.*sars|disagree.*assessment|object.*assessment|notice of objection|rule 7)\b/.test(q)) {
            return {
                text: `⚖️ **Objections & Appeals Against SARS**\n\n**Step 1 — Request for Reasons (Optional):**\n• Submit within 30 days of assessment\n• SARS must respond within 45 days\n\n**Step 2 — Notice of Objection:**\n• File within 30 business days of assessment (or within 30 days of receiving reasons)\n• Submit via eFiling: Disputes → Lodge Objection\n• State your grounds clearly with supporting documents\n\n**Step 3 — If Objection Denied:**\n• **Appeal** within 30 business days\n• SARS may propose ADR (Alternative Dispute Resolution) at this stage\n\n**Step 4 — Tax Court:**\n• If ADR fails, the matter goes to the Tax Board or Tax Court\n• You'll likely need a tax attorney at this stage\n\n**Important:**\n• Filing a dispute does NOT suspend your payment obligation\n• You can apply for suspension of payment pending the outcome (S164(3))\n\n📜 *Chapter 9, Tax Administration Act. Rules Promulgated under S103.*`,
                sources: [{ title: 'Tax Administration Act Ch9' }],
                chips: ['Penalties', 'Payment arrangement', 'TCS']
            };
        }

        // --- SECTION 6QUAT (FOREIGN TAX CREDITS) ---
        if (/\b(6quat|foreign tax credit|double tax|foreign.*credit|tax.*credit.*foreign|dta|double taxation)\b/.test(q)) {
            return {
                text: `🌍 **Section 6quat — Foreign Tax Credits**\n\nWhen a South African resident earns income abroad (exceeding the R1.25m exemption), **double taxation** may occur. Section 6quat provides relief.\n\n**Key Distinction:**\n| Type | Effect |\n|------|--------|\n| **Tax Deduction** | Reduces *taxable income* |\n| **Tax Credit (S6quat)** | Reduces *tax payable* — more beneficial |\n\n**How it works:**\n1. Calculate your SA tax on worldwide income\n2. Determine foreign tax paid on that income\n3. The credit is the **lesser of** the foreign tax paid or the SA tax attributable to that foreign income\n\n**2026 Amendment:** The full foreign tax credit may now be applied against the taxable portion of **capital gains** (previously only proportional).\n\n**Compliance Checklist:**\n• Foreign tax assessment / payment receipts\n• Source code 3651 on IRP5 (foreign income)\n• Proof of days spent abroad (183/60-day rule)\n• Double Tax Agreement (DTA) certificate if applicable\n\n📜 *Section 6quat, Income Tax Act. SARS Interpretation Note 18.*`,
                sources: [{ title: 'Income Tax Act S6quat' }, { title: 'SARS IN18' }],
                chips: ['Expatriate tax', 'Tax brackets', 'Filing deadlines']
            };
        }

        // --- EXPATRIATE TAX (S10(1)(o)(ii)) ---
        if (/\b(expat|expatriate|work abroad|foreign employ|section 10\(1\)\(o\)|work overseas|seafar|maritime)\b/.test(q)) {
            return {
                text: `✈️ **Expatriate Tax — Section 10(1)(o)(ii)**\n\nSouth African tax residents working abroad may qualify for a partial exemption on foreign employment income:\n\n**Land-Based Employees — S10(1)(o)(ii):**\n| Requirement | Detail |\n|------------|--------|\n| Days abroad | >183 days in any 12-month period |\n| Continuous period | >60 consecutive days in that 12-month period |\n| Exemption cap | First **R1,250,000** of qualifying income |\n| Excess | Taxed at normal SA marginal rates (S6quat credit may apply) |\n\n**Seafarers — S10(1)(o)(i):**\n• **No cap** on the exemption\n• Must be employed on a ship engaged in international shipping\n• Must meet the 183/60-day rule\n\n**Mechanism & Implications:** This exemption exists because SA taxes residents on **worldwide income**. Without it, expatriates face the full burden of double taxation. Amounts above R1.25m remain taxable but may qualify for Section 6quat relief.\n\n**Compliance Checklist:**\n• Passport stamps / travel records proving days abroad\n• Foreign employment contract\n• Source code 3651 on IRP5\n• Foreign tax return / certificates\n\n📜 *Section 10(1)(o)(ii), Income Tax Act. SARS IN16.*`,
                sources: [{ title: 'Income Tax Act S10(1)(o)' }, { title: 'SARS IN16' }],
                chips: ['Section 6quat', 'Tax on R1,500,000', 'Filing deadlines']
            };
        }

        // --- SOLAR / ENERGY S12B / S12BA ---
        if (/\b(solar|panel|energy|section 12b|section 12ba|renewable|photovoltaic|inverter|rooftop)\b/.test(q)) {
            return {
                text: `☀️ **Solar Energy Tax Deductions**\n\n**Section 12BA (125% deduction) — EXPIRED:**\n\n> ⚠️ Section 12BA, which allowed a **125% first-year deduction** for qualifying solar PV panels, **expired on 28 February 2025**. Installations after this date do not qualify for the enhanced deduction.\n\n**Section 12B (100% deduction) — Still Available:**\n| Criteria | Detail |\n|----------|--------|\n| Qualifying assets | Solar PV panels, wind turbines, CSP |\n| System size | **<1 MW** |\n| Deduction | **100% in year one** (accelerated write-off) |\n| Must be used | In the production of income |\n\n**For Individuals (post-S12BA):** No specific individual incentive remains after 28 Feb 2025. Future incentives pending 2026 Budget announcement.\n\n**For Businesses:** Section 12B remains a powerful incentive — the full cost of a qualifying solar installation can be written off in the year of installation, reducing taxable income immediately.\n\n📜 *Section 12B, Income Tax Act. Section 12BA (expired 28 Feb 2025).*`,
                sources: [{ title: 'Income Tax Act S12B' }, { title: 'SARS Solar Guide' }],
                chips: ['Corporate tax', 'Tax brackets', 'Filing deadlines']
            };
        }

        // --- BRACKET CREEP / GNU / BUDGET ---
        if (/\b(bracket creep|inflation.*tax|gnu|government.*national|budget.*2025|not.*adjusted|fiscal drag)\b/.test(q)) {
            return {
                text: `📉 **Bracket Creep & The GNU Budget Context (${year})**\n\nThe 2025/26 tax brackets were **NOT adjusted for inflation**, resulting in what economists call "bracket creep" or "fiscal drag."\n\n**What this means:**\n| Scenario | Effect |\n|----------|--------|\n| Salary increases by inflation (e.g. 5%) | A larger portion falls into higher brackets |\n| Brackets remain static | Effective tax rate increases *without* a rate change |\n| Result | A **real tax increase** through inaction |\n\n**GNU Context:** The Government of National Unity (GNU) budget process introduced political complexity. The controversial VAT increase was reversed, but bracket adjustments were not implemented — resulting in a de facto tax hike for all salary earners.\n\n**Impact Example:** A taxpayer earning R600,000 who receives a 5% inflation-linked increase to R630,000 will pay approximately R1,500 more in tax than if brackets had been inflation-adjusted.\n\n**Historical precedent:** SA has occasionally frozen brackets, but multi-year freezes compound the impact significantly.\n\n📜 *Rates and Monetary Amounts Act. National Treasury Budget Review ${year}.*`,
                sources: [{ title: 'National Treasury' }, { title: 'Budget Review' }],
                chips: ['Tax brackets', 'Tax on R600,000', 'VAT status']
            };
        }

        // --- ADDITIONAL BROAD TOPIC CATCHES ---
        // Deductions / claims
        if (/\b(deduct|claim|write.?off|expense|business expense|home office|work from home)\b/.test(q)) {
            return ConversationEngine.wrap({
                text: `📝 **Tax Deductions & Claims**\n\nSeveral deductions are available to South African taxpayers:\n\n• **Section 11F — Retirement fund contributions:** Up to 27.5% of the higher of remuneration or taxable income (capped at R350,000)\n• **Section 6A/6B — Medical tax credits:** Monthly credits per dependant, plus additional credits for out-of-pocket expenses\n• **Section 8(1)(b) — Travel allowance:** Claim actual costs with a logbook, or use the SARS deemed rate\n• **Section 18A — Donations to PBOs:** Deductible up to 10% of taxable income\n• **Home office:** A dedicated room used exclusively for trade — proportional deduction of rent/bond interest, utilities\n\n⚠️ **Important:** You must have **supporting documents** for every deduction claimed. SARS may request proof during verification.\n\n📜 *Income Tax Act — various sections. SARS Guide on Deductions.*`,
                sources: [{ title: 'Income Tax Act' }],
                chips: ['Retirement deductions', 'Medical credits', 'Travel allowance']
            }, 'income_tax', context);
        }

        // Freelance / self-employed / side hustle
        if (/\b(freelance|self.?employ|sole.?prop|side.?hustle|contract|independent|gig|1099|consultant)\b/.test(q)) {
            return ConversationEngine.wrap({
                text: `👩‍💻 **Freelancers & Self-Employed Taxpayers**\n\nIf you earn income outside of formal employment, here's what you need to know:\n\n• **You're a provisional taxpayer** — you must make two estimated payments per year (31 Aug & end Feb)\n• **Taxable income = revenue − allowable expenses** — keep records of all business-related costs\n• **Deductible expenses include:** equipment, software, data, travel (with logbook), home office (dedicated room), professional memberships\n• **VAT registration** is required if turnover exceeds R1,000,000 in 12 months (voluntary above R50,000)\n• **File ITR12** at year-end — your net profit is added to any other income and taxed on the sliding scale\n\n💡 **Pro tip:** Open a separate business bank account and keep all invoices/receipts. SARS takes record-keeping seriously.\n\n📜 *Income Tax Act (provisional tax: Fourth Schedule). SARS guides for sole proprietors.*`,
                sources: [{ title: 'SARS Independent Contractors Guide' }],
                chips: ['Provisional tax', 'Tax brackets', 'VAT registration']
            }, 'provisional', context);
        }

        // Bonus / commission / overtime
        if (/\b(bonus|13th cheque|commission|overtime|performance|incentive)\b/.test(q) && !/source code|irp5/.test(q)) {
            return ConversationEngine.wrap({
                text: `💼 **Bonus, Commission & Overtime Tax Treatment**\n\n• **All bonuses, commissions, and overtime** are taxable as part of your gross remuneration\n• Your employer deducts PAYE on these amounts — often at a higher rate because they're annualised\n• **13th cheque / annual bonus** is spread across 12 months for PAYE purposes, but the full amount is taxable\n• **Commission earners** may register as provisional taxpayers if commission exceeds a threshold\n\n**IRP5 Source Codes:**\n• **3607** — Annual bonus / 13th cheque\n• **3605** — Commission\n• **3606** — Overtime payments\n\n📜 *Section 7, Income Tax Act. Fourth Schedule (PAYE). SARS Guide on Remuneration.*`,
                sources: [{ title: 'Income Tax Act' }],
                chips: ['Tax brackets', 'IRP5 source codes', 'Filing deadlines']
            }, 'income_tax', context);
        }

        // Retrenchment / severance
        if (/\b(retrench|severance|redundan|package|laid off|terminate|fired|let go)\b/.test(q)) {
            return ConversationEngine.wrap({
                text: `📋 **Retrenchment / Severance Package Taxation**\n\n• Severance benefits are taxed using the **retirement lump sum tax table** (more favourable than normal income tax rates)\n• The first **R550,000** of combined lifetime retirement lump sums is **tax-free**\n• Amounts above R550,000 are taxed at rates between 18% and 36%\n• Your employer deducts the tax before paying you\n\n**Important nuances:**\n• Previous retirement lump sums reduce your tax-free portion (lifetime cumulative)\n• Severance pay must be due to redundancy, not resignation\n• Notice period pay, leave pay, and accrued bonuses are taxed as normal income — not as lump sums\n\n**UIF:** You can also claim from the Unemployment Insurance Fund (UIF) — up to 238 days of benefits.\n\n📜 *Second Schedule, Income Tax Act. Unemployment Insurance Act.*`,
                sources: [{ title: 'Income Tax Act, Second Schedule' }],
                chips: ['UIF & SDL', 'Tax brackets', 'Two-Pot retirement']
            }, 'income_tax', context);
        }

        // Rental income / property letting
        if (/\b(rent|rental|tenant|landlord|letting|airbnb|property income|lease|rent out)\b/.test(q) && !/municipal|rates|valuation|objection/.test(q)) {
            return ConversationEngine.wrap({
                text: `🏠 **Rental Income Tax**\n\n• Rental income is **fully taxable** and must be declared on your ITR12\n• You become a **provisional taxpayer** if rental is your only non-salary income exceeding R30,000\n\n**Allowable Deductions:**\n• Bond interest (proportional if mixed-use)\n• Rates, levies, and insurance\n• Repairs and maintenance (not improvements)\n• Agent commission and advertising\n• Wear and tear on furniture/appliances\n\n**Not Deductible:**\n• Capital improvements (these affect CGT base cost when you sell)\n• Your own portion if you live in the property\n\n💡 **Tip:** Keep all receipts and invoices. SARS has data-matching with Deeds Office and banks — they know about your properties.\n\n📜 *SARS Guide on Rental Income from Residential Property.*`,
                sources: [{ title: 'SARS Rental Income Guide' }],
                chips: ['CGT on property', 'Provisional tax', 'Tax brackets']
            }, 'income_tax', context);
        }

        // Small business
        if (/\b(small business|start.?up|turnover tax|micro|business tax rate)\b/.test(q) && !/corporate/.test(q)) {
            return ConversationEngine.wrap({
                text: `🏪 **Small Business Tax Options**\n\nSouth Africa offers two preferential regimes:\n\n**1. Small Business Corporation (SBC):**\n• Qualifying criteria: All shareholders natural persons, turnover ≤ R20m\n• Progressive rates: 0% on first R95,750, then 7%–21% (vs 27% standard)\n• Asset write-offs: 50%–100% in year one for manufacturing assets\n\n**2. Turnover Tax (Micro Businesses):**\n• For businesses with turnover ≤ R1,000,000\n• Simple 0%–3% tax on turnover (not profit)\n• No VAT registration required (but you can't claim input VAT)\n• Replaces income tax, VAT, CGT, and dividends tax\n\n💡 **Which is better?** Turnover tax is simpler but often more expensive for profitable businesses. SBC rates reward profitability. Consult a tax practitioner.\n\n📜 *Section 12E (SBC), Sixth Schedule (Turnover Tax), Income Tax Act.*`,
                sources: [{ title: 'Income Tax Act S12E, Sixth Schedule' }],
                chips: ['Corporate tax', 'VAT registration', 'Filing deadlines']
            }, 'corporate', context);
        }

        // Disability / impairment
        if (/\b(disab|impair|handicap|special needs)\b/.test(q)) {
            return ConversationEngine.wrap({
                text: `♿ **Tax Benefits for Persons with Disabilities**\n\n• **Enhanced medical tax credits (S6B):** If you or a dependant has a disability, qualifying expenses exceeding 7.5% of taxable income generate an additional medical tax credit — regardless of age\n• **Disability-related travel:** Modified vehicle costs may qualify under travel deductions\n• **Assistive devices:** Medical expenses for assistive devices are qualifying expenses under S6B\n• **Home modifications:** Ramps, lifts, and structural modifications for access qualify as medical expenses\n\n**Documentation Required:**\n• ITR-DD (Confirmation of Diagnosis of Disability) form from a registered medical practitioner\n• Receipts for all disability-related expenses\n\n📜 *Sections 6A, 6B, and 18(1)(d), Income Tax Act. SARS Disability Guide.*`,
                sources: [{ title: 'SARS Disability Guide' }],
                chips: ['Medical credits', 'Tax rebates', 'Filing deadlines']
            }, 'medical', context);
        }

        // Lump sum / retirement withdrawal (non-Two-Pot)
        if (/\b(lump sum|retirement lump|withdrawal lump|cash out|encash|commut)\b/.test(q) && !/two.?pot|savings.?pot/.test(q)) {
            return ConversationEngine.wrap({
                text: `💰 **Retirement Lump Sum Taxation**\n\nWhen you retire, resign, or are retrenched, lump sums from retirement funds are taxed on a special table:\n\n**Retirement / Death / Retrenchment Lump Sum Table:**\n| Taxable Amount | Rate |\n|---------------|------|\n| First R550,000 | 0% |\n| R550,001 – R770,000 | 18% |\n| R770,001 – R1,155,000 | 27% |\n| R1,155,001+ | 36% |\n\n⚠️ **Lifetime cumulative:** All retirement lump sums you've ever received are added together. Previous tax-free amounts reduce your current exemption.\n\n📜 *Second Schedule, Income Tax Act. SARS Retirement Fund Lump Sum Guide.*`,
                sources: [{ title: 'Income Tax Act, Second Schedule' }],
                chips: ['Two-Pot withdrawal', 'Retirement deductions', 'Tax brackets']
            }, 'retirement', context);
        }

        // --- FUZZY TOPIC MATCHER (last chance before fallback) ---
        // Guard against infinite recursion: if already redirected, skip to fallback
        if (context && context._fuzzyRedirect) {
            // Fall through to default fallback below
        } else {
            const fuzzyKeywords = {
                'income_tax': ['income', 'salary', 'earn', 'pay', 'wage', 'paye', 'tax', 'annual', 'employment', 'job', 'work', 'money', 'rand'],
                'brackets': ['bracket', 'rate', 'marginal', 'sliding', 'scale', 'table', 'percentage'],
                'vat': ['vat', 'value', 'added', 'invoice', 'vendor', 'zero', 'rated', 'supply'],
                'cgt': ['capital', 'gain', 'sell', 'share', 'asset', 'profit', 'disposal', 'sold'],
                'transfer_duty': ['property', 'house', 'buy', 'purchase', 'transfer', 'duty', 'home', 'bond', 'mortgage'],
                'two_pot': ['pot', 'retirement', 'withdraw', 'savings', 'seed', 'vested', 'pension', 'fund'],
                'medical': ['medical', 'health', 'doctor', 'hospital', 'gap', 'aid', 'scheme', 'prescription'],
                'retirement': ['pension', 'annuity', 'provident', 'contribute', 'ra', 'preservation', 'retire', 'old age'],
                'filing': ['file', 'submit', 'deadline', 'season', 'return', 'itr', 'efiling', 'sars'],
                'penalties': ['penalty', 'late', 'fine', 'interest', 'overdue', 'non-compliance', 'miss'],
                'crypto': ['crypto', 'bitcoin', 'coin', 'token', 'blockchain', 'mining', 'exchange', 'digital'],
                'municipal': ['municipal', 'rates', 'water', 'electricity', 'refuse', 'property rates', 'council'],
                'travel': ['travel', 'car', 'vehicle', 'logbook', 'km', 'distance', 'fuel', 'petrol', 'diesel'],
                'donations': ['donate', 'gift', 'charity', 'ngo', 'npo', 'pbo', 'section 18a'],
                'estate': ['estate', 'death', 'inherit', 'will', 'executor', 'deceased', 'beneficiary'],
                'corporate': ['company', 'business', 'corporate', 'cc', 'pty', 'director', 'sbc'],
                'dividends': ['dividend', 'shareholder', 'distribution', 'withholding'],
                'interest': ['interest', 'savings', 'deposit', 'bank', 'fixed deposit', 'money market'],
                'tfsa': ['tfsa', 'tax free', 'savings account', 'etf', 'unit trust'],
                'solar': ['solar', 'panel', 'energy', 'renewable', 'inverter', 'battery', 'loadshedding'],
                'expat': ['expat', 'abroad', 'overseas', 'emigrate', 'foreign', 'work abroad'],
                'tcs': ['compliance', 'clearance', 'tcs', 'pin', 'good standing', 'tender'],
                'uif_sdl': ['uif', 'unemployment', 'sdl', 'skills', 'labour'],
                'payment': ['payment', 'arrangement', 'instalment', 'owe', 'debt', 'afford'],
                'objections': ['object', 'appeal', 'dispute', 'disagree', 'assessment', 'incorrect']
            };

            const words = q.split(/\s+/);
            let bestTopic = null;
            let bestScore = 0;

            for (const [topic, keywords] of Object.entries(fuzzyKeywords)) {
                let score = 0;
                for (const word of words) {
                    if (keywords.some(kw => word.includes(kw) || kw.includes(word))) {
                        score++;
                    }
                }
                if (score > bestScore) {
                    bestScore = score;
                    bestTopic = topic;
                }
            }

            // If we matched at least 2 keywords or 1 strong keyword in a short query, redirect
            if (bestScore >= 2 || (bestScore >= 1 && words.length <= 5)) {
                const topicQueries = {
                    'income_tax': 'tax brackets', 'brackets': 'tax brackets', 'vat': 'vat',
                    'cgt': 'capital gains tax', 'two_pot': 'two-pot', 'filing': 'filing deadline',
                    'penalties': 'penalties', 'crypto': 'crypto tax', 'medical': 'medical credits',
                    'transfer_duty': 'transfer duty', 'municipal': 'municipal rates',
                    'retirement': 'retirement deduction', 'travel': 'travel allowance',
                    'donations': 'donations tax', 'estate': 'estate duty', 'corporate': 'corporate tax',
                    'dividends': 'dividends tax', 'interest': 'interest exemption',
                    'tfsa': 'tax free savings', 'solar': 'solar deduction',
                    'expat': 'expatriate tax', 'tcs': 'tax compliance',
                    'payment': 'payment arrangement', 'objections': 'dispute sars',
                    'uif_sdl': 'uif sdl'
                };
                const redirectQuery = topicQueries[bestTopic] || bestTopic;
                const redirectResult = this.respond(redirectQuery, { ...context, _fuzzyRedirect: true });
                const topicLabel = ConversationEngine.topicLabels[bestTopic] || bestTopic;
                redirectResult.text = `💡 Based on your question, here's what I found on **${topicLabel}**:\n\n` + redirectResult.text.replace(/^.*?\n\n/, '');
                return redirectResult;
            }
        }

        // --- DEFAULT FALLBACK (constructive, never says "cannot help") ---
        const discussed = (context && context.topicsDiscussed) || [];
        const lastLabel = context && context.lastTopic ? ConversationEngine.topicLabels[context.lastTopic] : null;
        const fallbackOpener = lastLabel
            ? `Let me point you in the right direction! We were just discussing **${lastLabel}** — would you like to continue with that?`
            : `Let me point you in the right direction!`;

        return {
            text: `${fallbackOpener}\n\nI'm your South African tax specialist. Here's what I can do — just ask naturally:\n\n• **Income Tax** — *"How much tax on R500,000?"*\n• **Two-Pot Retirement** — *"Explain the Two-Pot system"*\n• **VAT / CGT / Crypto** — *"How does VAT work?"*\n• **Filing & Deadlines** — *"When do I file my return?"*\n• **Penalties & Objections** — *"What if I filed late?"*\n• **Property & Municipal Rates** — *"Estimate my rates"*\n• **Freelancing & Business** — *"Tax for self-employed"*\n• **Deductions & Credits** — *"What can I claim?"*\n\nTry rephrasing your question, or tap a suggestion below!`,
            sources: [{ title: 'TaxEase Advisor' }],
            chips: ['Tax on R500,000', 'Two-Pot explained', 'Filing deadlines', 'What can I claim?']
        };
    },

    // Outer wrapper that applies conversational layer
    ask(query, context) {
        const result = this.respond(query, context);
        // Skip wrapping for pending calculation responses (decision tree flow)
        // to preserve action chips like "I'm 35", "I'm 65, 2 dependants"
        if (result._pendingCalc) {
            return result;
        }
        // Apply conversational wrapper if the handler didn't already do so
        const topic = result._topic || this._detectTopic(query);
        if (topic && result.text && !result._wrapped) {
            return ConversationEngine.wrap(result, topic, context);
        }
        return result;
    },

    // Best-effort topic detection for context tracking
    _detectTopic(query) {
        const q = query.toLowerCase();
        const topicMap = [
            [/tax bracket|bracket|marginal rate|tax rate|tax table|sliding scale/, 'brackets'],
            [/tax on|earn|income|salary|make|paye|calculate tax|how much tax/, 'income_tax'],
            [/rebate|reduce.*tax|primary rebate/, 'rebates'],
            [/threshold|minimum income|tax.?free|do i need to pay/, 'thresholds'],
            [/vat|value added|zero.?rat|exempt.*supply/, 'vat'],
            [/capital gain|cgt|sell.*property|sell.*share|eighth schedule/, 'cgt'],
            [/transfer duty|buy.*property|stamp duty/, 'transfer_duty'],
            [/two.?pot|savings.?pot|withdraw.*retire/, 'two_pot'],
            [/medical|medical aid|section 6a/, 'medical'],
            [/pension|retirement|ra fund|section 11f/, 'retirement'],
            [/deadline|filing|submit|due date|filing season/, 'filing'],
            [/provisional tax|provisional taxpayer|itr6/, 'provisional'],
            [/crypto|bitcoin|ethereum|digital asset|luno/, 'crypto'],
            [/municipal|rates|property rate|valuation|objection/, 'municipal'],
            [/travel allowance|logbook|car allowance/, 'travel'],
            [/donation|gift|donations? tax/, 'donations'],
            [/estate duty|death|inherit/, 'estate'],
            [/corporate|company tax|business tax|sbc/, 'corporate'],
            [/dividend|dwt|section 64/, 'dividends'],
            [/interest|interest exempt|savings interest/, 'interest'],
            [/tfsa|tax.?free saving/, 'tfsa'],
            [/solar|panel|section 12b|renewable/, 'solar'],
            [/expat|work abroad|foreign employ/, 'expat'],
            [/6quat|foreign tax credit|double tax/, 'foreign_credit'],
            [/tax compliance|tcs|tax clearance/, 'tcs'],
            [/penalt|fine|late.*pay|non.*comply/, 'penalties'],
            [/payment plan|can.?t pay|arrangement|owe sars/, 'payment'],
            [/source code|irp5|it3/, 'source_codes'],
            [/efiling|sars online|sars app/, 'efiling'],
            [/appeal|dispute.*sars|object.*assessment/, 'objections'],
            [/uif|sdl|unemployment|skills development/, 'uif_sdl'],
            [/bracket creep|inflation.*tax|gnu|fiscal drag/, 'bracket_creep'],
            [/exempt|exemption|not taxable|section 10/, 'exemptions']
        ];
        for (const [pattern, topic] of topicMap) {
            if (pattern.test(q)) return topic;
        }
        return null;
    }
};

// Expose globally for browser and testing
if (typeof window !== 'undefined') window.TaxAdvisor = TaxAdvisor;
else if (typeof global !== 'undefined') global.TaxAdvisor = TaxAdvisor;
