import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Products } from '@/features/products/components/sections/products/products';
import { queryProducts } from '@/features/products/products.queries';
import { toPageMetadata } from '@/utils/nextjs/metadata';
import type { LocalizedRoute } from '@/utils/nextjs/types';

const generateMetadata = async ({ params }: LocalizedRoute): Promise<Metadata> => {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'frontend.shop' });
  return toPageMetadata({ title: t('title') });
};

const ProductsPage = async ({ params }: LocalizedRoute) => {
  const { locale } = await params;
  const products = await queryProducts(locale);
  return <Products products={products} />;
};

export { generateMetadata };
export default ProductsPage;
