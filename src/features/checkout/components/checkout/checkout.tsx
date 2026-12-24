'use client';

import { useCart, useEcommerce, usePayments } from '@payloadcms/plugin-ecommerce/client/react';
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { Alert } from '@/components/basic/alert/alert';
import { Button, ButtonLink } from '@/components/basic/button/button';
import { Container } from '@/components/basic/container/container';
import { Section } from '@/components/basic/section/section';
import { clientEnv } from '@/config/env.client.config';
import { Link, useRouter } from '@/config/next.routing.config';
import { logout, useMe } from '@/features/account/utils/me.hooks';
import { usePriceFormatter } from '@/features/products/utils/price.hooks';
import { useShopPaths } from '@/features/shop/shop-paths.context';
import { useThemeStore } from '@/store/theme';
import { AddressForm, type AddressFormValues } from '../address-form/address-form';
import { OrderSummary } from '../order-summary/order-summary';
import { PaymentForm } from '../payment-form/payment-form';

const stripePromise = clientEnv.stripe.publishableKey
  ? loadStripe(clientEnv.stripe.publishableKey)
  : null;

const toAddress = ({ email: _email, ...rest }: AddressFormValues) => {
  return Object.fromEntries(Object.entries(rest).filter(([, value]) => Boolean(value)));
};

const isOutOfStock = (error: unknown) => {
  try {
    const parsed = JSON.parse(error instanceof Error ? error.message : '');
    return parsed?.cause?.code === 'OutOfStock';
  } catch {
    return false;
  }
};

const Checkout = () => {
  const t = useTranslations('frontend.checkout');
  const tOrder = useTranslations('frontend.order');
  const locale = useLocale();
  const router = useRouter();
  const shopPaths = useShopPaths();
  const me = useMe();
  const { onLogout } = useEcommerce();
  const { cart } = useCart();
  const { initiatePayment } = usePayments();
  const { currency } = usePriceFormatter();
  const { themeConfig } = useThemeStore();
  const [address, setAddress] = useState<AddressFormValues>();
  const [clientSecret, setClientSecret] = useState<string>();
  const [error, setError] = useState<string>();
  const [isInitiating, setIsInitiating] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const isCartEmpty = !cart?.items?.length;

  // biome-ignore lint/correctness/useExhaustiveDependencies: a new amount or currency needs a new payment intent
  useEffect(() => {
    setClientSecret(undefined);
  }, [currency, cart?.subtotal]);

  const onAddressSubmit = async (values: AddressFormValues) => {
    setAddress(values);
    setError(undefined);
    setIsInitiating(true);
    try {
      const billingAddress = toAddress(values);
      const data = (await initiatePayment('stripe', {
        additionalData: {
          customerEmail: values.email,
          billingAddress,
          shippingAddress: billingAddress,
        },
      })) as { clientSecret?: string };
      setClientSecret(data.clientSecret);
    } catch (err) {
      setError(isOutOfStock(err) ? t('errors.outOfStock') : t('errors.initiate'));
    } finally {
      setIsInitiating(false);
    }
  };

  const onLogoutClick = async () => {
    await logout();
    onLogout();
    router.refresh();
  };

  if (!stripePromise) {
    return (
      <Section>
        <Container>
          <Alert type="warn">{t('missingKeys')}</Alert>
        </Container>
      </Section>
    );
  }

  if (isProcessing && isCartEmpty) {
    return (
      <Section>
        <Container>
          <p role="status">{t('processing')}</p>
        </Container>
      </Section>
    );
  }

  if (isCartEmpty) {
    return (
      <Section>
        <Container className="grid gap-4 justify-items-start">
          <h1 className="text-3xl font-semibold">{t('title')}</h1>
          <p>{t('empty')}</p>
          <ButtonLink href={shopPaths.products}>{tOrder('continueShopping')}</ButtonLink>
        </Container>
      </Section>
    );
  }

  return (
    <Section>
      <Container className="grid gap-8 lg:grid-cols-3 lg:items-start">
        <div className="grid gap-8 lg:col-span-2">
          <h1 className="text-3xl font-semibold">{t('title')}</h1>

          <section className="grid gap-2">
            <h2 className="text-2xl font-semibold">{t('contact')}</h2>
            {me ? (
              <p className="flex flex-wrap items-center gap-2">
                <span>{t('loggedInAs', { email: me.email })}</span>
                <button type="button" onClick={onLogoutClick} className="underline">
                  {t('logout')}
                </button>
              </p>
            ) : (
              <p>
                {t('guestInfo')}{' '}
                <Link
                  href={`${shopPaths.login}?redirect=${encodeURIComponent(shopPaths.checkout)}`}
                  className="underline"
                >
                  {t('login')}
                </Link>
                .
              </p>
            )}
          </section>

          <section className="grid gap-2">
            <h2 className="text-2xl font-semibold">{t('address')}</h2>
            <AddressForm
              defaultValues={{ ...address, ...(me ? { email: me.email } : {}) }}
              isEmailLocked={Boolean(me)}
              disabled={Boolean(clientSecret) || isInitiating}
              onSubmit={onAddressSubmit}
              submitSlot={
                !clientSecret && (
                  <Button type="submit" disabled={isInitiating}>
                    {isInitiating ? t('processing') : t('goToPayment')}
                  </Button>
                )
              }
            />
            {error && <Alert type="error">{error}</Alert>}
          </section>

          {clientSecret && address && (
            <section className="grid gap-4">
              <h2 className="text-2xl font-semibold">{t('payment')}</h2>
              <Elements
                key={clientSecret}
                stripe={stripePromise}
                options={{
                  clientSecret,
                  locale,
                  appearance: {
                    theme: themeConfig.colorPreference === 'dark' ? 'night' : 'stripe',
                  },
                }}
              >
                <PaymentForm address={address} onProcessing={setIsProcessing} />
              </Elements>
              <Button
                variant="secondary"
                className="justify-self-start"
                onClick={() => setClientSecret(undefined)}
              >
                {t('cancelPayment')}
              </Button>
            </section>
          )}
        </div>
        <OrderSummary className="lg:sticky lg:top-24" />
      </Container>
    </Section>
  );
};

export { Checkout };
