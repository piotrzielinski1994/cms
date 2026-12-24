import { revalidatePath, revalidateTag } from 'next/cache';
import type { Locale } from 'next-intl';
import type { SHOP_PATHS_TAG } from '@/features/shop/shop-paths.queries';
import type { GlobalRevalidationTag } from '@/payload/utils/globals';

const rebuildTag = (
  tag: GlobalRevalidationTag | 'sitemap' | 'redirects' | typeof SHOP_PATHS_TAG,
): void => {
  return revalidateTag(tag, 'max');
};

const rebuildPath = (path: `/${Locale}${string}`): void => {
  return revalidatePath(path);
};

export { rebuildPath, rebuildTag };
