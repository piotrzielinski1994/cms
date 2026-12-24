import type { PaymentAdapter } from '@payloadcms/plugin-ecommerce/types';
import type { PayloadRequest } from 'payload';
import { isCurrencyCode } from '@/config/store/currencies.config';
import { defaultContentLocale, isLocale } from '@/config/store/locales.config';
import {
  type DeliveryPoint,
  quoteShipping,
  type ShippingSelection,
} from '@/features/shipping/model/shipping';
import { toDeliveryMethods } from '@/features/shipping/utils/methods';

type RequestData = { shipping?: unknown; locale?: unknown };

const isPoint = (value: unknown): value is DeliveryPoint => {
  if (!value || typeof value !== 'object') return false;
  const { id, name, address } = value as Record<string, unknown>;
  return [id, name, address].every((it) => typeof it === 'string');
};

const toSelection = (value: unknown): ShippingSelection | undefined => {
  if (!value || typeof value !== 'object') return undefined;
  const { methodId, point } = value as Record<string, unknown>;
  if (typeof methodId !== 'string') return undefined;
  return isPoint(point) ? { methodId, point } : { methodId };
};

const toLocale = (req: PayloadRequest) => {
  const { locale } = (req.data ?? {}) as RequestData;
  if (typeof locale === 'string' && isLocale(locale)) return locale;
  return req.locale && isLocale(req.locale) ? req.locale : defaultContentLocale;
};

const withShipping = (adapter: PaymentAdapter): PaymentAdapter => ({
  ...adapter,
  initiatePayment: async (args) => {
    const { data, req, transactionsSlug } = args;
    const currency = data.currency.toUpperCase();
    if (!isCurrencyCode(currency)) throw new Error('Shipping: missingPrice');
    const global = await req.payload.findGlobal({
      slug: 'shipping',
      depth: 0,
      locale: toLocale(req),
      req,
    });
    const subtotal = data.cart.subtotal ?? 0;
    const quote = quoteShipping(
      toDeliveryMethods(global),
      toSelection(((req.data ?? {}) as RequestData).shipping),
      { currency, subtotal },
    );
    if (!quote.ok) throw new Error(`Shipping: ${quote.error}`);

    const { method, cost, point } = quote.value;
    const result = await adapter.initiatePayment({
      ...args,
      data: { ...data, cart: { ...data.cart, subtotal: subtotal + cost } },
    });
    await req.payload.update({
      collection: transactionsSlug as 'transactions',
      where: { 'stripe.paymentIntentID': { equals: result.paymentIntentID } },
      data: {
        shipping: {
          method: method.id,
          carrier: method.carrier,
          label: method.label,
          cost,
          ...(point ? { point } : {}),
        },
      },
      req,
    });
    return result;
  },
  confirmOrder: (args) =>
    adapter.confirmOrder({
      ...args,
      finalizeOrder: async ({ orderData, transactionID }) => {
        const transaction = await args.req.payload.findByID({
          collection: (args.transactionsSlug ?? 'transactions') as 'transactions',
          id: transactionID,
          depth: 0,
          req: args.req,
        });
        return args.finalizeOrder({
          orderData: { ...orderData, shipping: transaction.shipping },
          transactionID,
        });
      },
    }),
});

export { withShipping };
