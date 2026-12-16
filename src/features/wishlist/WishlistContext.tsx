import { ReactNode, useCallback, useEffect, useMemo, useState } from "react";
import { addWishlistItem, getWishlist, notifyWishlistChanged, removeWishlistItem } from "../../api/wishlist";

import { WishlistContext } from "./wishlistState";

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<number[]>([]);
  const [loaded, setLoaded] = useState(false);
  const load = useCallback(() => {
    const token = sessionStorage.getItem("kkart-token");
    if (!token) { setIds([]); setLoaded(true); return; }
    setLoaded(false);
    void getWishlist().then(setIds).catch(() => setIds([])).finally(() => setLoaded(true));
  }, []);
  useEffect(() => {
    queueMicrotask(load);
    const onAuth = () => load();
    const onWishlist = (event: Event) => setIds((event as CustomEvent<number[]>).detail);
    window.addEventListener("kkart-auth-changed", onAuth);
    window.addEventListener("k-kart-wishlist-updated", onWishlist);
    return () => { window.removeEventListener("kkart-auth-changed", onAuth); window.removeEventListener("k-kart-wishlist-updated", onWishlist); };
  }, [load]);
  const toggle = useCallback(async (productId: number) => {
    const next = ids.includes(productId) ? await removeWishlistItem(productId) : await addWishlistItem(productId);
    setIds(next); notifyWishlistChanged(next);
  }, [ids]);
  const value = useMemo(() => ({ ids, loaded, toggle }), [ids, loaded, toggle]);
  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}
