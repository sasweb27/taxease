import { AIOrchestrator } from './orchestrator';

const orch = new AIOrchestrator();

describe('Conversational Gateway', () => {
    test('"Hello, I am a business owner in KZN. Can you help me?" → warm welcome', async () => {
        const res = await orch.handleQuery('test-user-1', 'Hello, I am a business owner in KZN. Can you help me?', {});
        expect(res.text).toMatch(/welcome/i);
        expect(res.text).toMatch(/KwaZulu-Natal/i);
        expect(res.text).toMatch(/business/i);
        // Must NOT contain hostile fallback
        expect(res.text).not.toMatch(/I'm not sure I understood/i);
        expect(res.text).not.toMatch(/I calculate, not guess/i);
    });

    test('"Hi" → friendly greeting, not a menu dump', async () => {
        const res = await orch.handleQuery('test-user-2', 'Hi', {});
        expect(res.text).toMatch(/good (morning|afternoon|evening)/i);
        expect(res.text).toMatch(/TaxEase/i);
    });

    test('"Who are you?" → persona response', async () => {
        const res = await orch.handleQuery('test-user-3', 'Who are you?', {});
        expect(res.text).toMatch(/Tax Advisor/i);
        expect(res.text).toMatch(/SARS/i);
    });

    test('"Thank you" → warm acknowledgment', async () => {
        const res = await orch.handleQuery('test-user-4', 'Thank you', {});
        expect(res.text).toMatch(/welcome|pleasure|glad/i);
    });

    test('Session memory: "Hi" then "I made R500k" carries context', async () => {
        const sid = 'session-test-5';
        // First message: greeting
        await orch.handleQuery(sid, 'Hi', { sessionId: sid });
        // Second message: income — should still work and use session
        const res = await orch.handleQuery(sid, 'I made R500k', { sessionId: sid });
        expect(res.text).toMatch(/tax/i);
        expect(res.data?.final_amounts).toBeDefined();
    });

    test('"What is the capital gains threshold?" → informational, not "provide a number"', async () => {
        const res = await orch.handleQuery('test-user-6', 'What is the capital gains threshold?', {});
        // Should not ask for a number
        expect(res.text).not.toMatch(/I need a monetary amount/i);
    });

    test('"Tax on R600,000" still triggers computational engine (no regression)', async () => {
        const res = await orch.handleQuery('test-user-7', 'Tax on R600,000', {});
        expect(res.data?.final_amounts).toBeDefined();
        expect(res.text).toMatch(/tax/i);
    });
});
