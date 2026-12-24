import { Suspense } from 'react';
import { ConfirmOrder } from '@/features/checkout/components/confirm-order/confirm-order';

const ConfirmOrderBlockContainer = () => {
  return (
    <Suspense>
      <ConfirmOrder />
    </Suspense>
  );
};

export { ConfirmOrderBlockContainer };
