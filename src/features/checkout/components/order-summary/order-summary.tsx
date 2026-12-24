'use client';

import { useCart } from '@payloadcms/plugin-ecommerce/client/react';
import { useTranslations } from 'next-intl';
import { Image } from '@/components/basic/image/image';
import { toCartItemView } from '@/features/cart/utils/cart-item';
import { usePriceFormatter } from '@/features/products/utils/price.hooks';
import { usePrefersDark } from '@/store/theme';
import { cn } from '@/utils/tailwind';

const OrderSummary = ({ className }: { className?: string }) => {
  const t = useTranslations('frontend.checkout');
  const { cart } = useCart();
  const { currency, format } = usePriceFormatter();
  const prefersDark = usePrefersDark();
  const items = (cart?.items ?? [])
    .map((it) => toCartItemView(it, currency, prefersDark))
    .filter((it) => it !== undefined);

  return (
    <aside className={cn('p-4 md:p-6 bg-background1 grid gap-4 content-start', className)}>
      <h2 className="text-2xl font-semibold">{t('summary')}</h2>
      <ul className="grid gap-4">
        {items.map((item) => (
          <li key={item.id} className="flex items-start gap-3">
            <div className="w-16 h-16 shrink-0 overflow-hidden bg-background">
              {item.image?.url && (
                <Image
                  src={item.image.url}
                  alt={item.image.alt}
                  sizing={{ default: '4rem' }}
                  aspectRatio={{ width: 64, height: 64 }}
                />
              )}
            </div>
            <div className="grid flex-grow gap-1">
              <p className="font-semibold">{item.title}</p>
              {item.options && <p className="text-sm text-foreground/70">{item.options}</p>}
              <p className="text-sm">x {item.quantity}</p>
            </div>
            <span suppressHydrationWarning>
              {format(item.unitPrice !== undefined ? item.unitPrice * item.quantity : undefined)}
            </span>
          </li>
        ))}
      </ul>
      <p className="flex justify-between border-t border-foreground/20 pt-4 text-xl font-semibold">
        <span>{t('total')}</span>
        <span suppressHydrationWarning>{format(cart?.subtotal)}</span>
      </p>
    </aside>
  );
};

export { OrderSummary };
