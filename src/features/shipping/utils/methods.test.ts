import { describe, expect, it } from 'vitest';
import { toDeliveryMethods } from './methods';

type ShippingGlobal = Parameters<typeof toDeliveryMethods>[0];

const lockerRow = {
  id: 'row-locker',
  method: 'inpost.locker',
  enabled: true,
  label: 'InPost Paczkomat 24/7',
  rate: [{ id: 'rate-locker', blockType: 'fixed', priceInPLNEnabled: true, priceInPLN: 1299 }],
};

const courierRow = {
  id: 'row-courier',
  method: 'inpost.courier',
  enabled: false,
  label: 'InPost courier',
  rate: [{ id: 'rate-courier', blockType: 'fixed', priceInPLNEnabled: true, priceInPLN: 1699 }],
};

describe('toDeliveryMethods', () => {
  // TC-002 -> AC-002
  it('should drop a method if it is disabled in the shipping global', () => {
    const global = { methods: [lockerRow, courierRow] } as unknown as ShippingGlobal;
    expect(toDeliveryMethods(global).map((it) => it.id)).toEqual(['inpost.locker']);
  });
});
