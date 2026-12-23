import type { CollectionConfig } from 'payload';

import type { AdminTranslations } from '@/config/store/locales.config';
import { admin, adminFieldLevel, adminOrSelf, anyone, hasRole } from '@/payload/utils/access';

const Users: CollectionConfig = {
  slug: 'users',
  labels: {
    singular: ({ t }: { t: AdminTranslations }) => t('collections:users:singular'),
    plural: ({ t }: { t: AdminTranslations }) => t('collections:users:plural'),
  },
  access: {
    admin: ({ req: { user } }) => hasRole(user, 'admin', 'editor'),
    create: anyone,
    read: adminOrSelf,
    update: adminOrSelf,
    delete: admin,
  },
  admin: {
    defaultColumns: ['name', 'email'],
    useAsTitle: 'name',
  },
  auth: {
    // This property controls how deeply "populated"
    // relationship docs are that are stored in the req.user.
    // It should be kept to as low as possible, which
    // keeps performance fast.
    depth: 0,
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      label: ({ t }: { t: AdminTranslations }) => t('fields:fullName'),
    },
    {
      name: 'roles',
      saveToJWT: true,
      type: 'select',
      label: ({ t }: { t: AdminTranslations }) => t('fields:role:plural'),
      hasMany: true,
      defaultValue: ['user'],
      access: {
        create: adminFieldLevel,
        update: adminFieldLevel,
      },
      options: [
        {
          label: ({ t }: { t: AdminTranslations }) => t('enums:role:user'),
          value: 'user',
        },
        {
          label: ({ t }: { t: AdminTranslations }) => t('enums:role:editor'),
          value: 'editor',
        },
        {
          label: ({ t }: { t: AdminTranslations }) => t('enums:role:admin'),
          value: 'admin',
        },
      ],
    },
    {
      name: 'orders',
      type: 'join',
      collection: 'orders',
      on: 'customer',
      admin: { allowCreate: false },
    },
    {
      name: 'cart',
      type: 'join',
      collection: 'carts',
      on: 'customer',
      admin: { allowCreate: false },
    },
  ],
  timestamps: true,
};

export { Users };
