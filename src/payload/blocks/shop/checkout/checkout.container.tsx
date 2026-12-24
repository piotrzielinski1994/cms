import { getLocale } from 'next-intl/server';
import { Checkout } from '@/features/checkout/components/checkout/checkout';
import { toDeliveryMethods } from '@/features/shipping/utils/methods';
import { getCachedGlobal } from '@/payload/utils/globals';

const CheckoutBlockContainer = async () => {
  const locale = await getLocale();
  const shipping = await getCachedGlobal('shipping', locale, 0)();
  return <Checkout methods={toDeliveryMethods(shipping)} />;
};

export { CheckoutBlockContainer };
