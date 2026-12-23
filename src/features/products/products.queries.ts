import { draftMode } from 'next/headers';
import type { Locale } from 'next-intl';
import { getPayload } from 'payload';
import configPromise from '@/payload/payload.config';

const queryProducts = async (locale: Locale) => {
  const payload = await getPayload({ config: configPromise });
  const result = await payload.find({
    collection: 'products',
    locale,
    depth: 1,
    limit: 100,
    pagination: false,
    sort: 'createdAt',
    where: { _status: { equals: 'published' } },
    joins: { variants: { limit: 100 } },
  });
  return result.docs;
};

const queryProduct = async (slug: string, locale: Locale) => {
  const { isEnabled: draft } = await draftMode();
  const payload = await getPayload({ config: configPromise });
  const result = await payload.find({
    collection: 'products',
    locale,
    draft,
    depth: 2,
    limit: 1,
    pagination: false,
    overrideAccess: draft,
    where: {
      and: [{ slug: { equals: slug } }, ...(draft ? [] : [{ _status: { equals: 'published' } }])],
    },
    joins: { variants: { limit: 100 } },
  });
  const product = result.docs[0];
  if (!product) return {};

  const localized = await payload.findByID({
    collection: 'products',
    id: product.id,
    locale: 'all',
    depth: 0,
    draft,
    overrideAccess: draft,
    select: { slug: true },
  });
  const slugs = (localized.slug ?? {}) as unknown as Partial<Record<Locale, string>>;
  const pathPerLocale = Object.fromEntries(
    Object.entries(slugs).map(([key, value]) => [key, `/products/${value}`]),
  );

  return { product, pathPerLocale };
};

export { queryProduct, queryProducts };
