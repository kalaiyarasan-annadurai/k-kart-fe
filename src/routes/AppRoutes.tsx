import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";

const HomePage = lazy(() => import("../features/products/pages/HomePage"));
const ProductListingPage = lazy(() => import("../features/products/pages/ProductListingPage"));
const ProductDetailsPage = lazy(() => import("../features/products/pages/ProductDetailsPage"));
const CartPage = lazy(() => import("../features/cart/pages/CartPage"));
const CheckoutPage = lazy(() => import("../features/checkout/pages/CheckoutPage"));
const AuthPage = lazy(() => import("../features/account/AuthPage"));
const AccountPage = lazy(() => import("../features/account/AccountPage"));
const OrdersPage = lazy(() => import("../features/account/OrdersPage"));
const AdminProductsPage = lazy(() => import("../features/products/pages/AdminProductsPage"));
const AdminOrdersPage = lazy(() => import("../features/products/pages/AdminOrdersPage"));
const WishlistPage = lazy(() => import("../features/wishlist/WishlistPage"));
const AssistantPage = lazy(() => import("../features/assistant/AssistantPage"));

export default function AppRoutes() {
  return (
    <Suspense fallback={<div role="status" className="page-loading">Loading page…</div>}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/products" element={<ProductListingPage />} />
        <Route path="/products/:id" element={<ProductDetailsPage />} />
        <Route path="/wishlist" element={<WishlistPage />} />
        <Route path="/assistant" element={<AssistantPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/register" element={<AuthPage mode="register" />} />
        <Route path="/account" element={<AccountPage />} />
        <Route path="/orders" element={<OrdersPage />} />
        <Route path="/admin/products" element={<AdminProductsPage />} />
        <Route path="/admin/orders" element={<AdminOrdersPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
