import type { Locale } from 'next-intl';
import { getFormatter, getTranslations } from 'next-intl/server';
import { ButtonLink } from '@/components/basic/button/button';
import { Container } from '@/components/basic/container/container';
import { Section } from '@/components/basic/section/section';
import { getShopPaths } from '@/features/shop/shop-paths.queries';
import type { Order as OrderDoc, Product, Variant, VariantOption } from '@/payload.types';

type OrderProps = {
  order: OrderDoc;
  locale: Locale;
};

const asObject = <T,>(value: unknown) =>
  value && typeof value === 'object' ? (value as T) : undefined;

const Order = async ({ order, locale }: OrderProps) => {
  const t = await getTranslations({ locale, namespace: 'frontend.order' });
  const format = await getFormatter({ locale });
  const shopPaths = await getShopPaths(locale);
  const money = (amount?: number | null) =>
    typeof amount === 'number' && order.currency
      ? format.number(amount / 100, { style: 'currency', currency: order.currency })
      : '';
  const address = order.shippingAddress;
  const countryName = address?.country
    ? new Intl.DisplayNames([locale], { type: 'region' }).of(address.country)
    : undefined;

  return (
    <Section>
      <Container className="grid gap-6 max-w-3xl">
        <h1 className="text-3xl font-semibold">{t('title')}</h1>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
          <dt className="font-semibold">{t('number')}</dt>
          <dd>{order.id}</dd>
          <dt className="font-semibold">{t('date')}</dt>
          <dd>
            {format.dateTime(new Date(order.createdAt), { dateStyle: 'long', timeStyle: 'short' })}
          </dd>
          <dt className="font-semibold">{t('status')}</dt>
          <dd>{order.status ? t(`statuses.${order.status}`) : '-'}</dd>
        </dl>
        <section className="grid gap-2">
          <h2 className="text-2xl font-semibold">{t('items')}</h2>
          <ul className="grid gap-2">
            {(order.items ?? []).map((item) => {
              const product = asObject<Product>(item.product);
              const variant = asObject<Variant>(item.variant);
              const options = (variant?.options ?? [])
                .map((it) => asObject<VariantOption>(it)?.label)
                .filter(Boolean)
                .join(' / ');
              return (
                <li key={item.id} className="flex justify-between gap-4">
                  <span>
                    {product?.title ?? '-'}
                    {options && <span className="text-foreground/70"> ({options})</span>}
                  </span>
                  <span>x {item.quantity}</span>
                </li>
              );
            })}
          </ul>
          <p className="flex justify-between border-t border-foreground/20 pt-2 text-xl font-semibold">
            <span>{t('total')}</span>
            <span>{money(order.amount)}</span>
          </p>
        </section>
        {order.shipping?.method && (
          <section className="grid gap-2">
            <h2 className="text-2xl font-semibold">{t('delivery')}</h2>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
              <dt className="font-semibold">{t('deliveryMethod')}</dt>
              <dd>{order.shipping.label}</dd>
              {order.shipping.point?.id && (
                <>
                  <dt className="font-semibold">{t('deliveryPoint')}</dt>
                  <dd>
                    <span className="block">{order.shipping.point.name}</span>
                    <span className="block">{order.shipping.point.address}</span>
                  </dd>
                </>
              )}
              <dt className="font-semibold">{t('deliveryCost')}</dt>
              <dd>{order.shipping.cost === 0 ? t('free') : money(order.shipping.cost)}</dd>
            </dl>
          </section>
        )}
        {address && (
          <section className="grid gap-2">
            <h2 className="text-2xl font-semibold">{t('shippingAddress')}</h2>
            <address className="not-italic">
              {[
                [address.firstName, address.lastName].filter(Boolean).join(' '),
                address.addressLine1,
                address.addressLine2,
                [address.postalCode, address.city].filter(Boolean).join(' '),
                countryName,
                address.phone,
              ]
                .filter(Boolean)
                .map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
            </address>
          </section>
        )}
        <ButtonLink href={shopPaths.products} className="justify-self-start">
          {t('continueShopping')}
        </ButtonLink>
      </Container>
    </Section>
  );
};

const OrderNotFound = async ({ locale }: Pick<OrderProps, 'locale'>) => {
  const t = await getTranslations({ locale, namespace: 'frontend.order' });
  return (
    <Section>
      <Container>
        <p>{t('notFound')}</p>
      </Container>
    </Section>
  );
};

export { Order, OrderNotFound };
