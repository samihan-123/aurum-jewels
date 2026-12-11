import { createContext, useContext, useEffect, useRef, useState } from "react";
import { useAuth } from "./AuthContext";
import { addWishlistItem, getWishlist, removeWishlistItem } from "../api/client";

/**
 * Wishlist for the whole app.
 *  - Guests: saved in the browser (localStorage), so they can still tap hearts.
 *  - Signed in: saved in the database through the API, so it follows them to any device.
 *  - When a guest signs in, their browser hearts are copied into their account.
 */
const WishlistContext = createContext(null);
const STORAGE_KEY = "aurum-wishlist";

function readLocal() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}
function writeLocal(ids) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  } catch {
    /* storage blocked: the list still works for this visit */
  }
}

export function WishlistProvider({ children }) {
  const { user } = useAuth();
  const [ids, setIds] = useState(readLocal);
  const syncedFor = useRef(null); // which user we've already loaded

  // When someone signs in: copy guest hearts to the account, then load the account's list
  useEffect(() => {
    if (!user) {
      syncedFor.current = null;
      setIds(readLocal());
      return;
    }
    if (syncedFor.current === user.id) return;
    syncedFor.current = user.id;

    const guestIds = readLocal();
    Promise.all(guestIds.map((id) => addWishlistItem(id).catch(() => null)))
      .then(() => getWishlist())
      .then((products) => {
        setIds(products.map((p) => p.id));
        writeLocal([]); // guest list now lives in the account
      })
      .catch(() => {});
  }, [user]);

  const toggle = async (productId) => {
    const saved = ids.includes(productId);
    // Update the screen immediately ("optimistic update"), then tell the server
    const next = saved ? ids.filter((x) => x !== productId) : [...ids, productId];
    setIds(next);

    if (!user) {
      writeLocal(next);
      return;
    }
    try {
      const products = saved ? await removeWishlistItem(productId) : await addWishlistItem(productId);
      setIds(products.map((p) => p.id));
    } catch {
      setIds(ids); // the server said no: put the heart back how it was
    }
  };

  const has = (productId) => ids.includes(productId);

  return (
    <WishlistContext.Provider value={{ ids, toggle, has, count: ids.length }}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  return useContext(WishlistContext);
}
