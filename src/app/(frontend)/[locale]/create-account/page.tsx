import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Suspense } from 'react';
import { AuthForm } from '@/features/account/components/auth-form/auth-form';
import { toPageMetadata } from '@/utils/nextjs/metadata';
import type { LocalizedRoute } from '@/utils/nextjs/types';

const generateMetadata = async ({ params }: LocalizedRoute): Promise<Metadata> => {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'frontend.auth' });
  return { ...toPageMetadata({ title: t('createAccount') }), robots: { index: false } };
};

const Page = () => {
  return (
    <Suspense>
      <AuthForm mode="createAccount" />
    </Suspense>
  );
};

export { generateMetadata };
export default Page;
