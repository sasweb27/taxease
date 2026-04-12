import { db } from '../../database';
import { ledgerEntries } from '../../database/schema';
import { eq, sum, and } from 'drizzle-orm';

export class LedgerService {
    /**
     * Post a Transaction (Double Entry simplified for this API)
     * In a full system, you'd post a Debit and Credit pair transactionally.
     */
    async postEntry(params: {
        userId: string;
        accountId: string;
        type: 'debit' | 'credit';
        amount: number;
        referenceId: string;
        description: string;
    }) {
        // 1. Immutable Insert
        const [entry] = await db.insert(ledgerEntries).values({
            userId: params.userId,
            accountId: params.accountId,
            type: params.type,
            amount: params.amount.toString(),
            referenceId: params.referenceId,
            description: params.description,
        }).returning();

        return entry;
    }

    /**
     * Get Current Balance (Computed from Ledger)
     * The "Truth Machine" principle.
     */
    async getBalance(accountId: string) {
        const debits = await db.select({ value: sum(ledgerEntries.amount) })
            .from(ledgerEntries)
            .where(and(eq(ledgerEntries.accountId, accountId), eq(ledgerEntries.type, 'debit')));

        const credits = await db.select({ value: sum(ledgerEntries.amount) })
            .from(ledgerEntries)
            .where(and(eq(ledgerEntries.accountId, accountId), eq(ledgerEntries.type, 'credit')));

        const debitTotal = Number(debits[0].value || 0);
        const creditTotal = Number(credits[0].value || 0);

        return debitTotal - creditTotal; // Balance Due
    }
}
