
import AppLayout from './layouts/AppLayout';
import AppRoutes from './routes/AppRoutes';
import { WishlistProvider } from './features/wishlist/WishlistContext';

export default function App() {
  return <WishlistProvider><AppLayout><AppRoutes /></AppLayout></WishlistProvider>;
}
