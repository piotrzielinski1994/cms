import { getLocale } from 'next-intl/server';
import { OrderNotFound } from '@/features/checkout/components/order/order';

const OrderBlockContainer = async () => {
  const locale = await getLocale();
  return <OrderNotFound locale={locale} />;
};

export { OrderBlockContainer };
