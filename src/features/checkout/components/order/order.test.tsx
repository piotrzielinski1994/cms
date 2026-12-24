import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { Order as OrderDoc } from '@/payload.types';
import { resolveServerComponent, withProviders } from '@/utils/tests';
import { Order } from './order';

vi.mock('@/features/shop/shop-paths.queries', async () => {
  const { toShopPaths } = await import('@/features/shop/shop-paths.config');
  return { getShopPaths: async () => toShopPaths({}) };
});

vi.mock('next-intl/server', async () => {
  const { createFormatter, createTranslator } = await import('next-intl');
  const { translations } = await import('@/config/store/locales.config');
  return {
    getTranslations: async ({ locale, namespace }: { locale: 'en' | 'pl'; namespace: string }) =>
      createTranslator({ locale, messages: translations[locale], namespace: namespace as never }),
    getFormatter: async ({ locale }: { locale: 'en' | 'pl' }) =>
      createFormatter({ locale, timeZone: 'UTC' }),
  };
});

const norm = (text: string | null | undefined) => (text ?? '').replace(/\s+/g, ' ').trim();

const baseOrder = {
  id: 'order-1',
  createdAt: '2026-12-24T10:00:00.000Z',
  updatedAt: '2026-12-24T10:00:00.000Z',
  status: 'processing',
  currency: 'PLN',
  amount: 21297,
  items: [],
} as unknown as OrderDoc;

const courierShipping = {
  method: 'inpost.courier',
  carrier: 'inpost',
  label: 'InPost courier',
  cost: 0,
};

const renderOrder = async (order: OrderDoc) => {
  const Resolved = await resolveServerComponent(Order, { order, locale: 'en' });
  return render(withProviders(<Resolved />));
};

describe('Order', () => {
  // TC-022 -> AC-015
  it('should show a Delivery section with the method, point and cost if the order has locker shipping', async () => {
    await renderOrder({
      ...baseOrder,
      shipping: {
        method: 'inpost.locker',
        carrier: 'inpost',
        label: 'InPost Paczkomat 24/7',
        cost: 1299,
        point: { id: 'KRA010', name: 'KRA010', address: 'ul. Przykladowa 1, 30-001 Krakow' },
      },
    } as OrderDoc);

    const heading = screen.getByRole('heading', { name: 'Delivery' });
    const section = norm(
      heading.closest('section')?.textContent ?? heading.parentElement?.textContent,
    );
    expect(section).toContain('InPost Paczkomat 24/7');
    expect(section).toContain('KRA010');
    expect(section).toContain('ul. Przykladowa 1, 30-001 Krakow');
    expect(section).toContain('PLN 12.99');
  });

  // TC-023 -> AC-015
  it('should show no Delivery section if the order has no shipping data', async () => {
    const { unmount } = await renderOrder(baseOrder);
    expect(screen.getByRole('heading', { name: 'Thank you for your order!' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Delivery' })).toBeNull();
    unmount();

    await renderOrder({ ...baseOrder, shipping: courierShipping } as OrderDoc);
    expect(screen.getByRole('heading', { name: 'Delivery' })).toBeInTheDocument();
  });
});
