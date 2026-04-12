import { parseZAR, extractNumbers, extractBestAmount } from './numeric-parser';

describe('parseZAR', () => {
    test('handles R prefix with commas', () => {
        expect(parseZAR('R1,000,000')).toBe(1000000);
    });

    test('handles R prefix with spaces (SA format)', () => {
        expect(parseZAR('R 1 000 000')).toBe(1000000);
    });

    test('handles plain number', () => {
        expect(parseZAR('1000000.00')).toBe(1000000);
    });

    test('handles k multiplier', () => {
        expect(parseZAR('500k')).toBe(500000);
    });

    test('handles million multiplier', () => {
        expect(parseZAR('1.5 million')).toBe(1500000);
    });

    test('handles R with m suffix', () => {
        expect(parseZAR('R2.5m')).toBe(2500000);
    });

    test('handles R with mil suffix', () => {
        expect(parseZAR('R3mil')).toBe(3000000);
    });

    test('handles empty/invalid input', () => {
        expect(parseZAR('')).toBe(0);
        expect(parseZAR('hello')).toBe(0);
    });

    test('handles rand suffix', () => {
        expect(parseZAR('500000 rand')).toBe(500000);
    });

    test('handles R prefix with decimal', () => {
        expect(parseZAR('R250,000.50')).toBe(250000.50);
    });
});

describe('extractNumbers', () => {
    test('extracts currency amounts with R prefix', () => {
        const result = extractNumbers('My salary is R500,000 per year');
        const currencies = result.filter(n => n.type === 'currency');
        expect(currencies.length).toBeGreaterThanOrEqual(1);
        expect(currencies[0].value).toBe(500000);
    });

    test('extracts percentages', () => {
        const result = extractNumbers('The VAT rate is 15%');
        const percentages = result.filter(n => n.type === 'percentage');
        expect(percentages.length).toBe(1);
        expect(percentages[0].value).toBe(0.15);
    });

    test('extracts 10-digit tax reference numbers', () => {
        const result = extractNumbers('My tax ref is 0123456789');
        const refs = result.filter(n => n.type === 'tax_ref');
        expect(refs.length).toBe(1);
        expect(refs[0].raw).toBe('0123456789');
    });

    test('extracts 4-digit source codes', () => {
        const result = extractNumbers('What is source code 3601?');
        const codes = result.filter(n => n.type === 'source_code');
        expect(codes.length).toBe(1);
        expect(codes[0].value).toBe(3601);
    });

    test('extracts multiplier amounts without R prefix', () => {
        const result = extractNumbers('I earn 1.5 million per year');
        const currencies = result.filter(n => n.type === 'currency');
        expect(currencies.length).toBeGreaterThanOrEqual(1);
        expect(currencies.some(c => c.value === 1500000)).toBe(true);
    });
});

describe('extractBestAmount', () => {
    test('prefers R-prefixed amounts', () => {
        expect(extractBestAmount('Tax on R500,000 income')).toBe(500000);
    });

    test('handles multiplier shorthand', () => {
        expect(extractBestAmount('I earn 1.5m per year')).toBe(1500000);
    });

    test('returns 0 for no amounts', () => {
        expect(extractBestAmount('Hello world')).toBe(0);
    });

    test('picks largest amount', () => {
        expect(extractBestAmount('R200,000 salary and R50,000 bonus')).toBe(200000);
    });
});
