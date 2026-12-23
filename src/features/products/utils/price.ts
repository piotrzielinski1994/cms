import { type CurrencyCode, toPriceField } from '@/config/store/currencies.config';
import type { Product, Variant } from '@/payload.types';

type Priced = Partial<Record<ReturnType<typeof toPriceField>, number | null>>;
type PriceRange = { min: number; max: number };

const getAmount = (item: Priced | null | undefined, currency: CurrencyCode) => {
  const amount = item?.[toPriceField(currency)];
  return typeof amount === 'number' ? amount : undefined;
};

const toVariants = (product: Pick<Product, 'variants'>): Variant[] => {
  return (product.variants?.docs ?? []).filter((it): it is Variant => typeof it === 'object');
};

const getPriceRange = (
  product: Pick<Product, 'enableVariants' | 'variants'> & Priced,
  currency: CurrencyCode,
): PriceRange | undefined => {
  const amounts = product.enableVariants
    ? toVariants(product).map((it) => getAmount(it, currency))
    : [getAmount(product, currency)];
  const defined = amounts.filter((it): it is number => it !== undefined);
  if (!defined.length) return undefined;
  return { min: Math.min(...defined), max: Math.max(...defined) };
};

export { getAmount, getPriceRange, type PriceRange, toVariants };
