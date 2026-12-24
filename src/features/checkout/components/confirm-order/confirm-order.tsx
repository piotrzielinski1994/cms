'use client';

import { useCart, usePayments } from '@payloadcms/plugin-ecommerce/client/react';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';
import { Alert } from '@/components/basic/alert/alert';
import { ButtonLink } from '@/components/basic/button/button';
import { Container } from '@/components/basic/container/container';
import { Section } from '@/components/basic/section/section';
import { useRouter } from '@/config/next.routing.config';
import { useShopPaths } from '@/features/shop/shop-paths.context';
import { toOrderPath } from '../payment-form/payment-form';

const ConfirmOrder = () => {
  const t = useTranslations('frontend.checkout');
  const searchParams = useSearchParams();
  const router = useRouter();
  const shopPaths = useShopPaths();
  const { cart, clearCart } = useCart();
  const { confirmOrder } = usePayments();
  const isConfirming = useRef(false);
  const [error, setError] = useState<string>();

  const paymentIntentID = searchParams.get('payment_intent');
  const email = searchParams.get('email') ?? '';
  const isFailed = searchParams.get('redirect_status') === 'failed';

  useEffect(() => {
    if (!paymentIntentID) {
      router.replace(shopPaths.checkout);
      return;
    }
    if (isFailed || !cart?.items?.length || isConfirming.current) return;
    isConfirming.current = true;
    confirmOrder('stripe', { additionalData: { paymentIntentID, customerEmail: email } })
      .then(async (result) => {
        await clearCart();
        router.replace(
          toOrderPath(shopPaths.order, result as { orderID?: string; accessToken?: string }, email),
        );
      })
      .catch((err: unknown) => {
        setError(t('errors.confirm', { message: err instanceof Error ? err.message : '' }));
      });
  }, [cart, clearCart, confirmOrder, email, isFailed, paymentIntentID, router, shopPaths, t]);

  return (
    <Section>
      <Container className="grid gap-4 justify-items-start">
        {isFailed || error ? (
          <>
            <Alert type="error">{error ?? t('errors.initiate')}</Alert>
            <ButtonLink href={shopPaths.checkout}>{t('title')}</ButtonLink>
          </>
        ) : (
          <p role="status">{t('confirming')}</p>
        )}
      </Container>
    </Section>
  );
};

export { ConfirmOrder };
