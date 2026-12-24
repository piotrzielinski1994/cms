import { ecommercePlugin } from '@payloadcms/plugin-ecommerce';
import { stripeAdapter } from '@payloadcms/plugin-ecommerce/payments/stripe';
import type { CollectionOverride } from '@payloadcms/plugin-ecommerce/types';
import { clientEnv } from '@/config/env.client.config';
import { serverEnv } from '@/config/env.server.config';
import { toCurrenciesConfig } from '@/config/store/currencies.config';
import { ProductsCollection } from '@/payload/collections/products/products';
import { shippingField } from '@/payload/fields/shipping';
import { withShipping } from '@/payload/plugins/with-shipping';
import {
  admin,
  adminFieldLevel,
  adminOrDocumentOwner,
  adminOrPublished,
  anyone,
  authenticated,
  customerFieldLevel,
} from '@/payload/utils/access';

const localizeLabel: CollectionOverride = ({ defaultCollection }) => ({
  ...defaultCollection,
  fields: defaultCollection.fields.map((field) =>
    'name' in field && field.name === 'label' ? { ...field, localized: true } : field,
  ),
});

const ecommerce = ecommercePlugin({
  access: {
    adminOnlyFieldAccess: adminFieldLevel,
    adminOrPublishedStatus: adminOrPublished,
    customerOnlyFieldAccess: customerFieldLevel,
    isAdmin: admin,
    isAuthenticated: authenticated,
    isDocumentOwner: adminOrDocumentOwner,
    publicAccess: anyone,
  },
  customers: {
    slug: 'users',
  },
  carts: {
    allowGuestCarts: true,
  },
  currencies: toCurrenciesConfig(),
  orders: {
    ordersCollectionOverride: ({ defaultCollection }) => ({
      ...defaultCollection,
      fields: [
        ...defaultCollection.fields,
        {
          name: 'accessToken',
          type: 'text',
          unique: true,
          index: true,
          admin: {
            position: 'sidebar',
            readOnly: true,
          },
          hooks: {
            beforeValidate: [
              ({ value, operation }) => {
                if (operation === 'create' || !value) return crypto.randomUUID();
                return value;
              },
            ],
          },
        },
        shippingField,
      ],
    }),
  },
  transactions: {
    transactionsCollectionOverride: ({ defaultCollection }) => ({
      ...defaultCollection,
      fields: [...defaultCollection.fields, shippingField],
    }),
  },
  payments: {
    paymentMethods: [
      withShipping(
        stripeAdapter({
          secretKey: serverEnv.stripe.secretKey ?? '',
          publishableKey: clientEnv.stripe.publishableKey ?? '',
          webhookSecret: serverEnv.stripe.webhooksSigningSecret ?? '',
        }),
      ),
    ],
  },
  products: {
    productsCollectionOverride: ProductsCollection,
    variants: {
      variantTypesCollectionOverride: localizeLabel,
      variantOptionsCollectionOverride: localizeLabel,
    },
  },
});

export { ecommerce };
