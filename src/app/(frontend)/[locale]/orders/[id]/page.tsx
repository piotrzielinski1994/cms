import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Container } from '@/components/basic/container/container';
import { Section } from '@/components/basic/section/section';
import { Order } from '@/features/checkout/components/order/order';
import { queryOrder } from '@/features/checkout/orders.queries';
import type { LocalizedRoute } from '@/utils/nextjs/types';

type OrderPageProps = LocalizedRoute<{ id: string }> & {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const metadata: Metadata = { robots: { index: false } };

const OrderPage = async ({ params, searchParams }: OrderPageProps) => {
  const [{ id, locale }, { accessToken }] = await Promise.all([params, searchParams]);
  const order = await queryOrder({
    id,
    locale,
    accessToken: typeof accessToken === 'string' ? accessToken : undefined,
  });

  if (!order) {
    const t = await getTranslations({ locale, namespace: 'frontend.order' });
    return (
      <Section>
        <Container>
          <p>{t('notFound')}</p>
        </Container>
      </Section>
    );
  }

  return <Order order={order} locale={locale} />;
};

export { metadata };
export default OrderPage;
