import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useAuth } from "./AuthContext";
import { addCartItem, getCart, removeCartItem, updateCartItem } from "../api/client";

/**
 * The bag for the whole app. It lives in the database, so you must be signed in.
 * Every API call returns the full bag, so after each change we just replace our copy.
 */
const CartContext = createContext(null);
const EMPTY = { items: [], itemCount: 0, total: 0 };

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [cart, setCart] = useState(EMPTY);
  const [loading, setLoading] = useState(false);
  // false until the bag has been fetched once, so pages don't think it's empty while loading
  const [ready, setReady] = useState(false);

  const refresh = useCallback(() => {
    if (!user) return Promise.resolve(EMPTY);
    setLoading(true);
    return getCart()
      .then((data) => {
        setCart(data);
        return data;
      })
      .finally(() => {
        setLoading(false);
        setReady(true);
      });
  }, [user]);

  // Load the bag when someone signs in; empty it when they sign out
  useEffect(() => {
    if (user) {
      refresh().catch(() => setCart(EMPTY));
    } else {
      setCart(EMPTY);
      setReady(false);
    }
  }, [user, refresh]);

  // These return a promise, so pages can show "Added" or an error message
  const addToCart = (productId, quantity = 1) => addCartItem(productId, quantity).then(setCart);
  const updateQuantity = (itemId, quantity) => updateCartItem(itemId, quantity).then(setCart);
  const removeFromCart = (itemId) => removeCartItem(itemId).then(setCart);

  return (
    <CartContext.Provider
      value={{ cart, loading, ready, count: cart.itemCount, addToCart, updateQuantity, removeFromCart, refresh }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
