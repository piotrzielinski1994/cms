'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEcommerce } from '@payloadcms/plugin-ecommerce/client/react';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useId, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Alert } from '@/components/basic/alert/alert';
import { Button } from '@/components/basic/button/button';
import { Container } from '@/components/basic/container/container';
import Form from '@/components/basic/form/root/form';
import { TextInputContainer } from '@/components/basic/form/text-input/text-input.container';
import { Section } from '@/components/basic/section/section';
import { Link, useRouter } from '@/config/next.routing.config';
import { useShopPaths } from '@/features/shop/shop-paths.context';

type AuthFormProps = {
  mode: 'login' | 'createAccount';
};

const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
});

const createAccountSchema = loginSchema
  .extend({
    name: z.string().trim().min(1),
    password: z.string().min(8),
    passwordConfirm: z.string().min(8),
  })
  .refine((it) => it.password === it.passwordConfirm, { path: ['passwordConfirm'] });

type AuthValues = z.infer<typeof createAccountSchema>;

const postJson = (url: string, body: unknown) => {
  return fetch(url, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
};

const toSafeRedirect = (value: string | null, fallback: string) => {
  return value?.startsWith('/') && !value.startsWith('//') ? value : fallback;
};

const AuthForm = ({ mode }: AuthFormProps) => {
  const t = useTranslations('frontend.auth');
  const id = useId();
  const router = useRouter();
  const searchParams = useSearchParams();
  const shopPaths = useShopPaths();
  const { onLogin } = useEcommerce();
  const [error, setError] = useState<string>();
  const isCreate = mode === 'createAccount';
  const form = useForm<AuthValues>({
    resolver: zodResolver(
      (isCreate ? createAccountSchema : loginSchema) as typeof createAccountSchema,
    ),
  });
  const redirect = toSafeRedirect(searchParams.get('redirect'), shopPaths.products);

  const onSubmit = async (values: AuthValues) => {
    setError(undefined);
    if (isCreate) {
      const created = await postJson('/api/users', {
        name: values.name,
        email: values.email,
        password: values.password,
      });
      if (!created.ok) {
        setError(t('createError'));
        return;
      }
    }
    const response = await postJson('/api/users/login', {
      email: values.email,
      password: values.password,
    });
    if (!response.ok) {
      setError(t('loginError'));
      return;
    }
    await onLogin();
    router.push(redirect);
    router.refresh();
  };

  const field = (name: keyof AuthValues, type: string, autoComplete: string) => (
    <TextInputContainer
      id={`${id}__${name}`}
      name={name}
      type={type}
      autoComplete={autoComplete}
      label={t(name)}
      control={form.control}
    />
  );

  return (
    <Section>
      <Container className="grid gap-4 max-w-md">
        <h1 className="text-3xl font-semibold">{t(mode)}</h1>
        {error && <Alert type="error">{error}</Alert>}
        <Form.Root noValidate onSubmit={form.handleSubmit(onSubmit)} className="grid gap-2">
          {isCreate && field('name', 'text', 'name')}
          {field('email', 'email', 'email')}
          {field('password', 'password', isCreate ? 'new-password' : 'current-password')}
          {isCreate && field('passwordConfirm', 'password', 'new-password')}
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {t(mode)}
          </Button>
        </Form.Root>
        <p>
          {isCreate ? t('haveAccount') : t('noAccount')}{' '}
          <Link
            className="underline"
            href={`${shopPaths[isCreate ? 'login' : 'create-account']}?redirect=${encodeURIComponent(redirect)}`}
          >
            {isCreate ? t('login') : t('createAccount')}
          </Link>
        </p>
      </Container>
    </Section>
  );
};

export { AuthForm };
