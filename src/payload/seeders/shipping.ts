import type { Payload } from 'payload';
import type { Shipping } from '@/payload.types';
import { createGlobal } from './helpers/globals';

type MethodRow = NonNullable<Shipping['methods']>[number];

const methods = [
  {
    method: 'inpost.locker',
    enabled: true,
    label: { en: 'InPost Paczkomat 24/7', pl: 'Paczkomat InPost 24/7' },
    rate: [
      {
        blockType: 'fixed',
        priceInPLNEnabled: true,
        priceInPLN: 1299,
        priceInUSDEnabled: true,
        priceInUSD: 399,
      },
    ],
  },
  {
    method: 'inpost.courier',
    enabled: true,
    label: { en: 'InPost courier', pl: 'Kurier InPost' },
    rate: [
      {
        blockType: 'freeAbove',
        priceInPLNEnabled: true,
        priceInPLN: 1699,
        thresholdInPLN: 20000,
        priceInUSDEnabled: true,
        priceInUSD: 499,
        thresholdInUSD: 5000,
      },
    ],
  },
] satisfies (Omit<MethodRow, 'label'> & { label: { en: string; pl: string } })[];

const seedShipping = async (payload: Payload) => {
  await createGlobal(
    payload,
    {
      slug: 'shipping',
      data: { methods: methods.map((it) => ({ ...it, label: it.label.en })) },
    },
    (global) => ({
      pl: {
        slug: 'shipping',
        data: {
          methods: methods.map((it, idx) => ({
            ...it,
            label: it.label.pl,
            id: (global as Shipping).methods?.[idx]?.id,
          })),
        },
      },
    }),
  );
};

export { seedShipping };
