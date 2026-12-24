import type { PaymentAdapter } from '@payloadcms/plugin-ecommerce/types';
import type { PayloadRequest } from 'payload';
import { describe, expect, it } from 'vitest';
import { withShipping } from './with-shipping';

type Doc = Record<string, unknown> & { id: string };
type Where = Record<string, { equals?: unknown }>;
type Collections = { transactions: Doc[]; orders: Doc[] };
type Slug = keyof Collections;

const rateRow = (blockType: string, prices: Record<string, number>) => ({
  id: `rate-${blockType}`,
  blockType,
  ...Object.fromEntries(
    Object.entries(prices).flatMap(([key, value]) =>
      key.startsWith('priceIn')
        ? [
            [key, value],
            [`${key}Enabled`, true],
          ]
        : [[key, value]],
    ),
  ),
});

const shippingGlobal = (overrides: { courierEnabled?: boolean } = {}) => ({
  methods: [
    {
      id: 'row-locker',
      method: 'inpost.locker',
      enabled: true,
      label: 'InPost Paczkomat 24/7',
      rate: [rateRow('fixed', { priceInPLN: 1299, priceInUSD: 399 })],
    },
    {
      id: 'row-courier',
      method: 'inpost.courier',
      enabled: overrides.courierEnabled ?? true,
      label: 'InPost courier',
      rate: [
        rateRow('freeAbove', {
          priceInPLN: 1699,
          thresholdInPLN: 20000,
          priceInUSD: 499,
          thresholdInUSD: 5000,
        }),
      ],
    },
  ],
});

const valueAt = (doc: unknown, path: string) =>
  path.split('.').reduce<unknown>((acc, key) => (acc as Record<string, unknown>)?.[key], doc);
const matches = (doc: Doc, where: Where = {}) =>
  Object.entries(where).every(([path, cond]) => valueAt(doc, path) === cond.equals);

const createBackend = (global = shippingGlobal()) => {
  const db: Collections = { transactions: [], orders: [] };
  const select = (collection: Slug, id?: unknown, where?: Where) =>
    db[collection].filter((it) => (id !== undefined ? it.id === id : matches(it, where)));
  const payload = {
    logger: { info: () => undefined, warn: () => undefined, error: () => undefined },
    findGlobal: async ({ slug }: { slug: string }) => {
      if (slug !== 'shipping') throw new Error(`Unknown global ${slug}`);
      return structuredClone(global);
    },
    find: async ({ collection, where }: { collection: Slug; where?: Where }) => {
      const docs = select(collection, undefined, where);
      return { docs, totalDocs: docs.length };
    },
    findByID: async ({ collection, id }: { collection: Slug; id: string }) => {
      const doc = select(collection, id)[0];
      if (!doc) throw new Error('Not found');
      return doc;
    },
    create: async ({ collection, data }: { collection: Slug; data: Record<string, unknown> }) => {
      const doc = { id: `${collection}-${db[collection].length + 1}`, ...data };
      db[collection].push(doc);
      return doc;
    },
    update: async (args: {
      collection: Slug;
      id?: string;
      where?: Where;
      data: Record<string, unknown>;
    }) => {
      const docs = select(args.collection, args.id, args.where);
      for (const doc of docs) Object.assign(doc, args.data);
      return args.id !== undefined ? docs[0] : { docs };
    },
  };
  return { db, payload };
};

const fakeStripeAdapter = (): PaymentAdapter =>
  ({
    name: 'stripe',
    label: 'Stripe',
    group: { name: 'stripe', type: 'group', fields: [] },
    initiatePayment: async ({ data, req, transactionsSlug }) => {
      await req.payload.create({
        collection: transactionsSlug as 'transactions',
        data: {
          amount: data.cart.subtotal,
          currency: data.currency,
          status: 'pending',
          stripe: { paymentIntentID: 'pi_1' },
        } as never,
      });
      return {
        message: 'Payment initiated successfully',
        clientSecret: 'cs_1',
        paymentIntentID: 'pi_1',
      };
    },
    confirmOrder: async ({ data, finalizeOrder, req, transactionsSlug = 'transactions' }) => {
      const { docs } = await req.payload.find({
        collection: transactionsSlug as 'transactions',
        where: { 'stripe.paymentIntentID': { equals: data.paymentIntentID } },
      });
      const transaction = docs[0] as unknown as Doc;
      const order = await finalizeOrder({
        orderData: {
          amount: transaction.amount,
          currency: transaction.currency,
          status: 'processing',
        },
        transactionID: transaction.id,
      });
      return {
        message: 'Order confirmed',
        orderID: order.id as string,
        transactionID: transaction.id,
      };
    },
  }) as PaymentAdapter;

const cart = {
  id: 'cart-1',
  subtotal: 10000,
  items: [{ id: 'item-1', product: 'product-1', quantity: 1 }],
};

const initiate = (backend: ReturnType<typeof createBackend>, shipping: unknown) => {
  const req = {
    payload: backend.payload,
    data: { shipping, locale: 'en' },
    locale: 'en',
    user: null,
  } as unknown as PayloadRequest;
  return withShipping(fakeStripeAdapter()).initiatePayment({
    data: {
      cart,
      currency: 'PLN',
      customerEmail: 'jan@example.com',
      billingAddress: {} as never,
    },
    req,
    transactionsSlug: 'transactions',
  });
};

const point = { id: 'KRA010', name: 'KRA010', address: 'ul. Przykladowa 1, 30-001 Krakow' };

describe('withShipping', () => {
  // TC-017 -> AC-012
  it('should charge subtotal plus the server-computed cost if the client sends its own cost', async () => {
    const backend = createBackend();
    await initiate(backend, { methodId: 'inpost.courier', cost: 0 });
    expect(backend.db.transactions).toHaveLength(1);
    expect(backend.db.transactions[0].amount).toBe(11699);
  });

  // TC-018 -> AC-013
  it.each([
    ['an unknown method', { methodId: 'inpost.unknown' }, 'unknownMethod', undefined],
    ['a disabled method', { methodId: 'inpost.courier' }, 'unknownMethod', false],
    ['a point method without a point', { methodId: 'inpost.locker' }, 'pointRequired', undefined],
    [
      'a point method with an empty point id',
      { methodId: 'inpost.locker', point: { ...point, id: '' } },
      'pointRequired',
      undefined,
    ],
    ['no shipping selection', undefined, 'unknownMethod', undefined],
  ] as const)(
    'should reject and create no transaction if the request has %s',
    async (_, shipping, error, courierEnabled) => {
      const backend = createBackend(shippingGlobal({ courierEnabled }));
      await expect(initiate(backend, shipping)).rejects.toThrow(error);
      expect(backend.db.transactions).toHaveLength(0);
    },
  );

  // TC-020 -> AC-014
  it('should store the shipping group on the created transaction if the selection is a locker with a point', async () => {
    const backend = createBackend();
    await initiate(backend, { methodId: 'inpost.locker', point });
    expect(backend.db.transactions[0].shipping).toEqual({
      method: 'inpost.locker',
      carrier: 'inpost',
      label: 'InPost Paczkomat 24/7',
      cost: 1299,
      point,
    });
    expect(backend.db.transactions[0].amount).toBe(11299);
  });

  // TC-021 -> AC-014
  it('should copy the transaction shipping and amount to the order if the order is confirmed', async () => {
    const backend = createBackend();
    await initiate(backend, { methodId: 'inpost.locker', point });
    const transaction = backend.db.transactions[0];
    const req = { payload: backend.payload, data: {}, user: null } as unknown as PayloadRequest;
    const finalizeOrder = async ({
      orderData,
      transactionID,
    }: {
      orderData: Record<string, unknown>;
      transactionID: unknown;
    }) =>
      backend.payload.create({
        collection: 'orders',
        data: { ...orderData, transaction: transactionID },
      });

    await withShipping(fakeStripeAdapter()).confirmOrder({
      data: { paymentIntentID: 'pi_1', customerEmail: 'jan@example.com' },
      finalizeOrder,
      req,
      transactionsSlug: 'transactions',
      ordersSlug: 'orders',
    });

    expect(backend.db.orders).toHaveLength(1);
    expect(backend.db.orders[0].shipping).toEqual(transaction.shipping);
    expect(backend.db.orders[0].amount).toBe(transaction.amount);
  });
});
