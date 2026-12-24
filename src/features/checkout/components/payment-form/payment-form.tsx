'use client';

import { useCart, usePayments } from '@payloadcms/plugin-ecommerce/client/react';
import { PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js';
import { useLocale, useTranslations } from 'next-intl';
import { type FormEvent, useState } from 'react';
import { Alert } from '@/components/basic/alert/alert';
import { Button } from '@/components/basic/button/button';
import { useRouter } from '@/config/next.routing.config';
import { defaultContentLocale } from '@/config/store/locales.config';
import { useShopPaths } from '@/features/shop/shop-paths.context';
import { joinPath } from '@/utils/url';
import type { AddressFormValues } from '../address-form/address-form';

type PaymentFormProps = {
  address: AddressFormValues;
  onProcessing: (isProcessing: boolean) => void;
};

type ConfirmResult = { orderID?: string; accessToken?: string };

const toOrderPath = (orderPath: string, result: ConfirmResult, email: string) => {
  const query = new URLSearchParams({ email });
  if (result.accessToken) query.set('accessToken', result.accessToken);
  return `${joinPath(orderPath, result.orderID ?? '')}?${query.toString()}`;
};

const PaymentForm = ({ address, onProcessing }: PaymentFormProps) => {
  const t = useTranslations('frontend.checkout');
  const locale = useLocale();
  const stripe = useStripe();
  const elements = useElements();
  const router = useRouter();
  const shopPaths = useShopPaths();
  const { clearCart } = useCart();
  const { confirmOrder } = usePayments();
  const [error, setError] = useState<string>();
  const [isLoading, setIsLoading] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setIsLoading(true);
    setError(undefined);
    onProcessing(true);

    const localePrefix = locale === defaultContentLocale ? '' : `/${locale}`;
    const returnUrl = new URL(
      `${localePrefix}${shopPaths['confirm-order']}`,
      window.location.origin,
    );
    returnUrl.searchParams.set('email', address.email);

    const { error: stripeError, paymentIntent } = await stripe.confirmPayment({
      elements,
      redirect: 'if_required',
      confirmParams: {
        return_url: returnUrl.toString(),
        payment_method_data: {
          billing_details: {
            email: address.email,
            name: `${address.firstName} ${address.lastName}`,
            phone: address.phone || undefined,
            address: {
              line1: address.addressLine1,
              line2: address.addressLine2 || undefined,
              city: address.city,
              postal_code: address.postalCode,
              country: address.country,
            },
          },
        },
      },
    });

    if (stripeError || paymentIntent?.status !== 'succeeded') {
      setError(stripeError?.message ?? t('errors.initiate'));
      setIsLoading(false);
      onProcessing(false);
      return;
    }

    try {
      const result = (await confirmOrder('stripe', {
        additionalData: { paymentIntentID: paymentIntent.id, customerEmail: address.email },
      })) as ConfirmResult;
      await clearCart();
      router.push(toOrderPath(shopPaths.order, result, address.email));
    } catch (err) {
      setError(t('errors.confirm', { message: err instanceof Error ? err.message : '' }));
      setIsLoading(false);
      onProcessing(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="grid gap-4">
      {error && <Alert type="error">{error}</Alert>}
      <PaymentElement />
      <Button type="submit" disabled={!stripe || isLoading} className="justify-self-start">
        {isLoading ? t('processing') : t('payNow')}
      </Button>
    </form>
  );
};

export { PaymentForm, toOrderPath };
