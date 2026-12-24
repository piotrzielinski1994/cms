import { amountField, pricesField } from '@payloadcms/plugin-ecommerce';
import type { Field, GlobalConfig } from 'payload';
import { toCurrenciesConfig } from '@/config/store/currencies.config';
import { type AdminTranslations, translations } from '@/config/store/locales.config';
import { serviceOptions } from '@/features/shipping/carriers';
import { admin, anyone } from '@/payload/utils/access';
import { rebuildTag } from '@/utils/nextjs/rebuild';
import { isCollectionLocale } from '@/utils/payload';

const currenciesConfig = toCurrenciesConfig();

const thresholdFields: Field[] = currenciesConfig.supportedCurrencies.map((currency) =>
  amountField({
    currenciesConfig,
    currency,
    overrides: {
      name: `thresholdIn${currency.code}`,
      label: ({ t }) => `${(t as AdminTranslations)('fields:threshold')} (${currency.code})`,
      admin: {
        condition: (_, siblingData) => Boolean(siblingData?.[`priceIn${currency.code}Enabled`]),
      },
    },
  }),
);

const shipping = {
  slug: 'shipping',
  access: {
    read: anyone,
    update: admin,
  },
  admin: {
    group: {
      en: translations.en.groups.shop,
      pl: translations.pl.groups.shop,
    },
  },
  label: ({ t }: { t: AdminTranslations }) => t('components:shipping'),
  fields: [
    {
      name: 'methods',
      type: 'array',
      label: ({ t }: { t: AdminTranslations }) => t('fields:methods'),
      admin: {
        initCollapsed: true,
      },
      fields: [
        {
          name: 'method',
          type: 'select',
          required: true,
          options: serviceOptions,
          label: ({ t }: { t: AdminTranslations }) => t('fields:method'),
        },
        {
          name: 'enabled',
          type: 'checkbox',
          defaultValue: true,
          label: ({ t }: { t: AdminTranslations }) => t('fields:enabled'),
        },
        {
          name: 'label',
          type: 'text',
          localized: true,
          required: true,
          label: ({ t }: { t: AdminTranslations }) => t('fields:label'),
        },
        {
          name: 'rate',
          type: 'blocks',
          minRows: 1,
          maxRows: 1,
          label: ({ t }: { t: AdminTranslations }) => t('fields:rate'),
          blocks: [
            {
              slug: 'free',
              labels: {
                singular: ({ t }) => (t as AdminTranslations)('blocks:free'),
                plural: ({ t }) => (t as AdminTranslations)('blocks:free'),
              },
              fields: [],
            },
            {
              slug: 'fixed',
              labels: {
                singular: ({ t }) => (t as AdminTranslations)('blocks:fixed'),
                plural: ({ t }) => (t as AdminTranslations)('blocks:fixed'),
              },
              fields: pricesField({ currenciesConfig }),
            },
            {
              slug: 'freeAbove',
              labels: {
                singular: ({ t }) => (t as AdminTranslations)('blocks:freeAbove'),
                plural: ({ t }) => (t as AdminTranslations)('blocks:freeAbove'),
              },
              fields: [...pricesField({ currenciesConfig }), ...thresholdFields],
            },
          ],
        },
      ],
    },
  ],
  hooks: {
    afterChange: [
      ({ doc, req: { payload, context, locale } }) => {
        if (!context.disableRevalidate && isCollectionLocale(locale)) {
          payload.logger.info('Revalidating shipping');
          rebuildTag(`global__${locale}__shipping`);
        }

        return doc;
      },
    ],
  },
} satisfies GlobalConfig;

export { shipping };
