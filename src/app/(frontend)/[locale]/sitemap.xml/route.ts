import { unstable_cache } from 'next/cache';
import type { Locale } from 'next-intl';
import { getServerSideSitemap } from 'next-sitemap';
import { getPayload } from 'payload';
import { privateShopBlockTypes } from '@/features/shop/shop-paths.config';
import config from '@/payload/payload.config';
import type { LocalizedRoute } from '@/utils/nextjs/types';

const getSitemap = unstable_cache(
  async (locale: Locale) => {
    const payload = await getPayload({ config });
    const results = await payload.find({
      collection: 'pages',
      locale,
      overrideAccess: false,
      draft: false,
      limit: 1000,
      pagination: false,
      where: {
        _status: { equals: 'published' },
        'sections.blockType': { not_in: privateShopBlockTypes },
      },
      select: {
        path: true,
        breadcrumbs: true,
        updatedAt: true,
      },
    });

    return results.docs.map((page) => ({
      loc: `/${locale}${page.path}`,
      lastmod: page.updatedAt,
    }));
  },
  ['sitemap'],
  { tags: ['sitemap'] },
);

export async function GET(_: Request, { params }: LocalizedRoute) {
  const { locale } = await params;
  const sitemap = await getSitemap(locale);
  return getServerSideSitemap(sitemap);
}
