import { createContext } from "react";

export interface WishlistContextValue { ids: number[]; loaded: boolean; toggle(productId: number): Promise<void>; }
export const WishlistContext = createContext<WishlistContextValue | null>(null);
