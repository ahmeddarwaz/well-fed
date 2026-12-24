import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { Plat, TypeCommande } from '../types/api';

export interface CartItem {
  plat: Plat;
  quantite: number;
}

export interface CartContextValue {
  items: CartItem[];
  drawerOpen: boolean;
  orderType: TypeCommande;
  totalCount: number;
  subtotal: number;
  deliveryFee: number;
  serviceCharge: number;
  grandTotal: number;
  openDrawer: () => void;
  closeDrawer: () => void;
  setOrderType: (type: TypeCommande) => void;
  addItem: (plat: Plat) => void;
  decrementItem: (platId: number) => void;
  removeItem: (platId: number) => void;
  clearCart: () => void;
  getQuantity: (platId: number) => number;
}

const DELIVERY_FEE_DT = 4.0;
const SERVICE_CHARGE_RATE = 0.05;

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [orderType, setOrderType] = useState<TypeCommande>('SUR_PLACE');

  const openDrawer = useCallback(() => setDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  const addItem = useCallback((plat: Plat) => {
    if (!plat.disponible) {
      return;
    }
    setItems((prev) => {
      const existing = prev.find((i) => i.plat.id === plat.id);
      if (existing) {
        return prev.map((i) =>
          i.plat.id === plat.id ? { ...i, quantite: i.quantite + 1 } : i
        );
      }
      return [...prev, { plat, quantite: 1 }];
    });
  }, []);

  const decrementItem = useCallback((platId: number) => {
    setItems((prev) =>
      prev
        .map((i) =>
          i.plat.id === platId ? { ...i, quantite: i.quantite - 1 } : i
        )
        .filter((i) => i.quantite > 0)
    );
  }, []);

  const removeItem = useCallback((platId: number) => {
    setItems((prev) => prev.filter((i) => i.plat.id !== platId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const getQuantity = useCallback(
    (platId: number) => items.find((i) => i.plat.id === platId)?.quantite ?? 0,
    [items]
  );

  const totalCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantite, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.plat.prix * item.quantite, 0),
    [items]
  );

  const deliveryFee = useMemo(
    () => (items.length > 0 && orderType === 'LIVRAISON' ? DELIVERY_FEE_DT : 0),
    [items.length, orderType]
  );

  const serviceCharge = useMemo(
    () =>
      items.length > 0 && orderType === 'SUR_PLACE'
        ? Number((subtotal * SERVICE_CHARGE_RATE).toFixed(3))
        : 0,
    [items.length, orderType, subtotal]
  );

  const grandTotal = useMemo(
    () => subtotal + deliveryFee + serviceCharge,
    [subtotal, deliveryFee, serviceCharge]
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      drawerOpen,
      orderType,
      totalCount,
      subtotal,
      deliveryFee,
      serviceCharge,
      grandTotal,
      openDrawer,
      closeDrawer,
      setOrderType,
      addItem,
      decrementItem,
      removeItem,
      clearCart,
      getQuantity,
    }),
    [
      items,
      drawerOpen,
      orderType,
      totalCount,
      subtotal,
      deliveryFee,
      serviceCharge,
      grandTotal,
      openDrawer,
      closeDrawer,
      addItem,
      decrementItem,
      removeItem,
      clearCart,
      getQuantity,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

const NOOP_CART: CartContextValue = {
  items: [],
  drawerOpen: false,
  orderType: 'SUR_PLACE',
  totalCount: 0,
  subtotal: 0,
  deliveryFee: 0,
  serviceCharge: 0,
  grandTotal: 0,
  openDrawer: () => {},
  closeDrawer: () => {},
  setOrderType: () => {},
  addItem: () => {},
  decrementItem: () => {},
  removeItem: () => {},
  clearCart: () => {},
  getQuantity: () => 0,
};

/**
 * Returns the active cart context, or a safe fallback when a page is rendered standalone in unit tests.
 */
export function useCart(): CartContextValue {
  return useContext(CartContext) ?? NOOP_CART;
}
