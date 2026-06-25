"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartState, Product } from "@/types";

const calcTotals = (items: CartState["items"]) => ({
  total: items.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
  itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
});

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      total: 0,
      itemCount: 0,

      addItem: (product: Product) => {
        const items = get().items;
        const existing = items.find((i) => i.product.id === product.id);
        const nextItems = existing
          ? items.map((i) =>
              i.product.id === product.id
                ? { ...i, quantity: i.quantity + 1 }
                : i
            )
          : [...items, { product, quantity: 1 }];
        set({ items: nextItems, ...calcTotals(nextItems), isOpen: true });
      },

      removeItem: (productId: string) => {
        const nextItems = get().items.filter((i) => i.product.id !== productId);
        set({ items: nextItems, ...calcTotals(nextItems) });
      },

      updateQuantity: (productId: string, quantity: number) => {
        if (quantity <= 0) {
          get().removeItem(productId);
          return;
        }
        const nextItems = get().items.map((i) =>
          i.product.id === productId ? { ...i, quantity } : i
        );
        set({ items: nextItems, ...calcTotals(nextItems) });
      },

      clearCart: () => set({ items: [], total: 0, itemCount: 0 }),
      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
    }),
    {
      name: "vform-cart",
      partialize: (state) => ({ items: state.items }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          const t = calcTotals(state.items);
          state.total = t.total;
          state.itemCount = t.itemCount;
        }
      },
    }
  )
);
