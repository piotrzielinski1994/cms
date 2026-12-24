import { type CurrencyCode, currencyCodes } from '@/config/store/currencies.config';
import { findService } from '@/features/shipping/carriers';
import {
  type Amounts,
  calculateShippingCost,
  type DeliveryMethod,
  type ShippingRate,
} from '@/features/shipping/model/shipping';
import type { Shipping } from '@/payload.types';

type MethodRow = NonNullable<Shipping['methods']>[number];
type RateBlock = NonNullable<MethodRow['rate']>[number];
type PricedBlock = Partial<Record<string, unknown>>;

const toAmounts = (block: PricedBlock, prefix: 'priceIn' | 'thresholdIn'): Amounts =>
  Object.fromEntries(
    currencyCodes.flatMap((code) => {
      const value = block[`${prefix}${code}`];
      const isEnabled = prefix === 'thresholdIn' || Boolean(block[`priceIn${code}Enabled`]);
      return isEnabled && typeof value === 'number' ? [[code, value]] : [];
    }),
  );

const toRate = (block: RateBlock): ShippingRate => {
  if (block.blockType === 'free') return { type: 'free' };
  if (block.blockType === 'fixed') return { type: 'fixed', amount: toAmounts(block, 'priceIn') };
  return {
    type: 'freeAbove',
    amount: toAmounts(block, 'priceIn'),
    threshold: toAmounts(block, 'thresholdIn'),
  };
};

const toDeliveryMethods = (global: Pick<Shipping, 'methods'>): DeliveryMethod[] =>
  (global.methods ?? []).flatMap((row) => {
    const found = findService(row.method);
    const block = row.rate?.[0];
    if (!row.enabled || !found || !block) return [];
    return [
      {
        id: row.method,
        carrier: found.carrier.id,
        kind: found.service.kind,
        label: row.label,
        rate: toRate(block),
      },
    ];
  });

const toVisibleMethods = (methods: DeliveryMethod[], currency: CurrencyCode) =>
  methods.filter((method) => {
    const found = findService(method.id);
    const isAvailable = found?.carrier.isAvailable?.(found.service.id) ?? true;
    return isAvailable && calculateShippingCost(method.rate, { currency, subtotal: 0 }).ok;
  });

const fetchDeliveryMethods = async (locale: string) => {
  const query = new URLSearchParams({ depth: '0', locale });
  const response = await fetch(`/api/globals/shipping?${query.toString()}`, {
    credentials: 'include',
  });
  if (!response.ok) throw new Error(`Shipping global request failed: ${response.status}`);
  return toDeliveryMethods((await response.json()) as Pick<Shipping, 'methods'>);
};

export { fetchDeliveryMethods, toDeliveryMethods, toVisibleMethods };
