import type { Product, Variant, VariantOption, VariantType } from '@/payload.types';
import { toVariants } from './price';

type VariantGroup = {
  type: VariantType;
  options: VariantOption[];
};

type Selection = Record<string, string | undefined>;

const toID = (value: unknown): string | undefined => {
  if (typeof value === 'string') return value;
  if (value && typeof value === 'object' && 'id' in value && typeof value.id === 'string') {
    return value.id;
  }
  return undefined;
};

const optionIDsOf = (variant: Variant) => {
  return (variant.options ?? []).map(toID).filter((it): it is string => Boolean(it));
};

const getVariantGroups = (product: Pick<Product, 'variantTypes' | 'variants'>): VariantGroup[] => {
  const variants = toVariants(product);
  const usedOptionIDs = new Set(variants.flatMap(optionIDsOf));
  return (product.variantTypes ?? [])
    .filter((it): it is VariantType => typeof it === 'object')
    .map((type) => ({
      type,
      options: (type.options?.docs ?? [])
        .filter((it): it is VariantOption => typeof it === 'object')
        .filter((it) => usedOptionIDs.has(it.id)),
    }))
    .filter((group) => group.options.length > 0);
};

const toSelectedOptionIDs = (groups: VariantGroup[], selection: Selection) => {
  return groups.map(
    (group) => group.options.find((it) => it.value === selection[group.type.name])?.id,
  );
};

const matchesSelection = (
  groups: VariantGroup[],
  selection: Selection,
  optionID: string | undefined,
) => {
  if (!optionID) return true;
  const group = groups.find((it) => it.options.some((option) => option.id === optionID));
  const selected = group && selection[group.type.name];
  if (!selected) return true;
  return group.options.find((it) => it.value === selected)?.id === optionID;
};

const findVariant = (
  product: Pick<Product, 'variantTypes' | 'variants'>,
  selection: Selection,
): Variant | undefined => {
  const groups = getVariantGroups(product);
  const selected = toSelectedOptionIDs(groups, selection);
  if (!groups.length || selected.some((it) => it === undefined)) return undefined;
  return toVariants(product).find((variant) => {
    const ids = optionIDsOf(variant);
    return selected.every((it) => it && ids.includes(it));
  });
};

const isOptionAvailable = (
  product: Pick<Product, 'variantTypes' | 'variants'>,
  selection: Selection,
  typeName: string,
  option: VariantOption,
) => {
  const groups = getVariantGroups(product);
  const required = toSelectedOptionIDs(groups, { ...selection, [typeName]: option.value }).filter(
    (it): it is string => it !== undefined,
  );
  return toVariants(product).some((variant) => {
    const ids = optionIDsOf(variant);
    return (variant.inventory ?? 0) > 0 && required.every((it) => ids.includes(it));
  });
};

export {
  findVariant,
  getVariantGroups,
  isOptionAvailable,
  matchesSelection,
  optionIDsOf,
  type Selection,
  toID,
  type VariantGroup,
};
