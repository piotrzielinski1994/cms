'use client';

import { useCurrency } from '@payloadcms/plugin-ecommerce/client/react';
import { useLocale } from 'next-intl';
import { useCallback } from 'react';
import { type CurrencyCode, isCurrencyCode } from '@/config/store/currencies.config';
import type { PriceRange } from './price';

const usePriceFormatter = () => {
  const { currency, formatCurrency } = useCurrency();
  const locale = useLocale();
  const code: CurrencyCode = isCurrencyCode(currency.code) ? currency.code : 'USD';

  const format = useCallback(
    (amount: number | null | undefined) => {
      if (typeof amount !== 'number') return '';
      return formatCurrency(amount, { locale });
    },
    [formatCurrency, locale],
  );

  const formatRange = useCallback(
    (range: PriceRange | undefined) => {
      if (!range) return '';
      if (range.min === range.max) return format(range.min);
      return `${format(range.min)} - ${format(range.max)}`;
    },
    [format],
  );

  return { currency: code, format, formatRange };
};

export { usePriceFormatter };
