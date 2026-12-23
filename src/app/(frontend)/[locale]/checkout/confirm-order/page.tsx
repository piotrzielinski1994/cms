import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ConfirmOrder } from '@/features/checkout/components/confirm-order/confirm-order';

const metadata: Metadata = { robots: { index: false } };

const ConfirmOrderPage = () => {
  return (
    <Suspense>
      <ConfirmOrder />
    </Suspense>
  );
};

export { metadata };
export default ConfirmOrderPage;
