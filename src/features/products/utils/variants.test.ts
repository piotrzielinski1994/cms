import { describe, expect } from 'vitest';
import type { Product, Variant, VariantOption, VariantType } from '@/payload.types';
import { getPriceRange } from './price';
import { findVariant, getVariantGroups, isOptionAvailable, matchesSelection } from './variants';

const option = (id: string, value: string): VariantOption =>
  ({ id, value, label: value.toUpperCase() }) as VariantOption;

const sizes = [option('s', 's'), option('m', 'm'), option('xl', 'xl')];
const colors = [option('black', 'black'), option('white', 'white')];

const type = (name: string, options: VariantOption[]): VariantType =>
  ({ id: name, name, label: name, options: { docs: options } }) as VariantType;

const variant = (id: string, options: string[], inventory: number, priceInUSD: number): Variant =>
  ({ id, options, inventory, priceInUSD, priceInPLN: priceInUSD * 4 }) as unknown as Variant;

const product = {
  enableVariants: true,
  variantTypes: [type('size', sizes), type('color', colors)],
  variants: {
    docs: [
      variant('m-black', ['m', 'black'], 3, 2500),
      variant('xl-black', ['xl', 'black'], 1, 2900),
      variant('xl-white', ['xl', 'white'], 0, 2900),
    ],
  },
} as unknown as Product;

describe('getVariantGroups', () => {
  it('should skip options that no variant uses', () => {
    const groups = getVariantGroups(product);
    expect(groups.map((it) => it.options.map((o) => o.value))).toEqual([
      ['m', 'xl'],
      ['black', 'white'],
    ]);
  });
});

describe('findVariant', () => {
  it('should find the variant when every group is selected', () => {
    expect(findVariant(product, { size: 'xl', color: 'black' })?.id).toBe('xl-black');
  });

  it('should return nothing when a group is not selected', () => {
    expect(findVariant(product, { size: 'xl' })).toBeUndefined();
  });
});

describe('isOptionAvailable', () => {
  it.each([
    [{ size: 'xl' }, 'color', colors[1], false],
    [{ size: 'xl' }, 'color', colors[0], true],
    [{ color: 'white' }, 'size', sizes[1], false],
    [{ color: 'black' }, 'size', sizes[1], true],
  ] as const)('should check stock for %o + %s=%o', (selection, typeName, opt, expected) => {
    expect(isOptionAvailable(product, selection, typeName, opt)).toBe(expected);
  });
});

describe('matchesSelection', () => {
  const groups = getVariantGroups(product);

  it.each([
    [{ size: 'xl' }, 'black', true],
    [{ color: 'black' }, 'black', true],
    [{ color: 'white' }, 'black', false],
    [{}, 'black', true],
    [{ color: 'white' }, undefined, true],
  ] as const)('should match %o against option %s', (selection, optionID, expected) => {
    expect(matchesSelection(groups, selection, optionID)).toBe(expected);
  });
});

describe('getPriceRange', () => {
  it('should span the variant prices in the selected currency', () => {
    expect(getPriceRange(product, 'USD')).toEqual({ min: 2500, max: 2900 });
    expect(getPriceRange(product, 'PLN')).toEqual({ min: 10000, max: 11600 });
  });

  it('should use the product price when variants are disabled', () => {
    expect(getPriceRange({ enableVariants: false, priceInUSD: 1200 }, 'USD')).toEqual({
      min: 1200,
      max: 1200,
    });
  });
});
