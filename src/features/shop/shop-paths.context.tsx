'use client';

import { createContext, type PropsWithChildren, useContext } from 'react';
import { type ShopPaths, toShopPaths } from './shop-paths.config';

const ShopPathsContext = createContext<ShopPaths>(toShopPaths({}));

type ShopPathsProviderProps = PropsWithChildren & {
  paths: ShopPaths;
};

const ShopPathsProvider = ({ paths, children }: ShopPathsProviderProps) => {
  return <ShopPathsContext.Provider value={paths}>{children}</ShopPathsContext.Provider>;
};

const useShopPaths = () => {
  return useContext(ShopPathsContext);
};

export { ShopPathsProvider, useShopPaths };
