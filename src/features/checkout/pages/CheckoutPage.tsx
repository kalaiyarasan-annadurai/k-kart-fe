import { type FormEvent, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Alert, Box, Button, CircularProgress, Container, MenuItem, Paper, Stack, TextField, Typography } from "@mui/material";
import { type Cart, clearCart, getCart } from "../../../api/cart";
import { type CouponPreview, createOrder, type DeliveryAddress, getMyAddresses, previewCoupon } from "../../../api/axios";

const formatAddress = (a: DeliveryAddress) =>
  `${a.recipient}, ${a.phone}, ${a.line1}${a.line2 ? `, ${a.line2}` : ""}, ${a.city}, ${a.state} ${a.postalCode}, ${a.country}`;

export default function CheckoutPage() {
  const [cart, setCart] = useState<Cart | null>(null);
  const [addresses, setAddresses] = useState<DeliveryAddress[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [address, setAddress] = useState("");
  const [couponInput, setCouponInput] = useState("");
  const [couponPreview, setCouponPreview] = useState<CouponPreview | null>(null);
  const [couponMessage, setCouponMessage] = useState("");
  const [couponError, setCouponError] = useState("");
  const [applyingCoupon, setApplyingCoupon] = useState(false);
  const nav = useNavigate();

  useEffect(() => {
    if (!sessionStorage.getItem("kkart-token")) {
      nav(`/login?next=${encodeURIComponent("/checkout")}`, { replace: true });
      return;
    }
    Promise.all([getCart(), getMyAddresses().catch(() => [])])
      .then(([currentCart, saved]) => {
        setCart(currentCart);
        setAddresses(saved);
        const selected = saved.find((a) => a.defaultAddress) || saved[0];
        if (selected) setAddress(formatAddress(selected));
      })
      .catch(() => setError("Could not load your cart."))
      .finally(() => setLoading(false));
  }, [nav]);

  const applyCoupon = async () => {
    if (!cart || !couponInput.trim()) return;
    setApplyingCoupon(true);
    setCouponError("");
    setCouponMessage("");
    try {
      const preview = await previewCoupon(couponInput.trim(), Number(cart.total));
      setCouponPreview(preview);
      setCouponInput(preview.code);
      setCouponMessage(preview.message);
    } catch (cause) {
      setCouponPreview(null);
      const message = (cause as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setCouponError(message || "Could not apply this coupon.");
    } finally {
      setApplyingCoupon(false);
    }
  };

  const removeCoupon = () => {
    setCouponPreview(null);
    setCouponMessage("");
    setCouponError("");
    setCouponInput("");
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!cart?.items.length) return;
    if (!address.trim()) {
      setError("Enter a delivery address.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const order = await createOrder(
        cart.items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        address,
        couponPreview?.code,
      );
      let cartCleared = true;
      try {
        await clearCart();
      } catch {
        cartCleared = false;
      }
      nav(
        `/orders?placed=${encodeURIComponent(order.orderNumber)}${cartCleared ? "" : "&cartClearWarning=1"}`,
        { replace: true },
      );
    } catch (err) {
      const message = (err as { response?: { data?: { message?: string } } }).response?.data?.message;
      setError(message || "Order could not be placed. Check stock and try again.");
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return <Box sx={{ display: "grid", minHeight: "45vh", placeItems: "center" }}><CircularProgress /></Box>;
  }

  const finalTotal = couponPreview ? couponPreview.finalTotal : Number(cart?.total ?? 0);

  return (
    <Container maxWidth="md" sx={{ py: 5 }}>
      <Typography variant="h4" sx={{ fontWeight: 800, mb: 3 }}>Checkout</Typography>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {!cart?.items.length ? (
        <Paper sx={{ p: 4, textAlign: "center" }}>
          <Typography sx={{ mb: 2 }}>Your cart is empty.</Typography>
          <Button component={Link} to="/products" variant="contained">Browse products</Button>
        </Paper>
      ) : (
        <Stack direction={{ xs: "column", md: "row" }} spacing={3} sx={{ alignItems: "flex-start" }}>
          <Paper sx={{ p: 3, flex: 1, width: "100%" }}>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>Delivery details</Typography>
            <Stack component="form" id="checkout-form" spacing={2} onSubmit={submit}>
              {addresses.length > 0 && (
                <TextField
                  select
                  label="Choose a saved address"
                  value={addresses.find((a) => formatAddress(a) === address)?.id ?? "custom"}
                  onChange={(e) => {
                    const chosen = addresses.find((a) => a.id === Number(e.target.value));
                    if (chosen) setAddress(formatAddress(chosen));
                  }}
                >
                  <MenuItem value="custom">Enter a different address</MenuItem>
                  {addresses.map((a) => (
                    <MenuItem key={a.id} value={a.id}>
                      {a.label}: {a.line1}, {a.city} {a.postalCode}{a.defaultAddress ? " · Default" : ""}
                    </MenuItem>
                  ))}
                </TextField>
              )}
              <TextField
                label="Full delivery address"
                required
                multiline
                minRows={3}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                helperText="Include recipient name, street, city, state, postal code, and phone."
              />
              <Typography variant="body2" color="text.secondary">Payment: Cash on delivery</Typography>
              <Button type="submit" variant="contained" size="large" disabled={busy}>
                {busy ? "Placing order…" : "Place order"}
              </Button>
            </Stack>
          </Paper>

          <Paper sx={{ p: 3, width: { xs: "100%", md: 340 } }}>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>Order summary</Typography>
            {cart.items.map((i) => (
              <Stack key={i.productId} direction="row" sx={{ justifyContent: "space-between", mb: 1 }}>
                <Typography variant="body2">{i.name} × {i.quantity}</Typography>
                <Typography variant="body2">₹{Number(i.lineTotal).toLocaleString("en-IN")}</Typography>
              </Stack>
            ))}
            <Stack direction="row" spacing={1} sx={{ mt: 2, pt: 2, borderTop: "1px solid", borderColor: "divider" }}>
              <TextField
                size="small"
                label="Promo code"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                disabled={Boolean(couponPreview)}
                fullWidth
              />
              {couponPreview ? (
                <Button variant="outlined" color="inherit" onClick={removeCoupon}>Remove</Button>
              ) : (
                <Button variant="outlined" disabled={applyingCoupon || !couponInput.trim()} onClick={() => void applyCoupon()}>
                  {applyingCoupon ? "…" : "Apply"}
                </Button>
              )}
            </Stack>
            {couponMessage && <Alert severity="success" sx={{ mt: 1 }}>{couponMessage}</Alert>}
            {couponError && <Alert severity="error" sx={{ mt: 1 }}>{couponError}</Alert>}
            {couponPreview && (
              <Stack direction="row" sx={{ justifyContent: "space-between", mt: 1.5, color: "success.main" }}>
                <Typography variant="body2">Discount ({couponPreview.code})</Typography>
                <Typography variant="body2">−₹{Number(couponPreview.discountAmount).toLocaleString("en-IN")}</Typography>
              </Stack>
            )}
            <Stack direction="row" sx={{ justifyContent: "space-between", borderTop: "1px solid", borderColor: "divider", pt: 2, mt: 2 }}>
              <Typography sx={{ fontWeight: 700 }}>Total</Typography>
              <Typography sx={{ fontWeight: 800 }}>₹{Number(finalTotal).toLocaleString("en-IN")}</Typography>
            </Stack>
          </Paper>
        </Stack>
      )}
    </Container>
  );
}
