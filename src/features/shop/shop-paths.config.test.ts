import { describe, expect, it } from 'vitest';
import { joinPath } from '@/utils/url';
import { isPrivateShopBlockType, toShopPaths } from './shop-paths.config';

describe('toShopPaths', () => {
  it('should fall back to the home path for shop pages that do not exist', () => {
    const paths = toShopPaths({ products: '/produkty' });
    expect(paths.products).toBe('/produkty');
    expect(paths.checkout).toBe('/');
  });
});

describe('isPrivateShopBlockType', () => {
  it('should keep the products page public and hide the account and order pages', () => {
    expect(isPrivateShopBlockType('products')).toBe(false);
    expect(isPrivateShopBlockType('checkout')).toBe(true);
    expect(isPrivateShopBlockType('order')).toBe(true);
  });
});

describe('joinPath', () => {
  it('should join a child segment to a page path without a double slash', () => {
    expect(joinPath('/produkty', 'koszulka')).toBe('/produkty/koszulka');
    expect(joinPath('/', 'koszulka')).toBe('/koszulka');
    expect(joinPath('', 'koszulka')).toBe('/koszulka');
  });
});
