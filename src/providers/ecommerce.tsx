'use client';

import {
  EcommerceProvider as PayloadEcommerceProvider,
  useCart,
  useCurrency,
} from '@payloadcms/plugin-ecommerce/client/react';
import { stripeAdapterClient } from '@payloadcms/plugin-ecommerce/payments/stripe';
import type { Locale } from 'next-intl';
import { type ComponentProps, type PropsWithChildren, useEffect, useMemo } from 'react';
import { clientEnv } from '@/config/env.client.config';
import {
  CurrenciesConstants,
  type CurrencyCode,
  currencyCodes,
  toCurrenciesConfig,
} from '@/config/store/currencies.config';
import { CartDrawer } from '@/features/cart/components/cart-drawer/cart-drawer';
import { CartDrawerProvider } from '@/features/cart/store/cart-drawer';
import { CART_STORAGE_KEY } from '@/features/cart/utils/cart-currency';
import { cookies } from '@/utils/cookies';

type EcommerceProviderProps = PropsWithChildren & {
  locale: Locale;
  currency: CurrencyCode;
};

type CartsFetchQuery = NonNullable<
  ComponentProps<typeof PayloadEcommerceProvider>['api']
>['cartsFetchQuery'];

const paymentMethods = [
  stripeAdapterClient({ publishableKey: clientEnv.stripe.publishableKey ?? '' }),
];

const priceFields = Object.fromEntries(currencyCodes.map((it) => [`priceIn${it}`, true]));

const CartSync = () => {
  const { cart } = useCart();
  const { currency, setCurrency } = useCurrency();

  useEffect(() => {
    cookies.setPermament(CurrenciesConstants.STORAGE_KEY, currency.code);
  }, [currency.code]);

  useEffect(() => {
    if (cart?.currency && cart.currency !== currency.code) setCurrency(cart.currency);
  }, [cart?.currency, currency.code, setCurrency]);

  return null;
};

const EcommerceProvider = ({ children, locale, currency }: EcommerceProviderProps) => {
  const currenciesConfig = useMemo(() => toCurrenciesConfig(currency), [currency]);
  const api = useMemo(() => {
    const cartsFetchQuery = {
      depth: 2,
      locale,
      select: { currency: true },
      populate: {
        products: { slug: true, title: true, gallery: true, inventory: true, ...priceFields },
        variants: { title: true, options: true, inventory: true, ...priceFields },
      },
    } as CartsFetchQuery;
    return { cartsFetchQuery };
  }, [locale]);

  return (
    <PayloadEcommerceProvider
      enableVariants
      api={api}
      currenciesConfig={currenciesConfig}
      paymentMethods={paymentMethods}
      syncLocalStorage={{ key: CART_STORAGE_KEY }}
    >
      <CartDrawerProvider>
        <CartSync />
        {children}
        <CartDrawer />
      </CartDrawerProvider>
    </PayloadEcommerceProvider>
  );
};

export { EcommerceProvider };
