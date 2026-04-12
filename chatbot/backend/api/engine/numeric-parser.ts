/**
 * South African Numeric Format Parser
 * Handles R1,000,000 | R 1 000 000 | 1000000.00 | 1.5 million | 500k | R2.5m | 15% | source codes | tax ref numbers
 */

export interface ParsedNumber {
    type: 'currency' | 'percentage' | 'source_code' | 'tax_ref' | 'raw_number';
    value: number;
    raw: string;
    formatted: string;
}

// Multiplier keywords
const MULTIPLIERS: Record<string, number> = {
    'k': 1_000,
    'thousand': 1_000,
    'thou': 1_000,
    'm': 1_000_000,
    'mil': 1_000_000,
    'million': 1_000_000,
    'b': 1_000_000_000,
    'billion': 1_000_000_000,
};

/**
 * Parse a South African formatted number string into a numeric value.
 * Handles: R1,000,000 | R 1 000 000 | 1000000.00 | 1.5 million | 500k | R2.5m
 */
export function parseZAR(input: string): number {
    if (!input || typeof input !== 'string') return 0;

    let cleaned = input.trim();

    // Remove currency prefix
    cleaned = cleaned.replace(/^r\s*/i, '').replace(/\s*rand\s*$/i, '');

    // Check for multiplier suffix (e.g., "1.5m", "500k", "2 million")
    const multiplierMatch = cleaned.match(/^([\d\s,.]+)\s*(k|thousand|thou|m|mil|million|b|billion)\b/i);
    if (multiplierMatch) {
        const numPart = multiplierMatch[1].replace(/[\s,]/g, '');
        const mult = MULTIPLIERS[multiplierMatch[2].toLowerCase()];
        const val = parseFloat(numPart);
        return isNaN(val) ? 0 : val * (mult || 1);
    }

    // Remove spaces used as thousands separators (SA style: 1 000 000)
    // But preserve decimal: "1 000 000.50"
    // Strategy: if spaces separate groups of 3 digits, treat as thousands sep
    cleaned = cleaned.replace(/(\d)\s+(\d{3})\b/g, '$1$2');
    // Repeat to handle multiple groups: "1 000 000" → "1000 000" → "1000000"
    cleaned = cleaned.replace(/(\d)\s+(\d{3})\b/g, '$1$2');
    cleaned = cleaned.replace(/(\d)\s+(\d{3})\b/g, '$1$2');

    // Remove commas (used as thousands separator)
    cleaned = cleaned.replace(/,/g, '');

    // Parse the remaining numeric string
    const val = parseFloat(cleaned);
    return isNaN(val) ? 0 : val;
}

/**
 * Extract all numeric entities from a text query.
 * Returns categorized parsed numbers.
 */
export function extractNumbers(text: string): ParsedNumber[] {
    if (!text || typeof text !== 'string') return [];

    const results: ParsedNumber[] = [];
    const seen = new Set<string>();

    // 1. Currency amounts: R1,000,000 or R 1 000 000 or R2.5m etc.
    const currencyPatterns = [
        /r\s*[\d][\d\s,.]*\s*(?:k|thousand|thou|m|mil|million|b|billion)\b/gi,
        /r\s*[\d][\d\s,.]*(?:\.\d{1,2})?/gi,
        /[\d][\d\s,.]*(?:\.\d{1,2})?\s*rand\b/gi,
    ];
    for (const pattern of currencyPatterns) {
        let match;
        while ((match = pattern.exec(text)) !== null) {
            const raw = match[0].trim();
            if (seen.has(raw)) continue;
            seen.add(raw);
            const value = parseZAR(raw);
            if (value > 0) {
                results.push({
                    type: 'currency',
                    value,
                    raw,
                    formatted: `R${value.toLocaleString('en-ZA')}`
                });
            }
        }
    }

    // 2. Percentage values: 15%, 27.5%
    const pctPattern = /(\d+(?:\.\d+)?)\s*%/g;
    let pctMatch;
    while ((pctMatch = pctPattern.exec(text)) !== null) {
        const raw = pctMatch[0].trim();
        if (seen.has(raw)) continue;
        seen.add(raw);
        const value = parseFloat(pctMatch[1]);
        if (!isNaN(value)) {
            results.push({
                type: 'percentage',
                value: value / 100,
                raw,
                formatted: `${value}%`
            });
        }
    }

    // 3. Tax Reference Numbers: exactly 10 digits
    const taxRefPattern = /\b(\d{10})\b/g;
    let taxRefMatch;
    while ((taxRefMatch = taxRefPattern.exec(text)) !== null) {
        const raw = taxRefMatch[1];
        if (seen.has(raw)) continue;
        seen.add(raw);
        results.push({
            type: 'tax_ref',
            value: parseInt(raw),
            raw,
            formatted: raw
        });
    }

    // 4. Source codes: 4-digit numbers that look like SARS codes (3xxx, 4xxx)
    const sourceCodePattern = /\b([34]\d{3})\b/g;
    let scMatch;
    while ((scMatch = sourceCodePattern.exec(text)) !== null) {
        const raw = scMatch[1];
        if (seen.has(raw)) continue;
        seen.add(raw);
        results.push({
            type: 'source_code',
            value: parseInt(raw),
            raw,
            formatted: `Code ${raw}`
        });
    }

    // 5. Raw numbers with multipliers (no R prefix): "500k income", "1.5 million"
    const rawMultPattern = /([\d,.]+)\s*(k|thousand|thou|m|mil|million|b|billion)\b/gi;
    let rawMultMatch;
    while ((rawMultMatch = rawMultPattern.exec(text)) !== null) {
        const raw = rawMultMatch[0].trim();
        if (seen.has(raw)) continue;
        seen.add(raw);
        const numPart = rawMultMatch[1].replace(/,/g, '');
        const mult = MULTIPLIERS[rawMultMatch[2].toLowerCase()];
        const value = parseFloat(numPart) * (mult || 1);
        if (!isNaN(value) && value > 0) {
            results.push({
                type: 'currency',
                value,
                raw,
                formatted: `R${value.toLocaleString('en-ZA')}`
            });
        }
    }

    // 6. Standalone large numbers (likely income/amounts): 6+ digits
    const standalonePattern = /\b(\d[\d\s,]*\d)(?:\.\d{1,2})?\b/g;
    let standaloneMatch;
    while ((standaloneMatch = standalonePattern.exec(text)) !== null) {
        const raw = standaloneMatch[0].trim();
        if (seen.has(raw)) continue;
        const cleaned = raw.replace(/[\s,]/g, '');
        if (cleaned.length >= 5) { // At least 10,000
            seen.add(raw);
            const value = parseFloat(cleaned);
            if (!isNaN(value) && value > 0) {
                results.push({
                    type: 'raw_number',
                    value,
                    raw,
                    formatted: value.toLocaleString('en-ZA')
                });
            }
        }
    }

    return results;
}

/**
 * Get the best currency amount from a text string.
 * Prefers explicitly marked currency (R prefix) over raw numbers.
 */
export function extractBestAmount(text: string): number {
    const numbers = extractNumbers(text);
    const currencies = numbers.filter(n => n.type === 'currency');
    if (currencies.length > 0) {
        return Math.max(...currencies.map(n => n.value));
    }
    const rawNums = numbers.filter(n => n.type === 'raw_number');
    if (rawNums.length > 0) {
        return Math.max(...rawNums.map(n => n.value));
    }
    return 0;
}
