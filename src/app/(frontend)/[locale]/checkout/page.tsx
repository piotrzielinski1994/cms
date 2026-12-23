import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Checkout } from '@/features/checkout/components/checkout/checkout';
import { toPageMetadata } from '@/utils/nextjs/metadata';
import type { LocalizedRoute } from '@/utils/nextjs/types';

const generateMetadata = async ({ params }: LocalizedRoute): Promise<Metadata> => {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'frontend.checkout' });
  return { ...toPageMetadata({ title: t('title') }), robots: { index: false } };
};

const CheckoutPage = () => {
  return <Checkout />;
};

export { generateMetadata };
export default CheckoutPage;
