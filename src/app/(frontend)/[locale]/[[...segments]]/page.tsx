import type { Metadata } from 'next';
import { draftMode } from 'next/headers';
import type { Locale } from 'next-intl';
import { toPairs } from 'ramda';
import { RenderBlocks } from '@/components/sections/block';
import { clientEnv } from '@/config/env.client.config';
import { Order, OrderNotFound } from '@/features/checkout/components/order/order';
import { queryOrder } from '@/features/checkout/orders.queries';
import { Product } from '@/features/products/components/sections/product/product';
import { isPrivateShopBlockType } from '@/features/shop/shop-paths.config';
import { LivePreviewListener } from '@/payload/_old/components/LivePreviewListener';
import { PayloadRedirects } from '@/payload/_old/components/PayloadRedirects';
import { getPages, queryRoute } from '@/payload/collections/pages/pages.utils';
import type { Image } from '@/payload/payload.types';
import { toPageMetadata } from '@/utils/nextjs/metadata';
import type { LocalizedRoute } from '@/utils/nextjs/types';
import { optional } from '@/utils/optional';
import { toPath } from '@/utils/url';
import { PageClient } from './page.client';

type PathPerLocale = Record<Locale, string>;
type PageProps = LocalizedRoute<{ segments?: string[] }> & {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const noIndex = { robots: { index: false } } satisfies Metadata;

const toImageUrl = (image?: Image | string | null) => {
  return optional(typeof image === 'object' ? (image?.url ?? undefined) : undefined, (url) => {
    return `${clientEnv.publicUrl}${url}`;
  });
};

const generateStaticParams = async () => {
  const pages = await getPages();
  return pages.docs
    .flatMap((it) =>
      toPairs((it.path ?? {}) as PathPerLocale).map(([locale, path]) => ({ locale, path })),
    )
    .map(({ locale, path }) => ({ locale, segments: path.split('/').filter(Boolean) }));
};

const generateMetadata = async ({ params }: PageProps): Promise<Metadata> => {
  const { segments = [], locale } = await params;
  const path = toPath(segments);
  const route = await queryRoute(locale, ...segments);

  if (route.type === 'page') {
    const { page } = route;
    const isPrivate = (page.sections ?? []).some((it) => isPrivateShopBlockType(it.blockType));
    return {
      ...toPageMetadata({
        url: `${clientEnv.publicUrl}${path}`,
        title: page.seo?.title ?? page.title,
        description: page.seo?.description ?? '',
        imageUrl: toImageUrl(page.seo?.image),
      }),
      ...(isPrivate ? noIndex : {}),
    };
  }

  if (route.type === 'product') {
    const { product } = route;
    return toPageMetadata({
      url: `${clientEnv.publicUrl}${path}`,
      title: product.meta?.title ?? product.title,
      description: product.meta?.description ?? '',
      imageUrl: toImageUrl(product.meta?.image ?? product.gallery?.[0]?.image),
    });
  }

  return route.type === 'order' ? noIndex : toPageMetadata();
};

const Page = async ({ params: paramsPromise, searchParams }: PageProps) => {
  const { isEnabled: draft } = await draftMode();
  const { segments = [], locale } = await paramsPromise;
  const path = toPath(segments);
  const route = await queryRoute(locale, ...segments);

  if (route.type === 'none') {
    return <PayloadRedirects url={path} />;
  }

  if (route.type === 'product') {
    return (
      <>
        <PageClient currentPaths={route.pathPerLocale} />
        <Product product={route.product} />
      </>
    );
  }

  if (route.type === 'order') {
    const { accessToken } = await searchParams;
    const order = await queryOrder({
      id: route.orderID,
      locale,
      accessToken: typeof accessToken === 'string' ? accessToken : undefined,
    });
    return (
      <>
        <PageClient currentPaths={route.pathPerLocale} />
        {order ? <Order order={order} locale={locale} /> : <OrderNotFound locale={locale} />}
      </>
    );
  }

  return (
    <>
      <PageClient currentPaths={route.pathPerLocale} />
      <PayloadRedirects disableNotFound url={path} />
      {draft && <LivePreviewListener />}
      <RenderBlocks blocks={route.page.sections} />
    </>
  );
};

export { generateMetadata, generateStaticParams };
export default Page;
