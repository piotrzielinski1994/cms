import type { Payload } from 'payload';
import { describe, expect, it } from 'vitest';
import { toDeliveryMethods } from '@/features/shipping/utils/methods';
import { seedShipping } from './shipping';

type UpdateGlobalArgs = {
  slug: string;
  locale?: string;
  data: { methods?: Record<string, unknown>[] };
};

const createPayload = () => {
  const calls: UpdateGlobalArgs[] = [];
  const payload = {
    logger: { info: () => undefined, warn: () => undefined, error: () => undefined },
    updateGlobal: async (args: UpdateGlobalArgs) => {
      calls.push(args);
      return {
        ...args.data,
        methods: (args.data.methods ?? []).map((row, idx) => ({ id: `row-${idx}`, ...row })),
      };
    },
  };
  return { calls, payload: payload as unknown as Payload };
};

describe('seedShipping', () => {
  // TC-025 -> AC-017
  it('should seed an enabled locker with a fixed rate and an enabled courier free above a threshold', async () => {
    const { calls, payload } = createPayload();
    await seedShipping(payload);

    const seeded = calls.find((it) => it.slug === 'shipping' && (it.locale ?? 'en') === 'en');
    expect(seeded).toBeDefined();
    const methods = toDeliveryMethods(seeded?.data as Parameters<typeof toDeliveryMethods>[0]);
    expect(methods).toEqual([
      expect.objectContaining({
        id: 'inpost.locker',
        rate: { type: 'fixed', amount: { PLN: 1299, USD: 399 } },
      }),
      expect.objectContaining({
        id: 'inpost.courier',
        rate: {
          type: 'freeAbove',
          amount: { PLN: 1699, USD: 499 },
          threshold: { PLN: 20000, USD: 5000 },
        },
      }),
    ]);
  });
});
