import { draftMode } from 'next/headers';
import type { Locale } from 'next-intl';
import { getPayload } from 'payload';
import { cache } from 'react';
import { queryProduct } from '@/features/products/products.queries';
import payloadConfig from '@/payload/payload.config';
import type { Page, Product } from '@/payload.types';
import { joinPath, toPath } from '@/utils/url';

type PathPerLocale = Partial<Record<Locale, string>>;

type Route =
  | { type: 'page'; page: Page; pathPerLocale: PathPerLocale }
  | { type: 'product'; product: Product; pathPerLocale: PathPerLocale }
  | { type: 'order'; orderID: string; pathPerLocale: PathPerLocale }
  | { type: 'none' };

const getPages = async () => {
  const payload = await getPayload({ config: payloadConfig });
  return payload.find({
    collection: 'pages',
    locale: 'all',
    draft: false,
    overrideAccess: false,
    pagination: false,
    select: {
      slug: true,
      breadcrumbs: true,
      path: true,
    },
  });
};

const queryPage = cache(async ({ path, locale }: { path: string; locale: Locale }) => {
  const { isEnabled: draft } = await draftMode();
  const slug = path.split('/').at(-1) ?? '';

  const payload = await getPayload({ config: payloadConfig });
  const page = await payload
    .find({
      collection: 'pages',
      draft,
      limit: 1,
      locale,
      overrideAccess: draft,
      where: {
        'breadcrumbs.url': { equals: path },
        slug: { equals: slug },
      },
    })
    .then((it) => it.docs?.[0]);

  if (!page) {
    return { page: null, pathPerLocale: {} };
  }

  const pathPerLocale = await payload
    .find({
      collection: 'pages',
      draft,
      limit: 1,
      locale: 'all',
      overrideAccess: draft,
      select: {
        breadcrumbs: true,
        path: true,
      },
      where: {
        id: { equals: page.id },
      },
    })
    .then((it) => it.docs?.[0].path ?? {});

  return { page, pathPerLocale };
});

const toChildPaths = (parentPaths: PathPerLocale, childPerLocale: PathPerLocale) => {
  return Object.fromEntries(
    Object.entries(parentPaths).flatMap(([locale, path]) => {
      const child = childPerLocale[locale as Locale];
      return path !== undefined && child ? [[locale, joinPath(path, child)]] : [];
    }),
  ) as PathPerLocale;
};

const queryRoute = cache(async (locale: Locale, ...segments: string[]): Promise<Route> => {
  const { page, pathPerLocale } = await queryPage({ path: toPath(segments), locale });
  if (page) return { type: 'page', page, pathPerLocale };

  const last = segments.at(-1);
  if (!last) return { type: 'none' };

  const parent = await queryPage({ path: toPath(segments.slice(0, -1)), locale });
  const blockTypes = (parent.page?.sections ?? []).map((it) => it.blockType);
  const childID = decodeURIComponent(last);

  if (blockTypes.includes('products')) {
    const { product, slugPerLocale } = await queryProduct(childID, locale);
    if (product) {
      return {
        type: 'product',
        product,
        pathPerLocale: toChildPaths(parent.pathPerLocale, slugPerLocale),
      };
    }
  }

  if (blockTypes.includes('order')) {
    const ids = Object.fromEntries(Object.keys(parent.pathPerLocale).map((it) => [it, childID]));
    return {
      type: 'order',
      orderID: childID,
      pathPerLocale: toChildPaths(parent.pathPerLocale, ids),
    };
  }

  return { type: 'none' };
});

export { getPages, queryPage, queryRoute, type Route };
