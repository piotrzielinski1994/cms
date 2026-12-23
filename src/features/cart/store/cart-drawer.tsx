'use client';

import { createContext, type PropsWithChildren, useContext, useMemo, useState } from 'react';

type CartDrawerStore = {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
};

const CartDrawerContext = createContext<CartDrawerStore>({
  isOpen: false,
  setIsOpen: () => undefined,
});

const CartDrawerProvider = ({ children }: PropsWithChildren) => {
  const [isOpen, setIsOpen] = useState(false);
  const value = useMemo(() => ({ isOpen, setIsOpen }), [isOpen]);
  return <CartDrawerContext.Provider value={value}>{children}</CartDrawerContext.Provider>;
};

const useCartDrawer = () => useContext(CartDrawerContext);

export { CartDrawerProvider, useCartDrawer };
