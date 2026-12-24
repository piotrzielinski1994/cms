'use client';

import { useCart } from '@payloadcms/plugin-ecommerce/client/react';
import { Minus, Plus, ShoppingCart, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useRef } from 'react';
import { ButtonLink } from '@/components/basic/button/button';
import { Image } from '@/components/basic/image/image';
import { usePathname } from '@/config/next.routing.config';
import { usePriceFormatter } from '@/features/products/utils/price.hooks';
import { useShopPaths } from '@/features/shop/shop-paths.context';
import { usePrefersDark } from '@/store/theme';
import { cn } from '@/utils/tailwind';
import { useCartDrawer } from '../../store/cart-drawer';
import { toCartItemView } from '../../utils/cart-item';

const CartButton = () => {
  const t = useTranslations('frontend.cart');
  const { cart } = useCart();
  const { setIsOpen } = useCartDrawer();
  const count = (cart?.items ?? []).reduce((sum, it) => sum + (it.quantity ?? 0), 0);

  return (
    <button
      type="button"
      aria-label={t('open', { count })}
      onClick={() => setIsOpen(true)}
      className="relative p-2 -mr-2 focus-visible:tw-cms-outline"
    >
      <ShoppingCart aria-hidden />
      {count > 0 && (
        <span
          aria-hidden
          className="absolute -top-1 -right-1 grid place-items-center w-5 h-5 text-xs rounded-full bg-primary text-primary-foreground"
        >
          {count}
        </span>
      )}
    </button>
  );
};

const CartDrawer = () => {
  const t = useTranslations('frontend');
  const ref = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();
  const shopPaths = useShopPaths();
  const { isOpen, setIsOpen } = useCartDrawer();
  const { cart, isLoading, incrementItem, decrementItem, removeItem } = useCart();
  const { currency, format } = usePriceFormatter();
  const prefersDark = usePrefersDark();
  const items = (cart?.items ?? [])
    .map((it) => toCartItemView(it, currency, prefersDark))
    .filter((it) => it !== undefined);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  useEffect(() => {
    if (pathname) setIsOpen(false);
  }, [pathname, setIsOpen]);

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: backdrop click only; the native dialog closes on Escape
    <dialog
      ref={ref}
      aria-labelledby="cart-drawer__title"
      onClose={() => setIsOpen(false)}
      onClick={(e) => {
        if (e.target === e.currentTarget) setIsOpen(false);
      }}
      className={cn(
        'm-0 ml-auto h-full max-h-none w-full max-w-md p-0',
        'bg-background text-foreground shadow-xl',
        'backdrop:bg-foreground/50',
      )}
    >
      <div className="flex h-full flex-col gap-4 p-4 md:p-6">
        <header className="flex items-center justify-between">
          <h2 id="cart-drawer__title" className="text-xl font-semibold">
            {t('cart.title')}
          </h2>
          <button
            type="button"
            aria-label={t('close')}
            onClick={() => setIsOpen(false)}
            className="p-2 -mr-2 focus-visible:tw-cms-outline"
          >
            <X aria-hidden />
          </button>
        </header>

        {items.length === 0 ? (
          <p className="grid flex-grow place-items-center text-center">{t('cart.empty')}</p>
        ) : (
          <>
            <ul className="grid flex-grow content-start gap-4 overflow-auto">
              {items.map((item) => (
                <li key={item.id} className="flex items-start gap-3">
                  <div className="w-16 h-16 shrink-0 overflow-hidden bg-background1">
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
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        aria-label={t('decrement')}
                        disabled={isLoading}
                        onClick={() => decrementItem(item.id)}
                        className="p-1 border border-foreground disabled:opacity-50 focus-visible:tw-cms-outline"
                      >
                        <Minus size="1rem" aria-hidden />
                      </button>
                      <span>
                        <span className="sr-only">{t('cart.quantity')}: </span>
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label={t('increment')}
                        disabled={isLoading || item.quantity >= item.stock}
                        onClick={() => incrementItem(item.id)}
                        className="p-1 border border-foreground disabled:opacity-50 focus-visible:tw-cms-outline"
                      >
                        <Plus size="1rem" aria-hidden />
                      </button>
                    </div>
                  </div>
                  <div className="grid justify-items-end gap-1">
                    <span suppressHydrationWarning>
                      {format(
                        item.unitPrice !== undefined ? item.unitPrice * item.quantity : undefined,
                      )}
                    </span>
                    <button
                      type="button"
                      disabled={isLoading}
                      onClick={() => removeItem(item.id)}
                      className="text-sm underline disabled:opacity-50 focus-visible:tw-cms-outline"
                    >
                      {t('cart.remove')}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            <footer className="grid gap-3 border-t border-foreground/20 pt-4">
              <p className="flex justify-between font-semibold">
                <span>{t('cart.subtotal')}</span>
                <span suppressHydrationWarning>{format(cart?.subtotal)}</span>
              </p>
              <ButtonLink href={shopPaths.checkout} className="text-center">
                {t('cart.checkout')}
              </ButtonLink>
            </footer>
          </>
        )}
      </div>
    </dialog>
  );
};

export { CartButton, CartDrawer };
