const shopBlockTypes = [
  'products',
  'checkout',
  'confirm-order',
  'login',
  'create-account',
  'order',
] as const;

type ShopBlockType = (typeof shopBlockTypes)[number];
type ShopPaths = Record<ShopBlockType, string>;

const privateShopBlockTypes = [
  'checkout',
  'confirm-order',
  'login',
  'create-account',
  'order',
] satisfies ShopBlockType[];

const isShopBlockType = (value: string): value is ShopBlockType => {
  return (shopBlockTypes as readonly string[]).includes(value);
};

const isPrivateShopBlockType = (value: string) => {
  return (privateShopBlockTypes as string[]).includes(value);
};

const toShopPaths = (paths: Partial<ShopPaths>): ShopPaths => {
  return Object.fromEntries(shopBlockTypes.map((it) => [it, paths[it] || '/'])) as ShopPaths;
};

export {
  isPrivateShopBlockType,
  isShopBlockType,
  privateShopBlockTypes,
  type ShopBlockType,
  type ShopPaths,
  shopBlockTypes,
  toShopPaths,
};
