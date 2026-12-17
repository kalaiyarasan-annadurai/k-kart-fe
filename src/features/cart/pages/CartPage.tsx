import { useCallback, useEffect, useState } from "react";
import { Alert, Box, Button, CircularProgress, Container, IconButton, Paper, Stack, Typography } from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import RemoveIcon from "@mui/icons-material/Remove";
import AddIcon from "@mui/icons-material/Add";
import { Link } from "react-router-dom";
import { type Cart, getCart, removeCartItem, updateCartItem } from "../../../api/cart";

export default function CartPage() {
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyProduct, setBusyProduct] = useState<number | null>(null);
  const [error, setError] = useState("");
  const refresh = useCallback(async () => {
    try { setError(""); setCart(await getCart()); }
    catch { setError("Could not load your cart. Check that the cart and product services are running, then try again."); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { queueMicrotask(() => { void refresh(); }); }, [refresh]);
  const changeQuantity = async (productId: number, quantity: number) => {
    setBusyProduct(productId); setError("");
    try { setCart(quantity < 1 ? await removeCartItem(productId) : await updateCartItem(productId, quantity)); }
    catch (e) {
      const apiMessage = (e as { response?: { data?: { message?: string } } }).response?.data?.message;
      setError(apiMessage || (e instanceof Error ? e.message : "Could not update the cart."));
    }
    finally { setBusyProduct(null); }
  };

  if (loading) return <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "50vh" }}   ><CircularProgress /></Box>;
  return <Container  maxWidth="md" sx={{ ...({ py: 5 }) }}>
    <Typography variant="h4" sx={{ fontWeight: 800, mb: 3 }} >Your Cart</Typography>
    {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
    {!cart?.items.length ? <Paper sx={{ p: 5, textAlign: "center" }}>
      <Typography variant="h6" sx={{ mb: 1 }}>Your cart is empty</Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>Browse products and add something you like.</Typography>
      <Button component={Link} to="/products" variant="contained">Continue shopping</Button>
    </Paper> : <Stack spacing={2}>
      {cart.items.map(item => <Paper key={item.productId} sx={{ p: 2.5, display: "flex", alignItems: "center", gap: 2 }}>
        <Box sx={{ flex: 1, minWidth: 0 }}><Typography sx={{ fontWeight: 700 }}>{item.name}</Typography><Typography color="text.secondary">₹{Number(item.price).toLocaleString("en-IN")} each</Typography></Box>
        <Stack direction="row" sx={{ alignItems: "center" }} spacing={0.5}>
          <IconButton aria-label={`Decrease ${item.name} quantity`} disabled={busyProduct === item.productId} onClick={() => void changeQuantity(item.productId, item.quantity - 1)}><RemoveIcon /></IconButton>
          <Typography sx={{ minWidth: 24, textAlign: "center" }}>{item.quantity}</Typography>
          <IconButton aria-label={`Increase ${item.name} quantity`} disabled={busyProduct === item.productId} onClick={() => void changeQuantity(item.productId, item.quantity + 1)}><AddIcon /></IconButton>
        </Stack>
        <Typography  sx={{ fontWeight: 700, ...({ minWidth: 100, textAlign: "right" }) }}>₹{Number(item.lineTotal).toLocaleString("en-IN")}</Typography>
        <IconButton aria-label={`Remove ${item.name}`} disabled={busyProduct === item.productId} onClick={() => void changeQuantity(item.productId, 0)} color="error"><DeleteIcon /></IconButton>
      </Paper>)}
      <Paper sx={{ p: 3, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Box><Typography color="text.secondary">Subtotal</Typography><Typography variant="h5" sx={{ fontWeight: 800 }}>₹{Number(cart.total).toLocaleString("en-IN")}</Typography></Box>
        <Button component={Link} to="/checkout" variant="contained" size="large">Proceed to checkout</Button>
      </Paper>
      <Button component={Link} to="/products" sx={{ alignSelf: "flex-start" }}>Continue shopping</Button>
    </Stack>}
  </Container>;
}
