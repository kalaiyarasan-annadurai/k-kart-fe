
import { Routes, Route } from 'react-router-dom';
import HomePage from '../features/products/pages/HomePage';
import ProductListingPage from '../features/products/pages/ProductListingPage';
import ProductDetailsPage from '../features/products/pages/ProductDetailsPage';
import CartPage from '../features/cart/pages/CartPage';
import CheckoutPage from '../features/checkout/pages/CheckoutPage';

export default function AppRoutes(){
 return (
 <Routes>
  <Route path="/" element={<HomePage/>}/>
  <Route path="/products" element={<ProductListingPage/>}/>
  <Route path="/products/:id" element={<ProductDetailsPage/>}/>
  <Route path="/cart" element={<CartPage/>}/>
  <Route path="/checkout" element={<CheckoutPage/>}/>
 </Routes>);
}
