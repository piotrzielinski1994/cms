import type { CurrencyCode } from '@/config/store/currencies.config';
import { toGalleryImage } from '@/features/products/utils/images';
import { getAmount } from '@/features/products/utils/price';
import { optionIDsOf } from '@/features/products/utils/variants';
import type { Cart, Image, Product, Variant, VariantOption } from '@/payload.types';

type CartItem = Pick<NonNullable<Cart['items']>[number], 'product' | 'variant' | 'quantity'> & {
  id?: string | null;
};

type CartItemView = {
  id: string;
  title: string;
  options: string;
  quantity: number;
  unitPrice?: number;
  image?: Image;
  stock: number;
};

const asObject = <T>(value: unknown): T | undefined => {
  return value && typeof value === 'object' ? (value as T) : undefined;
};

const toCartItemView = (
  item: CartItem,
  currency: CurrencyCode,
  prefersDark = false,
): CartItemView | undefined => {
  const product = asObject<Product>(item.product);
  if (!product || !item.id) return undefined;
  const variant = asObject<Variant>(item.variant);
  const variantOptionIDs = variant ? optionIDsOf(variant) : [];
  const gallery = product.gallery ?? [];
  const galleryItem =
    gallery.find((it) => {
      const optionID = asObject<VariantOption>(it.variantOption)?.id ?? it.variantOption;
      return typeof optionID === 'string' && variantOptionIDs.includes(optionID);
    }) ?? gallery[0];

  return {
    id: item.id,
    title: product.title,
    options: (variant?.options ?? [])
      .map((it) => asObject<VariantOption>(it)?.label)
      .filter(Boolean)
      .join(' / '),
    quantity: item.quantity,
    unitPrice: getAmount(variant ?? product, currency),
    image: toGalleryImage(galleryItem, prefersDark),
    stock: (variant ? variant.inventory : product.inventory) ?? 0,
  };
};

export { type CartItemView, toCartItemView };
