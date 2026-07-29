import React from "react";
import { createContext, useContext, useMemo, useState } from "react";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => JSON.parse(localStorage.getItem("aarudhra_cart") || "[]"));

  function persist(nextItems) {
    setItems(nextItems);
    localStorage.setItem("aarudhra_cart", JSON.stringify(nextItems));
  }

  function addToCart(product, quantity = 1) {
    const existing = items.find((item) => item._id === product._id);
    const nextItems = existing
      ? items.map((item) => (item._id === product._id ? { ...item, quantity: item.quantity + quantity } : item))
      : [...items, { ...product, quantity }];
    persist(nextItems);
  }

  function updateQuantity(productId, quantity) {
    const nextItems = items
      .map((item) => (item._id === productId ? { ...item, quantity: Math.max(1, Number(quantity)) } : item))
      .filter((item) => item.quantity > 0);
    persist(nextItems);
  }

  function removeFromCart(productId) {
    persist(items.filter((item) => item._id !== productId));
  }

  function replaceCart(nextItems) {
    persist(nextItems);
  }

  function clearCart() {
    persist([]);
  }

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const value = useMemo(
    () => ({ items, addToCart, updateQuantity, removeFromCart, replaceCart, clearCart, totalItems, subtotal }),
    [items, totalItems, subtotal]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  return useContext(CartContext);
}