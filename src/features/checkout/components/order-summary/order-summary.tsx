'use client';

import { useCart } from '@payloadcms/plugin-ecommerce/client/react';
import { useTranslations } from 'next-intl';
import { Image } from '@/components/basic/image/image';
import { toCartItemView } from '@/features/cart/utils/cart-item';
import { usePriceFormatter } from '@/features/products/utils/price.hooks';
import { usePrefersDark } from '@/store/theme';
import { cn } from '@/utils/tailwind';

type OrderSummaryProps = { className?: string; shippingCost?: number };

const OrderSummary = ({ className, shippingCost }: OrderSummaryProps) => {
  const t = useTranslations('frontend.checkout');
  const { cart } = useCart();
  const { currency, format } = usePriceFormatter();
  const prefersDark = usePrefersDark();
  const subtotal = cart?.subtotal;
  const total = typeof subtotal === 'number' ? subtotal + (shippingCost ?? 0) : undefined;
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
      <dl className="grid gap-2 border-t border-foreground/20 pt-4">
        <div className="flex justify-between">
          <dt>{t('subtotal')}</dt>
          <dd suppressHydrationWarning>{format(subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt>{t('shipping')}</dt>
          <dd suppressHydrationWarning>
            {shippingCost === undefined
              ? '-'
              : shippingCost === 0
                ? t('free')
                : format(shippingCost)}
          </dd>
        </div>
        <div className="flex justify-between text-xl font-semibold">
          <dt>{t('total')}</dt>
          <dd suppressHydrationWarning>{format(total)}</dd>
        </div>
      </dl>
    </aside>
  );
};

export { OrderSummary };
