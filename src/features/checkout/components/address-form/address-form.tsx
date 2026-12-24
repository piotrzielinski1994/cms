'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { defaultCountries } from '@payloadcms/plugin-ecommerce/client/react';
import { useLocale, useTranslations } from 'next-intl';
import { type ComponentProps, useId, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import Form from '@/components/basic/form/root/form';
import { SelectContainer } from '@/components/basic/form/select/select.container';
import { TextInputContainer } from '@/components/basic/form/text-input/text-input.container';
import { cn } from '@/utils/tailwind';

const addressSchema = z.object({
  email: z.email(),
  firstName: z.string().trim().min(1),
  lastName: z.string().trim().min(1),
  addressLine1: z.string().trim().min(1),
  addressLine2: z.string().trim().optional(),
  city: z.string().trim().min(1),
  postalCode: z.string().trim().min(1),
  country: z.string().length(2),
  phone: z.string().trim().optional(),
});

type AddressFormValues = z.infer<typeof addressSchema>;

type AddressFormProps = Omit<ComponentProps<typeof Form.Root>, 'onSubmit'> & {
  defaultValues?: Partial<AddressFormValues>;
  disabled?: boolean;
  isEmailLocked?: boolean;
  onSubmit: (values: AddressFormValues) => void;
  submitSlot?: React.ReactNode;
};

const AddressForm = (props: AddressFormProps) => {
  const { defaultValues, disabled, isEmailLocked, onSubmit, submitSlot, className, ...rest } =
    props;
  const t = useTranslations('frontend');
  const locale = useLocale();
  const id = useId();
  const form = useForm<AddressFormValues>({
    resolver: zodResolver(addressSchema),
    values: { country: 'PL', ...defaultValues } as AddressFormValues,
    resetOptions: { keepDirtyValues: true },
  });
  const countries = useMemo(() => {
    const names = new Intl.DisplayNames([locale], { type: 'region' });
    return defaultCountries
      .map((it) => ({ value: it.value, label: names.of(it.value) ?? it.label }))
      .sort((a, b) => a.label.localeCompare(b.label, locale));
  }, [locale]);

  const field = (name: keyof AddressFormValues, autoComplete: string, type = 'text') => (
    <TextInputContainer
      id={`${id}__${name}`}
      name={name}
      type={type}
      autoComplete={autoComplete}
      label={name === 'email' ? t('auth.email') : t(`checkout.${name}`)}
      disabled={disabled || (name === 'email' && isEmailLocked)}
      control={form.control}
    />
  );

  return (
    <Form.Root
      {...rest}
      noValidate
      onSubmit={form.handleSubmit(onSubmit)}
      className={cn('grid gap-2 sm:grid-cols-2', className)}
    >
      <div className="sm:col-span-2">{field('email', 'email', 'email')}</div>
      {field('firstName', 'given-name')}
      {field('lastName', 'family-name')}
      <div className="sm:col-span-2">{field('addressLine1', 'address-line1')}</div>
      <div className="sm:col-span-2">{field('addressLine2', 'address-line2')}</div>
      {field('postalCode', 'postal-code')}
      {field('city', 'address-level2')}
      <SelectContainer
        id={`${id}__country`}
        name="country"
        autoComplete="country"
        label={t('checkout.country')}
        options={countries}
        disabled={disabled}
        control={form.control}
      />
      {field('phone', 'tel', 'tel')}
      {submitSlot && <div className="sm:col-span-2">{submitSlot}</div>}
    </Form.Root>
  );
};

export { AddressForm, type AddressFormValues };
