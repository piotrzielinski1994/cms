import { unstable_cache } from 'next/cache';
import type { Locale } from 'next-intl';
import { getPayload } from 'payload';
import configPromise from '@/payload/payload.config';
import { isShopBlockType, type ShopPaths, shopBlockTypes, toShopPaths } from './shop-paths.config';

const SHOP_PATHS_TAG = 'shop-paths' as const;

const queryShopPaths = async (locale: Locale): Promise<ShopPaths> => {
  const payload = await getPayload({ config: configPromise });
  const { docs } = await payload.find({
    collection: 'pages',
    locale,
    draft: false,
    depth: 0,
    overrideAccess: false,
    pagination: false,
    sort: 'createdAt',
    where: {
      _status: { equals: 'published' },
      'sections.blockType': { in: [...shopBlockTypes] },
    },
    select: { breadcrumbs: true, path: true, sections: true },
  });
  const paths: Partial<ShopPaths> = {};
  for (const page of docs) {
    for (const { blockType } of page.sections ?? []) {
      if (isShopBlockType(blockType) && paths[blockType] === undefined) {
        paths[blockType] = String(page.path ?? '/') || '/';
      }
    }
  }
  return toShopPaths(paths);
};

const getShopPaths = (locale: Locale) => {
  return unstable_cache(() => queryShopPaths(locale), [SHOP_PATHS_TAG, locale], {
    tags: [SHOP_PATHS_TAG],
  })();
};

export { getShopPaths, SHOP_PATHS_TAG };
