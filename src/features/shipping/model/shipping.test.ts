import { describe, expect, it } from 'vitest';
import { calculateShippingCost, type DeliveryMethod, quoteShipping } from './shipping';

const locker: DeliveryMethod = {
  id: 'inpost.locker',
  carrier: 'inpost',
  kind: 'point',
  label: 'InPost Paczkomat 24/7',
  rate: { type: 'fixed', amount: { PLN: 1299, USD: 399 } },
};

const courier: DeliveryMethod = {
  id: 'inpost.courier',
  carrier: 'inpost',
  kind: 'address',
  label: 'InPost courier',
  rate: {
    type: 'freeAbove',
    amount: { PLN: 1699, USD: 499 },
    threshold: { PLN: 20000, USD: 5000 },
  },
};

const point = { id: 'KRA010', name: 'KRA010', address: 'ul. Przykladowa 1, 30-001 Krakow' };
const totals = { currency: 'PLN' as const, subtotal: 10000 };

describe('calculateShippingCost', () => {
  // TC-014 -> AC-010
  it.each([
    [{ type: 'free' } as const, 10000, 0],
    [{ type: 'fixed', amount: { PLN: 1299 } } as const, 10000, 1299],
    [courier.rate, 19999, 1699],
    [courier.rate, 20000, 0],
    [courier.rate, 20001, 0],
  ])(
    'should return the cost in cents if the rate is %o and the subtotal is %i',
    (rate, subtotal, cost) => {
      expect(calculateShippingCost(rate, { currency: 'PLN', subtotal })).toEqual({
        ok: true,
        value: cost,
      });
    },
  );

  // AC-010
  it('should return missingPrice if a freeAbove rate has no threshold for the currency', () => {
    const rate = { type: 'freeAbove', amount: { PLN: 1699 }, threshold: {} } as const;
    expect(calculateShippingCost(rate, { currency: 'PLN', subtotal: 30000 })).toEqual({
      ok: false,
      error: 'missingPrice',
    });
  });

  // TC-015 -> AC-010
  it('should return missingPrice if the rate has no amount for the currency', () => {
    const rate = { type: 'fixed', amount: { PLN: 1299 } } as const;
    expect(calculateShippingCost(rate, { currency: 'USD', subtotal: 10000 })).toEqual({
      ok: false,
      error: 'missingPrice',
    });
  });
});

describe('quoteShipping', () => {
  // TC-020 (pure part) -> AC-014
  it('should quote the method, its cost and the point if a point method has a point', () => {
    expect(quoteShipping([locker, courier], { methodId: 'inpost.locker', point }, totals)).toEqual({
      ok: true,
      value: { method: locker, cost: 1299, point },
    });
  });

  // TC-015 -> AC-013
  it('should return missingPrice if the selected method has no price for the cart currency', () => {
    const plnOnly: DeliveryMethod = { ...courier, rate: { type: 'fixed', amount: { PLN: 1699 } } };
    expect(
      quoteShipping(
        [plnOnly],
        { methodId: 'inpost.courier' },
        { currency: 'USD', subtotal: 10000 },
      ),
    ).toEqual({ ok: false, error: 'missingPrice' });
  });

  // TC-018 (pure part) -> AC-013
  it.each([
    ['an unknown method id', { methodId: 'inpost.unknown' }, 'unknownMethod'],
    ['no selection', undefined, 'unknownMethod'],
    ['a point method without a point', { methodId: 'inpost.locker' }, 'pointRequired'],
    [
      'a point method with an empty point id',
      { methodId: 'inpost.locker', point: { ...point, id: '' } },
      'pointRequired',
    ],
  ] as const)('should reject the quote if the selection has %s', (_, selection, error) => {
    expect(quoteShipping([locker, courier], selection, totals)).toEqual({ ok: false, error });
  });
});
