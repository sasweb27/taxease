import { db } from '../../../database';
import { bills, billLineItems } from '../../../database/schema';
import { VaultService } from '../../vault/service';
import { JhbAdapter } from '../../adapters/implementations/jhb'; // Mock Registry lookup
import { logger } from '../../../shared/logger';

export class BillPipeline {
    private vault = new VaultService();

    /**
     * Process a Bill: Upload -> Extract -> Parse -> Save
     */
    async processBill(userId: string, fileId: string, municipalityId: string) {
        logger.info({ userId, fileId }, 'Starting Bill Pipeline');

        // 1. Retrieve File (Mock Content)
        // const url = await this.vault.getDownloadUrl(userId, fileId);
        const rawText = "MOCK OCR TEXT FOR BILL #12345";

        // 2. Select Adapter
        const adapter = municipalityId === 'jhb-metro' ? JhbAdapter : null;
        if (!adapter) throw new Error('Adapter not found');

        // 3. Parse via Adapter
        const parsed = await adapter.parseBillText(rawText);

        // 4. Deterministic Compute Check
        const tariff = await adapter.getTariffs(2025);
        const computedRates = adapter.calculateRates(1500000, tariff); // Using mock valuation
        logger.info({ computedRates }, 'Deterministic Check');

        // 5. Persist
        const [bill] = await db.insert(bills).values({
            accountId: parsed.accountNumber, // Needs lookup in real app
            periodStart: parsed.period.start.toISOString(),
            periodEnd: parsed.period.end.toISOString(),
            totalDue: parsed.totals.due.toString(),
            status: 'verified',
            fileId: fileId,
        }).returning();

        // 6. Save Line Items
        if (parsed.lineItems.length > 0) {
            await db.insert(billLineItems).values(
                parsed.lineItems.map(item => ({
                    billId: bill.id,
                    description: item.description,
                    amount: item.amount.toString(),
                    category: item.category,
                }))
            );
        }

        return bill;
    }
}
