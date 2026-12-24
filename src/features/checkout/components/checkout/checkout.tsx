'use client';

import { useCart, useEcommerce, usePayments } from '@payloadcms/plugin-ecommerce/client/react';
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useId, useState } from 'react';
import { Alert } from '@/components/basic/alert/alert';
import { Button, ButtonLink } from '@/components/basic/button/button';
import { Container } from '@/components/basic/container/container';
import { Section } from '@/components/basic/section/section';
import { clientEnv } from '@/config/env.client.config';
import { Link, useRouter } from '@/config/next.routing.config';
import { logout, useMe } from '@/features/account/utils/me.hooks';
import { usePriceFormatter } from '@/features/products/utils/price.hooks';
import {
  calculateShippingCost,
  type DeliveryMethod,
  quoteShipping,
  type ShippingSelection,
} from '@/features/shipping/model/shipping';
import { fetchDeliveryMethods, toVisibleMethods } from '@/features/shipping/utils/methods';
import { useShopPaths } from '@/features/shop/shop-paths.context';
import { useThemeStore } from '@/store/theme';
import { AddressForm, type AddressFormValues } from '../address-form/address-form';
import { DeliverySection } from '../delivery-section/delivery-section';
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

type CheckoutProps = { methods: DeliveryMethod[] };

const Checkout = (props: CheckoutProps) => {
  const t = useTranslations('frontend.checkout');
  const tOrder = useTranslations('frontend.order');
  const locale = useLocale();
  const router = useRouter();
  const shopPaths = useShopPaths();
  const me = useMe();
  const { onLogout } = useEcommerce();
  const { cart } = useCart();
  const { initiatePayment } = usePayments();
  const { currency, format } = usePriceFormatter();
  const { themeConfig } = useThemeStore();
  const [address, setAddress] = useState<AddressFormValues>();
  const [clientSecret, setClientSecret] = useState<string>();
  const [error, setError] = useState<string>();
  const [isInitiating, setIsInitiating] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [methods, setMethods] = useState(props.methods);
  const [selection, setSelection] = useState<ShippingSelection>();
  const formId = useId();
  const isCartEmpty = !cart?.items?.length;
  const totals = { currency, subtotal: cart?.subtotal ?? 0 };
  const visibleMethods = toVisibleMethods(methods, currency);
  const activeSelection = visibleMethods.some((it) => it.id === selection?.methodId)
    ? selection
    : visibleMethods[0] && { methodId: visibleMethods[0].id };
  const selectedMethod = visibleMethods.find((it) => it.id === activeSelection?.methodId);
  const shippingCost = selectedMethod && calculateShippingCost(selectedMethod.rate, totals);
  const quote = quoteShipping(visibleMethods, activeSelection, totals);

  // biome-ignore lint/correctness/useExhaustiveDependencies: a new amount, currency or delivery needs a new payment intent
  useEffect(() => {
    setClientSecret(undefined);
  }, [currency, cart?.subtotal, activeSelection?.methodId, activeSelection?.point?.id]);

  const onAddressSubmit = async (values: AddressFormValues) => {
    if (!quote.ok) return;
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
          locale,
          shipping: {
            methodId: quote.value.method.id,
            ...(quote.value.point ? { point: quote.value.point } : {}),
          },
        },
      })) as { clientSecret?: string };
      setClientSecret(data.clientSecret);
    } catch (err) {
      if (isOutOfStock(err)) {
        setError(t('errors.outOfStock'));
        return;
      }
      const freshMethods = await fetchDeliveryMethods(locale).catch(() => undefined);
      const isStillValid =
        freshMethods &&
        quoteShipping(toVisibleMethods(freshMethods, currency), activeSelection, totals).ok;
      if (!freshMethods || isStillValid) {
        setError(t('errors.initiate'));
        return;
      }
      setMethods(freshMethods);
      setSelection(undefined);
      setError(t('errors.shipping'));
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
              id={formId}
              defaultValues={{ ...address, ...(me ? { email: me.email } : {}) }}
              isEmailLocked={Boolean(me)}
              disabled={Boolean(clientSecret) || isInitiating}
              onSubmit={onAddressSubmit}
            />
          </section>

          <DeliverySection
            methods={visibleMethods}
            selection={activeSelection}
            totals={totals}
            locale={locale}
            format={format}
            onChange={setSelection}
          />

          <div className="grid gap-2">
            {!clientSecret && (
              <Button
                type="submit"
                form={formId}
                className="justify-self-start"
                disabled={!quote.ok || isInitiating}
              >
                {isInitiating ? t('processing') : t('goToPayment')}
              </Button>
            )}
            {error && <Alert type="error">{error}</Alert>}
          </div>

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
        <OrderSummary
          className="lg:sticky lg:top-24"
          shippingCost={shippingCost?.ok ? shippingCost.value : undefined}
        />
      </Container>
    </Section>
  );
};

export { Checkout };
