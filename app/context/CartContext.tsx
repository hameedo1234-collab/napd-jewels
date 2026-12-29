"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { launchPrice, useLaunchSale } from "@/lib/launchSale";

export type CartItem = {
  id: string;
  name: string;
  /** Price to pay now (the timed sale's extra discount included while it runs). */
  price: number;
  /** Price before the launch sale, as stored. */
  basePrice?: number;
  /** Original price before any discount (the timed sale takes LAUNCH_SALE.extra % of it). */
  listPrice?: number;
  image: string;
  quantity: number;
  size?: string;
};

type CartContextType = {
  cart: CartItem[];
  addToCart: (item: Omit<CartItem, "quantity">) => void;
  removeFromCart: (id: string, size?: string) => void;
  increase: (id: string, size?: string) => void;
  decrease: (id: string, size?: string) => void;
  clearCart: () => void; // ✅ جديد
  subtotal: number;
};

const CartContext = createContext<CartContextType | null>(null);

function sameLine(a: { id: string; size?: string }, b: { id: string; size?: string }) {
  return a.id === b.id && (a.size || "") === (b.size || "");
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  // stored items keep their regular price; the launch sale is applied on read
  const [stored, setCart] = useState<CartItem[]>([]);
  const { active: launch } = useLaunchSale();
  const cart = useMemo(
    () =>
      stored.map((item) => ({
        ...item,
        basePrice: item.price,
        price: launchPrice(item.price, item.listPrice, launch),
      })),
    [stored, launch]
  );

  useEffect(() => {
    const saved = localStorage.getItem("cart");
    if (saved) setCart(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(stored));
  }, [stored]);

  const addToCart = (raw: Omit<CartItem, "quantity">) => {
    const item = { ...raw, price: raw.basePrice ?? raw.price };
    delete (item as Partial<CartItem>).basePrice;
    setCart((prev) => {
      const existing = prev.find((p) => sameLine(p, item));
      if (existing) {
        return prev.map((p) =>
          sameLine(p, item) ? { ...p, quantity: p.quantity + 1 } : p
        );
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  };

  const removeFromCart = (id: string, size?: string) => {
    setCart((prev) => prev.filter((item) => !sameLine(item, { id, size })));
  };

  const increase = (id: string, size?: string) => {
    setCart((prev) =>
      prev.map((item) =>
        sameLine(item, { id, size }) ? { ...item, quantity: item.quantity + 1 } : item
      )
    );
  };

  const decrease = (id: string, size?: string) => {
    setCart((prev) =>
      prev
        .map((item) =>
          sameLine(item, { id, size }) ? { ...item, quantity: item.quantity - 1 } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const clearCart = () => {
    setCart([]);
    localStorage.removeItem("cart");
  };

  const subtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        increase,
        decrease,
        clearCart,
        subtotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
