import { useEffect, useState } from "react";
import { Badge, IconButton } from "@mui/material";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import { Link } from "react-router-dom";
import { type Cart as CartData, getCart } from "../../api/cart";
const Cart = () => {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let active = true;
    const load = () => { void getCart().then(cart => { if (active) setCount(cart.items.reduce((sum, item) => sum + item.quantity, 0)); }).catch(() => { if (active) setCount(0); }); };
    const onUpdated = (event: Event) => { const cart = (event as CustomEvent<CartData>).detail; setCount(cart.items.reduce((sum, item) => sum + item.quantity, 0)); };
    load(); window.addEventListener("k-kart-cart-updated", onUpdated);
    return () => { active = false; window.removeEventListener("k-kart-cart-updated", onUpdated); };
  }, []);
  return <IconButton color="inherit" component={Link} to="/cart" aria-label={`Cart, ${count} items`}><Badge badgeContent={count} color="secondary"><ShoppingCartIcon /></Badge></IconButton>;
};
export default Cart;
