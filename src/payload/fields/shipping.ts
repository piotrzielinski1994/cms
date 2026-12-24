import type { GroupField } from 'payload';
import type { AdminTranslations } from '@/config/store/locales.config';

const shippingField = {
  name: 'shipping',
  type: 'group',
  label: ({ t }: { t: AdminTranslations }) => t('fields:delivery'),
  admin: {
    readOnly: true,
  },
  fields: [
    {
      name: 'method',
      type: 'text',
      label: ({ t }: { t: AdminTranslations }) => t('fields:method'),
    },
    {
      name: 'carrier',
      type: 'text',
      label: ({ t }: { t: AdminTranslations }) => t('fields:carrier'),
    },
    { name: 'label', type: 'text', label: ({ t }: { t: AdminTranslations }) => t('fields:label') },
    { name: 'cost', type: 'number', label: ({ t }: { t: AdminTranslations }) => t('fields:cost') },
    {
      name: 'point',
      type: 'group',
      label: ({ t }: { t: AdminTranslations }) => t('fields:point'),
      fields: [
        { name: 'id', type: 'text' },
        { name: 'name', type: 'text' },
        {
          name: 'address',
          type: 'text',
          label: ({ t }: { t: AdminTranslations }) => t('fields:address'),
        },
      ],
    },
  ],
} satisfies GroupField;

export { shippingField };
