'use client';

import { useCart } from '@payloadcms/plugin-ecommerce/client/react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Button } from '@/components/basic/button/button';
import { useCartDrawer } from '@/features/cart/store/cart-drawer';
import type { Product, Variant } from '@/payload.types';
import { toID } from '../../../utils/variants';

type AddToCartProps = {
  product: Pick<Product, 'id' | 'enableVariants' | 'inventory'>;
  variant?: Variant;
};

const AddToCart = ({ product, variant }: AddToCartProps) => {
  const t = useTranslations('frontend.product');
  const { addItem, cart, isLoading } = useCart();
  const { setIsOpen } = useCartDrawer();
  const [error, setError] = useState(false);

  const needsVariant = Boolean(product.enableVariants) && !variant;
  const stock = (variant ? variant.inventory : product.inventory) ?? 0;
  const inCart = (cart?.items ?? [])
    .filter((it) => toID(it.product) === product.id && toID(it.variant) === variant?.id)
    .reduce((sum, it) => sum + (it.quantity ?? 0), 0);
  const isDisabled = isLoading || needsVariant || stock <= 0 || inCart >= stock;

  const onClick = async () => {
    setError(false);
    try {
      await addItem({ product: product.id, ...(variant ? { variant: variant.id } : {}) }, 1);
      setIsOpen(true);
    } catch {
      setError(true);
    }
  };

  return (
    <div className="grid gap-2 justify-items-start">
      <Button disabled={isDisabled} onClick={onClick}>
        {isLoading ? t('adding') : t('addToCart')}
      </Button>
      <p role="status" className="text-sm">
        {needsVariant && t('selectOptions')}
        {error && t('addToCartError')}
      </p>
    </div>
  );
};

export { AddToCart };
