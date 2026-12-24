import { getLocale } from 'next-intl/server';
import { Products } from '@/features/products/components/sections/products/products';
import { queryProducts } from '@/features/products/products.queries';

const ProductsBlockContainer = async () => {
  const locale = await getLocale();
  const products = await queryProducts(locale);
  return <Products products={products} />;
};

export { ProductsBlockContainer };
