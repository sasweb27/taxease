export interface TariffTable {
    year: number;
    rates: {
        residential: number;
        business: number;
    };
    rebates: {
        primary: number; // e.g., R300,000 exemption
        pensioner: number;
    };
    charges: {
        refuse: number;
        electricity_base: number;
    };
}

export interface ParsedBill {
    accountNumber: string;
    erfNumber?: string;
    period: { start: Date; end: Date };
    totals: {
        due: number;
        paid: number;
        balance: number;
    };
    lineItems: Array<{
        description: string;
        amount: number;
        category: 'rates' | 'water' | 'electricity' | 'refuse' | 'vat' | 'other';
    }>;
}

export interface MunicipalityAdapter {
    id: string; // e.g., 'jhb-metro'
    name: string;

    /**
     * Parse extracted text from OCR into a structured bill.
     */
    parseBillText(text: string): Promise<ParsedBill>;

    /**
     * Get applicable tariffs for a given tax year.
     */
    getTariffs(year: number): Promise<TariffTable>;

    /**
     * Calculate expected rates based on valuation and tariffs.
     * Deterministic compute function.
     */
    calculateRates(marketValue: number, tariff: TariffTable): number;
}
