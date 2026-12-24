'use client';

import { RichText } from '@payloadcms/richtext-lexical/react';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';
import { Accordion } from '@/components/advanced/accordion/accordion';
import { Container } from '@/components/basic/container/container';
import { Section } from '@/components/basic/section/section';
import { useHeaderHeight } from '@/components/layout/header/header.hooks';
import { AddToCart } from '@/features/products/components/basic/add-to-cart/add-to-cart';
import { ProductPrice } from '@/features/products/components/basic/product-price/product-price';
import { ProductVariants } from '@/features/products/components/basic/product-variants/product-variants';
import type { Product as ProductDoc } from '@/payload.types';
import { usePrefersDark } from '@/store/theme';
import { useQueryParams } from '@/utils/query-params/query-params.hooks';
import { cn } from '@/utils/tailwind';
import { toGalleryImage } from '../../../utils/images';
import { getAmount, getPriceRange } from '../../../utils/price';
import { usePriceFormatter } from '../../../utils/price.hooks';
import { findVariant, getVariantGroups, toID } from '../../../utils/variants';
import { ProductGallery } from '../../basic/product-gallery/product-gallery';

type ProductProps = {
  product: ProductDoc;
};

const Product = ({ product }: ProductProps) => {
  const t = useTranslations('frontend.product');
  const headerHeight = useHeaderHeight();
  const prefersDark = usePrefersDark();
  const { currency, format, formatRange } = usePriceFormatter();
  const groups = useMemo(() => getVariantGroups(product), [product]);
  const queryParamsConfig = useMemo(
    () =>
      Object.fromEntries(
        groups.map((it) => [it.type.name, { defaultValue: undefined as string | undefined }]),
      ),
    [groups],
  );
  const [selection, setSelection] = useQueryParams(queryParamsConfig);
  const variant = product.enableVariants ? findVariant(product, selection) : undefined;
  const stock = (variant ? variant.inventory : product.inventory) ?? 0;
  const showStock = !product.enableVariants || Boolean(variant);

  const selectedOptionIDs = groups
    .map((it) => it.options.find((option) => option.value === selection[it.type.name])?.id)
    .filter(Boolean);
  const images = (product.gallery ?? [])
    .filter((it) => {
      const optionID = toID(it.variantOption);
      return !optionID || !selectedOptionIDs.length || selectedOptionIDs.includes(optionID);
    })
    .map((it) => toGalleryImage(it, prefersDark))
    .flatMap((it) => (it?.url ? [{ src: it.url, alt: it.alt }] : []));

  return (
    <Section>
      <Container
        className={cn(
          'grid grid-rows-[auto_1fr] gap-8 content-start',
          `sm:grid-cols-3 sm:items-start`,
        )}
      >
        {images.length > 0 && (
          <ProductGallery
            key={selectedOptionIDs.join('-')}
            className="sm:col-span-2"
            images={images}
          />
        )}
        <div
          className={cn(
            'p-4 md:p-6',
            'bg-background1',
            'grid gap-4 justify-items-start',
            'sm:col-span-1 sm:row-span-2',
            `sm:sticky`,
          )}
          style={{ top: `${headerHeight}px` }}
        >
          <header>
            <h1 className="text-2xl font-semibold leading-none">{product.title}</h1>
            <span>
              <strong className="font-semibold">{t('code')}:</strong> {variant?.id ?? product.id}
            </span>
          </header>
          <ProductPrice
            current={
              variant
                ? format(getAmount(variant, currency))
                : formatRange(getPriceRange(product, currency))
            }
          />
          {product.enableVariants && (
            <ProductVariants
              product={product}
              selection={selection}
              onChange={(value) => setSelection(value)}
            />
          )}
          {showStock && (
            <p className={cn('text-sm', { 'text-red-500': stock <= 0 })}>
              {stock > 0 ? t('inStock', { count: stock }) : t('outOfStock')}
            </p>
          )}
          <AddToCart product={product} variant={variant} />
        </div>
        {product.description && (
          <Accordion
            className={cn('sm:col-span-2')}
            activeItemIndex={0}
            items={[
              {
                heading: t('description'),
                content: <RichText data={product.description} />,
              },
            ]}
          />
        )}
      </Container>
    </Section>
  );
};

export { Product };
