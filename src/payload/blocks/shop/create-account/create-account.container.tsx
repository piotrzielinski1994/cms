import { Suspense } from 'react';
import { AuthForm } from '@/features/account/components/auth-form/auth-form';

const CreateAccountBlockContainer = () => {
  return (
    <Suspense>
      <AuthForm mode="createAccount" />
    </Suspense>
  );
};

export { CreateAccountBlockContainer };
