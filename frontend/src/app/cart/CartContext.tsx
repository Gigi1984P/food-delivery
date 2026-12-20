'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface CartItem {
  menuItemId: number;
  name: string;
  price: number;
  quantity: number;
}

interface Cart {
  restaurantId: number;
  restaurantName: string;
  items: CartItem[];
}

interface CartContextType {
  cart: Cart | null;
  addItem: (restaurantId: number, restaurantName: string, item: CartItem) => void;
  removeItem: (menuItemId: number) => void;
  updateQuantity: (menuItemId: number, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<Cart | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('food-delivery-cart');
    if (saved) setCart(JSON.parse(saved));
  }, []);

  useEffect(() => {
    if (cart) localStorage.setItem('food-delivery-cart', JSON.stringify(cart));
    else localStorage.removeItem('food-delivery-cart');
  }, [cart]);

  function addItem(restaurantId: number, restaurantName: string, item: CartItem) {
    setCart((prev) => {
      if (prev && prev.restaurantId !== restaurantId) {
        return { restaurantId, restaurantName, items: [item] };
      }
      if (!prev) return { restaurantId, restaurantName, items: [item] };
      const existing = prev.items.find((i) => i.menuItemId === item.menuItemId);
      if (existing) {
        return {
          ...prev,
          items: prev.items.map((i) =>
            i.menuItemId === item.menuItemId
              ? { ...i, quantity: i.quantity + item.quantity }
              : i
          ),
        };
      }
      return { ...prev, items: [...prev.items, item] };
    });
  }

  function removeItem(menuItemId: number) {
    setCart((prev) => {
      if (!prev) return null;
      const items = prev.items.filter((i) => i.menuItemId !== menuItemId);
      return items.length > 0 ? { ...prev, items } : null;
    });
  }

  function updateQuantity(menuItemId: number, quantity: number) {
    if (quantity <= 0) {
      removeItem(menuItemId);
      return;
    }
    setCart((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        items: prev.items.map((i) =>
          i.menuItemId === menuItemId ? { ...i, quantity } : i
        ),
      };
    });
  }

  function clearCart() {
    setCart(null);
  }

  const totalItems = cart?.items.reduce((s, i) => s + i.quantity, 0) || 0;
  const totalPrice = cart?.items.reduce((s, i) => s + i.price * i.quantity, 0) || 0;

  return (
    <CartContext.Provider
      value={{ cart, addItem, removeItem, updateQuantity, clearCart, totalItems, totalPrice }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
