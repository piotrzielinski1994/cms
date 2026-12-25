'use client';

import { LayoutGrid, LayoutList } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Container } from '@/components/basic/container/container';
import { Section } from '@/components/basic/section/section';
import type { Product } from '@/payload.types';
import { cn } from '@/utils/tailwind';
import { ProductCard } from '../../advanced/product-card/product-card';

type ProductsProps = {
  products: Product[];
};

const Products = ({ products }: ProductsProps) => {
  const t = useTranslations('frontend.shop');
  const [layout, setLayout] = useState<'grid' | 'list'>('grid');
  return (
    <Section>
      <Container className="grid gap-4">
        <div className="sm:px-6 flex items-center justify-between">
          <h1 className="text-3xl font-semibold">{t('title')}</h1>
          <div>
            <button
              type="button"
              aria-label={t('gridView')}
              aria-pressed={layout === 'grid'}
              onClick={() => setLayout('grid')}
              className="p-2"
            >
              <LayoutGrid aria-hidden />
            </button>
            <button
              type="button"
              aria-label={t('listView')}
              aria-pressed={layout === 'list'}
              onClick={() => setLayout('list')}
              className="p-2"
            >
              <LayoutList aria-hidden />
            </button>
          </div>
        </div>
        {products.length === 0 && <p>{t('empty')}</p>}
        <ul
          className={cn('grid gap-4', {
            'grid-cols-[repeat(auto-fill,minmax(16rem,1fr))]': layout === 'grid',
            'grid-cols-1': layout === 'list',
          })}
        >
          {products.map((product) => (
            <li key={product.id}>
              <ProductCard product={product} layout={layout} />
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
};

export { Products };
