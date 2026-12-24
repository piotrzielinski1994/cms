import { Suspense } from 'react';
import { AuthForm } from '@/features/account/components/auth-form/auth-form';

const LoginBlockContainer = () => {
  return (
    <Suspense>
      <AuthForm mode="login" />
    </Suspense>
  );
};

export { LoginBlockContainer };
