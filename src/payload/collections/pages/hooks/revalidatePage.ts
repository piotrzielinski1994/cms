import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload';
import type { Page } from '@/payload.types';
import { rebuildPath, rebuildTag } from '@/utils/nextjs/rebuild';
import { isCollectionLocale } from '@/utils/payload';

const revalidatePage: CollectionAfterChangeHook<Page> = ({
  doc,
  previousDoc,
  req: { payload, context, locale },
}) => {
  if (!context.disableRevalidate && isCollectionLocale(locale)) {
    if (doc._status === 'published') {
      const path: Parameters<typeof rebuildPath>[0] =
        `/${locale}${doc.breadcrumbs?.at(-1)?.url ?? '/'}`;

      payload.logger.info(`Revalidating page at path: ${path}`);

      rebuildPath(path);
      rebuildTag(`global__${locale}__header`);
      rebuildTag(`global__${locale}__footer`);
      rebuildTag('sitemap');
      rebuildTag('shop-paths');
    }

    // If the page was previously published, we need to revalidate the old path
    if (previousDoc?._status === 'published' && doc._status !== 'published') {
      const oldPath: Parameters<typeof rebuildPath>[0] =
        `/${locale}${previousDoc.breadcrumbs?.at(-1)?.url ?? '/'}`;

      payload.logger.info(`Revalidating old page at path: ${oldPath}`);

      rebuildPath(oldPath);
      rebuildTag('sitemap');
      rebuildTag('shop-paths');
    }
  }
  return doc;
};

const revalidateDelete: CollectionAfterDeleteHook<Page> = ({ doc, req: { context, locale } }) => {
  if (!context.disableRevalidate && isCollectionLocale(locale)) {
    rebuildPath(`/${locale}${doc.breadcrumbs?.at(-1)?.url ?? '/'}`);
    rebuildTag('sitemap');
    rebuildTag('shop-paths');
  }

  return doc;
};

export { revalidateDelete, revalidatePage };
