import { api } from "./client";
export interface Product { id:number; name:string; description:string; price:number; imageUrl?:string|null; category:string; brand:string; stockQuantity:number; active:boolean; }
export interface ProductPage { content:Product[]; totalElements:number; totalPages:number; number:number; size:number; }
export const getHomePageProducts=async()=> (await api.get<Product[]>("/api/v1/products/get-home-page-products")).data;
export const getProducts=async(params:{q?:string;category?:string;page?:number;size?:number})=>(await api.get<ProductPage>("/api/v1/products",{params})).data;
export const getProductById=async(id:number)=>(await api.get<Product>(`/api/v1/products/${id}`)).data;
export const createProduct=async(product:Partial<Product>)=>(await api.post<Product>("/api/v1/products",product)).data;
export const updateProduct=async(id:number,product:Partial<Product>)=>(await api.put<Product>(`/api/v1/products/${id}`,product)).data;
export const deleteProduct=async(id:number)=>api.delete(`/api/v1/products/${id}`);
export interface Account { id:number; email:string; fullName:string; phone?:string|null; role:"CUSTOMER"|"ADMIN"; createdAt:string; }
export interface AuthResponse {token:string;user:Account;}
export const login=async(email:string,password:string)=>(await api.post<AuthResponse>("/api/users/auth/login",{email,password})).data;
export const register=async(email:string,fullName:string,password:string)=>(await api.post<AuthResponse>("/api/users/auth/register",{email,fullName,password})).data;
export const getAccount=async()=>(await api.get<Account>("/api/users/me")).data;
export interface DeliveryAddress { id:number; userId:number; label:string; recipient:string; phone:string; line1:string; line2:string; city:string; state:string; postalCode:string; country:string; defaultAddress:boolean; }
export type AddressInput=Omit<DeliveryAddress,"id"|"userId">;
export const getMyAddresses=async()=>(await api.get<DeliveryAddress[]>("/api/v1/users/me/addresses")).data;
export const saveMyAddress=async(address:AddressInput,id?:number)=>(await (id?api.put<DeliveryAddress>(`/api/v1/users/me/addresses/${id}`,address):api.post<DeliveryAddress>("/api/v1/users/me/addresses",address))).data;
export const deleteMyAddress=async(id:number)=>api.delete(`/api/v1/users/me/addresses/${id}`);
export const updateAccount=async(profile:{fullName:string;phone:string})=>(await api.put<Account>("/api/users/me",profile)).data;
export interface Order {id:number;orderNumber:string;status:string;totalAmount:number;totalItems:number;items:{productId:number;productName:string;quantity:number;unitPrice:number;totalPrice:number}[];createdAt:string;shippingAddress:string;}
export const createOrder=async(items:{productId:number;quantity:number}[],shippingAddress:string)=>(await api.post<Order>("/api/v1/orders",{items,shippingAddress})).data;
export const getMyOrders=async()=>(await api.get<Order[]>("/api/v1/orders/mine")).data;

export interface AssistantResponse { answer:string; products:Product[]; }
export const askAssistant=async(message:string)=>(await api.post<AssistantResponse>("/api/v1/assistant/chat",{message})).data;
