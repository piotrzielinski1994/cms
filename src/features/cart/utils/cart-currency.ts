import type { CurrencyCode } from '@/config/store/currencies.config';
import type { Cart } from '@/payload.types';

const CART_STORAGE_KEY = 'cart';

const toID = (value: unknown) => {
  if (value && typeof value === 'object' && 'id' in value) return value.id;
  return value ?? undefined;
};

// The plugin recomputes the subtotal only when `items` come with the new `currency`.
const patchCartCurrency = async (cart: Pick<Cart, 'id' | 'items'>, currency: CurrencyCode) => {
  const secret = localStorage.getItem(`${CART_STORAGE_KEY}_secret`);
  const query = secret ? `?secret=${encodeURIComponent(secret)}` : '';
  const items = (cart.items ?? []).map((item) => ({
    id: item.id,
    product: toID(item.product),
    variant: toID(item.variant),
    quantity: item.quantity,
  }));
  const response = await fetch(`/api/carts/${cart.id}${query}`, {
    method: 'PATCH',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ currency, items }),
  });
  return response.ok;
};

export { CART_STORAGE_KEY, patchCartCurrency };
