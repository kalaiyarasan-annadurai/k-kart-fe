import { api } from "./client";

export interface CartItem {
  productId: number;
  name: string;
  price: number;
  quantity: number;
  lineTotal: number;
}
export interface Cart { cartId: string; items: CartItem[]; total: number; }
const CART_ID_KEY = "k-kart-cart-id";
const cartUrl = () => `/api/cart/${getCartId()}`;

export function getCartId(): string {
  let id = localStorage.getItem(CART_ID_KEY);
  if (!id) { id = crypto.randomUUID(); localStorage.setItem(CART_ID_KEY, id); }
  return id;
}
function notifyCartChanged(cart: Cart) {
  window.dispatchEvent(new CustomEvent<Cart>("k-kart-cart-updated", { detail: cart }));
  return cart;
}
export async function getCart(): Promise<Cart> { return (await api.get<Cart>(cartUrl())).data; }
export async function addToCart(productId: number, quantity = 1): Promise<Cart> { return notifyCartChanged((await api.post<Cart>(`${cartUrl()}/items`, { productId, quantity })).data); }
export async function updateCartItem(productId: number, quantity: number): Promise<Cart> { return notifyCartChanged((await api.patch<Cart>(`${cartUrl()}/items/${productId}`, { quantity })).data); }
export async function removeCartItem(productId: number): Promise<Cart> { return notifyCartChanged((await api.delete<Cart>(`${cartUrl()}/items/${productId}`)).data); }
export async function clearCart(): Promise<Cart> { return notifyCartChanged((await api.delete<Cart>(cartUrl())).data); }
