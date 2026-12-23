import type { CurrenciesConfig } from '@payloadcms/plugin-ecommerce/types';

type CurrencyCode = 'USD' | 'PLN';

const CurrenciesConstants = {
  STORAGE_KEY: 'currency',
} as const;

const currencyCodes = ['USD', 'PLN'] as const satisfies CurrencyCode[];
const defaultCurrency: CurrencyCode = 'USD';

const isCurrencyCode = (value: unknown): value is CurrencyCode => {
  return currencyCodes.some((it) => it === value);
};

const toCurrenciesConfig = (selected: CurrencyCode = defaultCurrency): CurrenciesConfig => ({
  defaultCurrency: selected,
  supportedCurrencies: [
    { code: 'USD', decimals: 2, label: 'US Dollar', symbol: '$' },
    { code: 'PLN', decimals: 2, label: 'Polski złoty', symbol: 'zł' },
  ],
});

const toPriceField = (currency: CurrencyCode) => `priceIn${currency}` as const;

export {
  CurrenciesConstants,
  type CurrencyCode,
  currencyCodes,
  defaultCurrency,
  isCurrencyCode,
  toCurrenciesConfig,
  toPriceField,
};
