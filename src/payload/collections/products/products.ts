import type { CollectionOverride } from '@payloadcms/plugin-ecommerce/types';
import {
  MetaDescriptionField,
  MetaImageField,
  MetaTitleField,
  OverviewField,
  PreviewField,
} from '@payloadcms/plugin-seo/fields';
import {
  FixedToolbarFeature,
  HeadingFeature,
  HorizontalRuleFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical';
import type { DefaultDocumentIDType, Where } from 'payload';
import { type AdminTranslations, translations } from '@/config/store/locales.config';
import { createSlugField } from '@/payload/fields/slug/slug';
import { populatePublishedAt } from '@/payload/hooks/populatePublishedAt';

const toID = (item: unknown): DefaultDocumentIDType | null => {
  if (typeof item === 'string') return item;
  if (typeof item === 'object' && item !== null && 'id' in item) {
    return item.id as DefaultDocumentIDType;
  }
  return null;
};

const ProductsCollection: CollectionOverride = ({ defaultCollection }) => ({
  ...defaultCollection,
  admin: {
    ...defaultCollection.admin,
    defaultColumns: ['title', 'enableVariants', '_status', 'variants'],
    useAsTitle: 'title',
  },
  defaultPopulate: {
    ...defaultCollection.defaultPopulate,
    title: true,
    slug: true,
    variantOptions: true,
    variants: true,
    enableVariants: true,
    gallery: true,
    priceInUSD: true,
    priceInPLN: true,
    inventory: true,
    meta: true,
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
    {
      type: 'tabs',
      tabs: [
        {
          label: {
            en: translations.en.common.content,
            pl: translations.pl.common.content,
          },
          fields: [
            {
              name: 'description',
              type: 'richText',
              localized: true,
              label: false,
              editor: lexicalEditor({
                features: ({ rootFeatures }) => [
                  ...rootFeatures,
                  HeadingFeature({ enabledHeadingSizes: ['h2', 'h3', 'h4'] }),
                  FixedToolbarFeature(),
                  InlineToolbarFeature(),
                  HorizontalRuleFeature(),
                ],
              }),
            },
            {
              name: 'gallery',
              type: 'array',
              minRows: 1,
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'image',
                      type: 'upload',
                      relationTo: 'images',
                      required: true,
                      label: ({ t }: { t: AdminTranslations }) => t('common:default'),
                      admin: { width: '50%' },
                    },
                    {
                      name: 'darkImage',
                      type: 'upload',
                      relationTo: 'images',
                      label: ({ t }: { t: AdminTranslations }) => t('common:dark'),
                      admin: { width: '50%' },
                    },
                  ],
                },
                {
                  name: 'variantOption',
                  type: 'relationship',
                  relationTo: 'variantOptions',
                  admin: {
                    condition: (data) =>
                      data?.enableVariants === true && Boolean(data?.variantTypes?.length),
                  },
                  filterOptions: ({ data }): Where => {
                    const variantTypeIDs = data?.enableVariants
                      ? ((data?.variantTypes ?? []) as unknown[])
                          .map(toID)
                          .filter((id): id is DefaultDocumentIDType => id !== null)
                      : [];
                    return { variantType: { in: variantTypeIDs } };
                  },
                },
              ],
            },
          ],
        },
        {
          label: {
            en: translations.en.fields.productDetails,
            pl: translations.pl.fields.productDetails,
          },
          fields: [
            ...defaultCollection.fields,
            {
              name: 'relatedProducts',
              type: 'relationship',
              hasMany: true,
              relationTo: 'products',
              filterOptions: ({ id }) => (id ? { id: { not_in: [id] } } : { id: { exists: true } }),
            },
          ],
        },
        {
          name: 'meta',
          localized: true,
          label: {
            en: translations.en.fields.seo,
            pl: translations.pl.fields.seo,
          },
          fields: [
            OverviewField({
              titlePath: 'meta.title',
              descriptionPath: 'meta.description',
              imagePath: 'meta.image',
            }),
            MetaTitleField({ hasGenerateFn: true }),
            MetaImageField({ relationTo: 'images' }),
            MetaDescriptionField({}),
            PreviewField({
              hasGenerateFn: true,
              titlePath: 'meta.title',
              descriptionPath: 'meta.description',
            }),
          ],
        },
      ],
    },
    {
      name: 'categories',
      type: 'relationship',
      hasMany: true,
      relationTo: 'categories',
      admin: {
        position: 'sidebar',
        sortOptions: 'title',
      },
    },
    ...createSlugField(),
  ],
  hooks: {
    ...defaultCollection.hooks,
    beforeChange: [...(defaultCollection.hooks?.beforeChange ?? []), populatePublishedAt],
  },
});

export { ProductsCollection };
