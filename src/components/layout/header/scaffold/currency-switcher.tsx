'use client';

import { useCart, useCurrency } from '@payloadcms/plugin-ecommerce/client/react';
import * as SelectPrimitive from '@radix-ui/react-select';
import { useTranslations } from 'next-intl';
import { CurrenciesConstants, isCurrencyCode } from '@/config/store/currencies.config';
import { patchCartCurrency } from '@/features/cart/utils/cart-currency';
import { cookies } from '@/utils/cookies';
import { cn } from '@/utils/tailwind';

const CurrencySwitcher = () => {
  const t = useTranslations('frontend');
  const { currency, setCurrency, supportedCurrencies } = useCurrency();
  const { cart } = useCart();

  // The plugin cannot refetch a guest cart, so a cart in another currency is patched and the page reloaded.
  const onValueChange = async (code: string) => {
    if (!isCurrencyCode(code) || code === currency.code) return;
    cookies.setPermament(CurrenciesConstants.STORAGE_KEY, code);
    if (!cart?.id) {
      setCurrency(code);
      return;
    }
    await patchCartCurrency(cart, code);
    window.location.reload();
  };

  return (
    <SelectPrimitive.Root onValueChange={onValueChange} value={currency.code}>
      <SelectPrimitive.Trigger
        aria-label={t('currencySwitcher')}
        className={cn('px-2 py-1', 'text-sm text-white')}
      >
        <SelectPrimitive.Value>{currency.code}</SelectPrimitive.Value>
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          position="popper"
          className={cn('bg-background1 text-foreground', 'relative z-popover overflow-hidden')}
        >
          <SelectPrimitive.Viewport>
            {supportedCurrencies.map((it) => (
              <SelectPrimitive.Item
                key={it.code}
                value={it.code}
                className={cn(
                  'p-2',
                  'focus:bg-accent focus:text-accent-foreground',
                  'text-sm',
                  'cursor-pointer outline-none ',
                )}
              >
                <SelectPrimitive.ItemText>{it.code}</SelectPrimitive.ItemText>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
          <SelectPrimitive.Arrow />
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
};

export { CurrencySwitcher };
