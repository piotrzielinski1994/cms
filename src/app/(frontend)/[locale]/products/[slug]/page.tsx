import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { clientEnv } from '@/config/env.client.config';
import { Product } from '@/features/products/components/sections/product/product';
import { queryProduct } from '@/features/products/products.queries';
import type { Image } from '@/payload/payload.types';
import { toPageMetadata } from '@/utils/nextjs/metadata';
import type { LocalizedRoute } from '@/utils/nextjs/types';
import { optional } from '@/utils/optional';
import { PageClient } from '../../[[...segments]]/page.client';

type ProductPageProps = LocalizedRoute<{ slug: string }>;

const generateMetadata = async ({ params }: ProductPageProps): Promise<Metadata> => {
  const { slug, locale } = await params;
  const { product } = await queryProduct(decodeURIComponent(slug), locale);
  if (!product) return {};
  const image = (product.meta?.image ?? product.gallery?.[0]?.image) as Image | undefined;
  return toPageMetadata({
    url: `${clientEnv.publicUrl}/${locale}/products/${product.slug}`,
    title: product.meta?.title ?? product.title,
    description: product.meta?.description ?? '',
    imageUrl: optional(image?.url ?? undefined, (url) => `${clientEnv.publicUrl}${url}`),
  });
};

const ProductPage = async ({ params }: ProductPageProps) => {
  const { slug, locale } = await params;
  const { product, pathPerLocale } = await queryProduct(decodeURIComponent(slug), locale);
  if (!product) return notFound();

  return (
    <>
      <PageClient currentPaths={pathPerLocale} />
      <Product product={product} />
    </>
  );
};

export { generateMetadata };
export default ProductPage;
