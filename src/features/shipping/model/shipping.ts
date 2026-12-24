import type { CurrencyCode } from '@/config/store/currencies.config';

type MethodKind = 'point' | 'address';
type DeliveryPoint = { id: string; name: string; address: string };
type Amounts = Partial<Record<CurrencyCode, number>>;
type ShippingRate =
  | { type: 'free' }
  | { type: 'fixed'; amount: Amounts }
  | { type: 'freeAbove'; amount: Amounts; threshold: Amounts };
type DeliveryMethod = {
  id: string;
  carrier: string;
  kind: MethodKind;
  label: string;
  rate: ShippingRate;
};
type ShippingSelection = { methodId: string; point?: DeliveryPoint };
type ShippingError = 'unknownMethod' | 'pointRequired' | 'missingPrice';
type Result<T, E> = { ok: true; value: T } | { ok: false; error: E };
type CartTotals = { currency: CurrencyCode; subtotal: number };
type ShippingQuote = { method: DeliveryMethod; cost: number; point?: DeliveryPoint };

const ok = <T,>(value: T) => ({ ok: true, value }) as const;
const fail = <E,>(error: E) => ({ ok: false, error }) as const;

const rateCalculators: {
  [K in ShippingRate['type']]: (
    rate: Extract<ShippingRate, { type: K }>,
    totals: CartTotals,
  ) => Result<number, 'missingPrice'>;
} = {
  free: () => ok(0),
  fixed: (rate, { currency }) => {
    const amount = rate.amount[currency];
    return amount === undefined ? fail('missingPrice') : ok(amount);
  },
  freeAbove: (rate, { currency, subtotal }) => {
    const amount = rate.amount[currency];
    const threshold = rate.threshold[currency];
    if (amount === undefined || threshold === undefined) return fail('missingPrice');
    return ok(subtotal >= threshold ? 0 : amount);
  },
};

const calculateShippingCost = (
  rate: ShippingRate,
  totals: CartTotals,
): Result<number, 'missingPrice'> => {
  const calculate = rateCalculators[rate.type] as (
    rate: ShippingRate,
    totals: CartTotals,
  ) => Result<number, 'missingPrice'>;
  return calculate(rate, totals);
};

const quoteShipping = (
  methods: DeliveryMethod[],
  selection: ShippingSelection | undefined,
  totals: CartTotals,
): Result<ShippingQuote, ShippingError> => {
  const method = methods.find((it) => it.id === selection?.methodId);
  if (!method) return fail('unknownMethod');
  const isPoint = method.kind === 'point';
  if (isPoint && !selection?.point?.id) return fail('pointRequired');
  const cost = calculateShippingCost(method.rate, totals);
  if (!cost.ok) return cost;
  return ok({ method, cost: cost.value, ...(isPoint ? { point: selection?.point } : {}) });
};

export {
  type Amounts,
  type CartTotals,
  calculateShippingCost,
  type DeliveryMethod,
  type DeliveryPoint,
  type MethodKind,
  quoteShipping,
  type Result,
  type ShippingError,
  type ShippingQuote,
  type ShippingRate,
  type ShippingSelection,
};
