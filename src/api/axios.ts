import { api } from "./client";
export interface Product { id:number; name:string; description:string; price:number; imageUrl?:string|null; category:string; brand:string; stockQuantity:number; active:boolean; averageRating?:number|null; reviewCount?:number|null; }
export interface ProductPage { content:Product[]; totalElements:number; totalPages:number; number:number; size:number; }
export const getHomePageProducts=async()=> (await api.get<Product[]>("/api/v1/products/get-home-page-products")).data;
export const getProducts=async(params:{q?:string;category?:string;minPrice?:number;maxPrice?:number;inStock?:boolean;sort?:string;direction?:"asc"|"desc";page?:number;size?:number})=>(await api.get<ProductPage>("/api/v1/products",{params})).data;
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
export interface Order {id:number;orderNumber:string;userId?:number;status:string;subtotalAmount?:number;discountAmount?:number;couponCode?:string|null;totalAmount:number;totalItems:number;items:{productId:number;productName:string;quantity:number;unitPrice:number;totalPrice:number}[];createdAt:string;shippingAddress:string;}
export const createOrder=async(items:{productId:number;quantity:number}[],shippingAddress:string,couponCode?:string)=>(await api.post<Order>("/api/v1/orders",{items,shippingAddress,couponCode:couponCode||undefined})).data;
export const getMyOrders=async()=>(await api.get<Order[]>("/api/v1/orders/mine")).data;
export const cancelOrder=async(orderId:number)=>(await api.post<Order>(`/api/v1/orders/${orderId}/cancel`)).data;
export const getAdminOrders=async(status?:string)=>(await api.get<Order[]>("/api/v1/orders/admin",{params:status?{status}:undefined})).data;
export const updateOrderStatus=async(orderId:number,status:string)=>(await api.patch<Order>(`/api/v1/orders/admin/${orderId}/status`,{status})).data;

export interface Coupon { id:number; code:string; description:string; discountType:"PERCENT"|"FLAT"; discountValue:number; minOrderAmount:number; maxDiscountAmount?:number|null; active:boolean; expiresAt?:string|null; usageLimit?:number|null; usedCount:number; }
export type CouponInput = { code:string; description:string; discountType:"PERCENT"|"FLAT"; discountValue:number; minOrderAmount?:number; maxDiscountAmount?:number|null; active?:boolean; expiresAt?:string|null; usageLimit?:number|null; };
export interface CouponPreview { valid:boolean; code:string; discountAmount:number; finalTotal:number; message:string; }
export const getActiveCoupons=async()=>(await api.get<Coupon[]>("/api/v1/orders/coupons/active")).data;
export const previewCoupon=async(code:string,subtotal:number)=>(await api.post<CouponPreview>("/api/v1/orders/coupons/preview",{code,subtotal})).data;
export const getAdminCoupons=async()=>(await api.get<Coupon[]>("/api/v1/orders/admin/coupons")).data;
export const createAdminCoupon=async(payload:CouponInput)=>(await api.post<Coupon>("/api/v1/orders/admin/coupons",payload)).data;
export const deleteAdminCoupon=async(id:number)=>api.delete(`/api/v1/orders/admin/coupons/${id}`);

export interface UserNotification { id:number; type:string; title:string; message:string; link?:string|null; read:boolean; createdAt:string; }
export interface NotificationFeed { unreadCount:number; items:UserNotification[]; }
export const getMyNotifications=async()=>(await api.get<NotificationFeed>("/api/v1/users/me/notifications")).data;
export const markNotificationRead=async(id:number)=>(await api.patch<UserNotification>(`/api/v1/users/me/notifications/${id}/read`)).data;
export const markAllNotificationsRead=async()=>api.post("/api/v1/users/me/notifications/read-all");
export const notifyNotificationsChanged=()=>{ window.dispatchEvent(new Event("k-kart-notifications-updated")); };

export interface AssistantResponse { answer:string; products:Product[]; }
export const askAssistant=async(message:string)=>(await api.post<AssistantResponse>("/api/v1/assistant/chat",{message})).data;

export interface ReviewReply { id:number; reviewId:number; userId:number; authorName:string; comment:string; createdAt:string; updatedAt:string; }
export interface ProductReview { id:number; productId:number; userId:number; authorName:string; rating:number; title?:string|null; comment:string; verifiedBuyer:boolean; createdAt:string; updatedAt:string; replies:ReviewReply[]; }
export interface ProductReviewsPage { averageRating:number|null; reviewCount:number; ratingCounts:Record<string,number>; content:ProductReview[]; page:number; size:number; totalElements:number; totalPages:number; }
export interface ReviewEligibility { canReview:boolean; hasReviewed:boolean; existingReview:ProductReview|null; }
export interface MyReview { id:number; productId:number; productName:string; rating:number; title?:string|null; comment:string; createdAt:string; updatedAt:string; }

export const getProductReviews=async(productId:number,page=0,size=10)=>(await api.get<ProductReviewsPage>(`/api/v1/products/${productId}/reviews`,{params:{page,size}})).data;
export const getReviewEligibility=async(productId:number)=>(await api.get<ReviewEligibility>(`/api/v1/products/${productId}/reviews/eligibility`)).data;
export const submitProductReview=async(productId:number,payload:{rating:number;title?:string;comment:string})=>(await api.post<ProductReview>(`/api/v1/products/${productId}/reviews`,payload)).data;
export const deleteProductReview=async(productId:number,reviewId:number)=>api.delete(`/api/v1/products/${productId}/reviews/${reviewId}`);
export const replyToReview=async(productId:number,reviewId:number,comment:string)=>(await api.post<ReviewReply>(`/api/v1/products/${productId}/reviews/${reviewId}/replies`,{comment})).data;
export const deleteReviewReply=async(productId:number,reviewId:number,replyId:number)=>api.delete(`/api/v1/products/${productId}/reviews/${reviewId}/replies/${replyId}`);
export const getMyReviews=async()=>(await api.get<MyReview[]>("/api/v1/products/reviews/mine")).data;
