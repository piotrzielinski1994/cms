import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, type Mock, vi } from 'vitest';
import type { DeliveryMethod } from '@/features/shipping/model/shipping';
import { pl } from '@/payload/locale/pl';

const state = vi.hoisted(() => ({
  currency: 'PLN' as 'PLN' | 'USD',
  cart: undefined as unknown,
  token: 'geowidget-token' as string | undefined,
  initiatePayment: (() => Promise.resolve({})) as (...args: unknown[]) => Promise<unknown>,
}));

vi.mock('@payloadcms/plugin-ecommerce/client/react', () => ({
  defaultCountries: [{ label: 'Poland', value: 'PL' }],
  useCart: () => ({ cart: state.cart, clearCart: async () => undefined }),
  useCurrency: () => ({
    currency: { code: state.currency, decimals: 2, label: state.currency, symbol: '' },
    // pl-PL formatting so amounts read as in the task test cases ("12,99 zł")
    formatCurrency: (value: number | null | undefined) =>
      typeof value === 'number'
        ? new Intl.NumberFormat('pl-PL', { style: 'currency', currency: state.currency }).format(
            value / 100,
          )
        : '',
    setCurrency: () => undefined,
    supportedCurrencies: [],
  }),
  useEcommerce: () => ({ user: null, onLogout: () => undefined }),
  usePayments: () => ({
    initiatePayment: (...args: unknown[]) => state.initiatePayment(...args),
    confirmOrder: async () => ({}),
  }),
}));

vi.mock('@/config/env.client.config', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/config/env.client.config')>();
  return {
    clientEnv: {
      ...actual.clientEnv,
      stripe: { publishableKey: 'pk_test_123' },
      get inpost() {
        return { env: 'sandbox' as const, geowidgetToken: state.token };
      },
    },
  };
});

vi.mock('@stripe/stripe-js', () => ({ loadStripe: () => Promise.resolve({}) }));

vi.mock('@stripe/react-stripe-js', () => ({
  Elements: ({ children }: { children: ReactNode }) => children,
  PaymentElement: () => null,
  useStripe: () => null,
  useElements: () => null,
}));

type CheckoutComponent = typeof import('./checkout').Checkout;
type WithProviders = typeof import('@/utils/tests').withProviders;

let Checkout: CheckoutComponent;
let withProviders: WithProviders;
let initiatePayment: Mock;
let user: UserEvent;

const locker: DeliveryMethod = {
  id: 'inpost.locker',
  carrier: 'inpost',
  kind: 'point',
  label: 'InPost Paczkomat 24/7',
  rate: { type: 'fixed', amount: { PLN: 1299, USD: 399 } },
};

const courier: DeliveryMethod = {
  id: 'inpost.courier',
  carrier: 'inpost',
  kind: 'address',
  label: 'InPost courier',
  rate: {
    type: 'freeAbove',
    amount: { PLN: 1699, USD: 499 },
    threshold: { PLN: 20000, USD: 5000 },
  },
};

const cartOf = (quantity: number, currency = 'PLN') => ({
  id: 'cart-1',
  currency,
  subtotal: 9999 * quantity,
  items: [
    {
      id: 'item-1',
      quantity,
      product: {
        id: 'product-1',
        title: 'Product A',
        priceInPLN: 9999,
        priceInUSD: 9999,
        gallery: [],
      },
    },
  ],
});

const courierDisabledGlobal = {
  methods: [
    {
      id: 'row-locker',
      method: 'inpost.locker',
      enabled: true,
      label: 'InPost Paczkomat 24/7',
      rate: [{ id: 'rate-locker', blockType: 'fixed', priceInPLNEnabled: true, priceInPLN: 1299 }],
    },
    {
      id: 'row-courier',
      method: 'inpost.courier',
      enabled: false,
      label: 'InPost courier',
      rate: [{ id: 'rate-courier', blockType: 'fixed', priceInPLNEnabled: true, priceInPLN: 1699 }],
    },
  ],
};

const renderCheckout = (
  methods: DeliveryMethod[] = [locker, courier],
  locale: 'en' | 'pl' = 'en',
) => {
  const ui = () => withProviders(<Checkout methods={methods} />, { locale });
  const result = render(ui());
  return { ...result, rerenderCheckout: () => result.rerender(ui()) };
};

const norm = (text: string | null | undefined) => (text ?? '').replace(/\s+/g, ' ').trim();
const pageText = () => norm(document.body.textContent);
const radio = (name: RegExp) => screen.getByRole('radio', { name });
const goToPayment = (name = 'Go to payment') => screen.getByRole('button', { name });
const paymentHeading = () => screen.queryByRole('heading', { name: 'Payment' });

const deliveryRegion = () => {
  const radios = screen.getAllByRole('radio');
  let el = radios[0].parentElement;
  while (el && !radios.every((it) => el?.contains(it))) el = el.parentElement;
  return el as HTMLElement;
};

const summaryAmount = (label: string) => {
  const summary = screen.getByRole('heading', { name: 'Order summary' })
    .parentElement as HTMLElement;
  const labels = [...summary.querySelectorAll('*')].filter(
    (it) => it.children.length === 0 && norm(it.textContent) === label,
  );
  expect(labels, label).toHaveLength(1);
  let el: Element | null = labels[0];
  while (el && el !== summary) {
    if (el.nextElementSibling) return norm(el.nextElementSibling.textContent);
    el = el.parentElement;
  }
  return undefined;
};

const geowidget = () => document.querySelector('inpost-geowidget');
const geowidgetScript = () => document.querySelector('script[src*="inpost-geowidget.js"]');

const loadMap = async () => {
  await waitFor(() => expect(geowidgetScript()).not.toBeNull());
  act(() => {
    geowidgetScript()?.dispatchEvent(new Event('load'));
  });
  await waitFor(() => expect(geowidget()).not.toBeNull());
};

const pickPoint = (name = 'KRA010') => {
  act(() => {
    document.dispatchEvent(
      new CustomEvent('onpoint', {
        detail: { name, address: { line1: 'ul. Przykladowa 1', line2: '30-001 Krakow' } },
      }),
    );
  });
};

const fillAddress = async () => {
  await user.type(screen.getByLabelText('Email'), 'jan@example.com');
  await user.type(screen.getByLabelText('First name'), 'Jan');
  await user.type(screen.getByLabelText('Last name'), 'Kowalski');
  await user.type(screen.getByLabelText('Street and number'), 'ul. Testowa 1');
  await user.type(screen.getByLabelText('Postal code'), '30-001');
  await user.type(screen.getByLabelText('City'), 'Krakow');
};

const openPayment = async () => {
  await fillAddress();
  await user.click(goToPayment());
  expect(await screen.findByRole('heading', { name: 'Payment' })).toBeInTheDocument();
};

const expectPaymentReset = async () => {
  await waitFor(() => expect(paymentHeading()).toBeNull());
  expect(goToPayment()).toBeInTheDocument();
};

describe('Checkout delivery', () => {
  beforeEach(async () => {
    for (const el of document.head.querySelectorAll('script, link')) el.remove();
    state.currency = 'PLN';
    state.cart = cartOf(2);
    state.token = 'geowidget-token';
    initiatePayment = vi.fn(async () => ({ clientSecret: 'cs_1' }));
    state.initiatePayment = initiatePayment;
    user = userEvent.setup();
    vi.resetModules();
    ({ Checkout } = await import('./checkout'));
    ({ withProviders } = await import('@/utils/tests'));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  // TC-001 -> AC-001
  it('should list every visible method with its label and cost and select the first if the cart is not empty', () => {
    renderCheckout();
    expect(screen.getByRole('heading', { name: 'Delivery' })).toBeInTheDocument();
    expect(screen.getAllByRole('radio')).toHaveLength(2);
    expect(radio(/InPost Paczkomat 24\/7/)).toBeChecked();
    expect(radio(/InPost courier/)).not.toBeChecked();
    const text = norm(deliveryRegion().textContent);
    expect(text).toContain('12,99 zł');
    expect(text).toContain('16,99 zł');
  });

  // AC-001
  it('should show Free if the method cost is 0', async () => {
    state.cart = cartOf(3);
    renderCheckout();
    await user.click(radio(/InPost courier/));
    expect(norm(deliveryRegion().textContent)).toContain('Free');
    expect(summaryAmount('Shipping')).toBe('Free');
  });

  // TC-003 -> AC-002
  it('should hide a method if it has no price for the cart currency', () => {
    state.currency = 'USD';
    state.cart = cartOf(2, 'USD');
    renderCheckout([{ ...locker, rate: { type: 'fixed', amount: { PLN: 1299 } } }, courier]);
    expect(screen.getAllByRole('radio')).toHaveLength(1);
    expect(radio(/InPost courier/)).toBeChecked();
    expect(screen.queryByRole('radio', { name: /InPost Paczkomat/ })).toBeNull();
  });

  // TC-004 -> AC-002
  it('should hide the locker and keep the courier selectable if the Geowidget token is empty', async () => {
    state.token = '';
    renderCheckout();
    expect(screen.queryByRole('radio', { name: /InPost Paczkomat/ })).toBeNull();
    await user.click(radio(/InPost courier/));
    expect(radio(/InPost courier/)).toBeChecked();
    expect(goToPayment()).toBeEnabled();
  });

  // TC-005 -> AC-003
  it('should show an error alert and disable Go to payment if no method is visible', () => {
    renderCheckout([]);
    const alert = screen
      .getByText('No delivery method is available for this order.')
      .closest('[role="alert"]');
    expect(alert).not.toBeNull();
    expect(goToPayment()).toBeDisabled();
  });

  // TC-006 -> AC-004
  it('should show the Geowidget map in the site language and disable Go to payment if a point method has no point', async () => {
    renderCheckout([locker, courier], 'pl');
    await loadMap();
    expect(geowidget()).toHaveAttribute('language', 'pl');
    expect(goToPayment(pl.frontend.checkout.goToPayment)).toBeDisabled();
  });

  // TC-009 -> AC-005
  it('should show the picked point with a Change button and enable Go to payment if a point is picked', async () => {
    renderCheckout();
    await loadMap();
    pickPoint();
    await waitFor(() => expect(geowidget()).toBeNull());
    expect(pageText()).toContain('KRA010');
    expect(pageText()).toContain('ul. Przykladowa 1');
    expect(pageText()).toContain('30-001 Krakow');
    expect(screen.getByRole('button', { name: 'Change' })).toBeInTheDocument();
    expect(goToPayment()).toBeEnabled();
  });

  // AC-005
  it('should open the map again and keep the shown point if Change is clicked', async () => {
    renderCheckout();
    await loadMap();
    pickPoint();
    await user.click(await screen.findByRole('button', { name: 'Change' }));
    await loadMap();
    expect(pageText()).toContain('KRA010');
  });

  // TC-011 -> AC-007
  it('should show a map error, keep other methods selectable and keep Go to payment disabled if the Geowidget script fails', async () => {
    renderCheckout();
    await waitFor(() => expect(geowidgetScript()).not.toBeNull());
    act(() => {
      geowidgetScript()?.dispatchEvent(new Event('error'));
    });
    expect(
      await screen.findByText('The pickup point map could not be loaded.'),
    ).toBeInTheDocument();
    expect(goToPayment()).toBeDisabled();
    await user.click(radio(/InPost courier/));
    expect(radio(/InPost courier/)).toBeChecked();
  });

  // TC-012 -> AC-008
  it('should clear the chosen point if the customer switches to another method and back', async () => {
    renderCheckout();
    await loadMap();
    pickPoint();
    await screen.findByRole('button', { name: 'Change' });
    await user.click(radio(/InPost courier/));
    expect(goToPayment()).toBeEnabled();
    await user.click(radio(/InPost Paczkomat/));
    await loadMap();
    expect(pageText()).not.toContain('KRA010');
    expect(goToPayment()).toBeDisabled();
  });

  // TC-013 -> AC-009
  it('should show Subtotal, Shipping and Total rows that follow the selected method', async () => {
    renderCheckout();
    expect(summaryAmount('Shipping')).toBe('12,99 zł');
    await user.click(radio(/InPost courier/));
    expect(summaryAmount('Subtotal')).toBe('199,98 zł');
    expect(summaryAmount('Shipping')).toBe('16,99 zł');
    expect(summaryAmount('Total')).toBe('216,97 zł');
  });

  // AC-009
  it('should recalculate Subtotal, Shipping and Total if the currency or the cart changes', () => {
    const { rerenderCheckout } = renderCheckout();
    state.cart = cartOf(3);
    rerenderCheckout();
    expect(summaryAmount('Subtotal')).toBe('299,97 zł');
    expect(summaryAmount('Total')).toBe('312,96 zł');
    state.currency = 'USD';
    state.cart = cartOf(1, 'USD');
    rerenderCheckout();
    expect(summaryAmount('Shipping')).toContain('3,99');
    expect(summaryAmount('Total')).toContain('103,98');
  });

  // AC-009
  it('should show - as Shipping and Total equal to Subtotal if no method is selected', () => {
    renderCheckout([]);
    expect(summaryAmount('Subtotal')).toBe('199,98 zł');
    expect(summaryAmount('Shipping')).toBe('-');
    expect(summaryAmount('Total')).toBe('199,98 zł');
  });

  // TC-016 -> AC-011
  it('should remove the payment step if the delivery method changes', async () => {
    renderCheckout();
    await user.click(radio(/InPost courier/));
    await openPayment();
    await user.click(radio(/InPost Paczkomat/));
    await expectPaymentReset();
  });

  // TC-016 -> AC-011
  it('should remove the payment step if the pickup point changes', async () => {
    renderCheckout();
    await loadMap();
    pickPoint('KRA010');
    await openPayment();
    await user.click(screen.getByRole('button', { name: 'Change' }));
    await loadMap();
    pickPoint('KRA020');
    await expectPaymentReset();
  });

  // TC-016 -> AC-011
  it('should remove the payment step if the currency changes', async () => {
    const { rerenderCheckout } = renderCheckout();
    await user.click(radio(/InPost courier/));
    await openPayment();
    state.currency = 'USD';
    state.cart = cartOf(2, 'USD');
    rerenderCheckout();
    await expectPaymentReset();
  });

  // TC-016 -> AC-011
  it('should remove the payment step if the cart quantity changes', async () => {
    const { rerenderCheckout } = renderCheckout();
    await user.click(radio(/InPost courier/));
    await openPayment();
    state.cart = cartOf(3);
    rerenderCheckout();
    await expectPaymentReset();
  });

  // AC-012
  it('should send the selected method and point in additionalData if Go to payment is clicked', async () => {
    renderCheckout();
    await loadMap();
    pickPoint();
    await openPayment();
    expect(initiatePayment).toHaveBeenCalledWith(
      'stripe',
      expect.objectContaining({
        additionalData: expect.objectContaining({
          shipping: { methodId: 'inpost.locker', point: expect.objectContaining({ id: 'KRA010' }) },
        }),
      }),
    );
  });

  // TC-019 -> AC-013
  it('should show the no longer available alert and no payment step if the server rejects the delivery', async () => {
    initiatePayment.mockRejectedValue(new Error('Error initiating payment.'));
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) =>
        String(input).includes('/api/globals/shipping')
          ? new Response(JSON.stringify(courierDisabledGlobal), {
              status: 200,
              headers: { 'Content-Type': 'application/json' },
            })
          : new Response('{}', { status: 404 }),
      ),
    );
    renderCheckout();
    await user.click(radio(/InPost courier/));
    await fillAddress();
    await user.click(goToPayment());
    expect(
      await screen.findByText(
        'The selected delivery is no longer available. Choose a delivery method again.',
      ),
    ).toBeInTheDocument();
    expect(paymentHeading()).toBeNull();
  });
});
