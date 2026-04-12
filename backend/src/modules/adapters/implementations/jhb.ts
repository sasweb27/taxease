import { MunicipalityAdapter, ParsedBill, TariffTable } from '../../registry/interface';

export const JhbAdapter: MunicipalityAdapter = {
    id: 'jhb-metro',
    name: 'City of Johannesburg',

    async parseBillText(text: string): Promise<ParsedBill> {
        // Regex parsing logic would go here
        // This is a stub for the architecture demonstration
        return {
            accountNumber: '123456789',
            period: { start: new Date(), end: new Date() },
            totals: { due: 1000, paid: 0, balance: 1000 },
            lineItems: []
        };
    },

    async getTariffs(year: number): Promise<TariffTable> {
        // In real app, fetch from DB or cached config
        if (year === 2025) {
            return {
                year: 2025,
                rates: { residential: 0.009126, business: 0.02 },
                rebates: { primary: 300000, pensioner: 0 },
                charges: { refuse: 464.60, electricity_base: 250.00 }
            };
        }
        throw new Error('Tariffs not found for year');
    },

    calculateRates(marketValue: number, tariff: TariffTable): number {
        const taxableValue = Math.max(0, marketValue - tariff.rebates.primary);
        const annualRates = taxableValue * tariff.rates.residential;
        return annualRates / 12; // Monthly
    }
};
