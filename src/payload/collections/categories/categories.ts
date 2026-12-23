import type { CollectionConfig } from 'payload';
import type { AdminTranslations } from '@/config/store/locales.config';
import { translations } from '@/config/store/locales.config';
import { createSlugField } from '@/payload/fields/slug/slug';
import { admin, anyone } from '@/payload/utils/access';

const Categories: CollectionConfig<'categories'> = {
  slug: 'categories',
  labels: {
    singular: ({ t }: { t: AdminTranslations }) => t('collections:categories:singular'),
    plural: ({ t }: { t: AdminTranslations }) => t('collections:categories:plural'),
  },
  access: {
    create: admin,
    delete: admin,
    read: anyone,
    update: admin,
  },
  admin: {
    useAsTitle: 'title',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      localized: true,
      label: {
        en: translations.en.fields.title,
        pl: translations.pl.fields.title,
      },
    },
    ...createSlugField(),
  ],
};

export { Categories };
