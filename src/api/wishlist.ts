import { api } from "./client";

const url = "/api/v1/users/me/wishlist";
export const getWishlist = async () => (await api.get<number[]>(url)).data;
export const addWishlistItem = async (productId: number) => (await api.post<number[]>(url, { productId })).data;
export const removeWishlistItem = async (productId: number) => (await api.delete<number[]>(`${url}/${productId}`)).data;

export function notifyWishlistChanged(ids: number[]) {
  window.dispatchEvent(new CustomEvent<number[]>("k-kart-wishlist-updated", { detail: ids }));
}
