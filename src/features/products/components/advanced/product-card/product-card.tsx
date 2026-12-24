'use client';

import { useTranslations } from 'next-intl';
import { ButtonLink } from '@/components/basic/button/button';
import { Image } from '@/components/basic/image/image';
import { useShopPaths } from '@/features/shop/shop-paths.context';
import type { Product } from '@/payload.types';
import { usePrefersDark } from '@/store/theme';
import type { HtmlProps } from '@/utils/html/html.types';
import { cn } from '@/utils/tailwind';
import { joinPath } from '@/utils/url';
import { toGalleryImage } from '../../../utils/images';
import { getPriceRange } from '../../../utils/price';
import { usePriceFormatter } from '../../../utils/price.hooks';

type ProductCardProps = HtmlProps<'div'> & {
  layout?: 'grid' | 'list';
  product: Product;
};

const ProductCard = ({ product, layout = 'grid', className, ...props }: ProductCardProps) => {
  const t = useTranslations('frontend.product');
  const { currency, formatRange } = usePriceFormatter();
  const shopPaths = useShopPaths();
  const image = toGalleryImage(product.gallery?.[0], usePrefersDark());

  return (
    <div
      {...props}
      className={cn(
        {
          'grid justify-items-start': layout === 'grid',
          'flex items-center': layout === 'list',
        },
        'bg-background1',
        className,
      )}
    >
      {image?.url && (
        <Image
          src={image.url}
          alt={image.alt}
          sizing={{ default: '100vw', sm: '50vw', lg: '25vw' }}
          className={cn({ 'w-32 sm:w-48': layout === 'list' })}
        />
      )}
      <div className={cn('p-4 md:p-6', 'grid gap-2')}>
        <div>
          <h2 className="font-semibold">{product.title}</h2>
          <span suppressHydrationWarning>{formatRange(getPriceRange(product, currency))}</span>
        </div>
        <ButtonLink href={joinPath(shopPaths.products, product.slug ?? '')}>
          {t('buyNow')}
        </ButtonLink>
      </div>
    </div>
  );
};

export { ProductCard };
