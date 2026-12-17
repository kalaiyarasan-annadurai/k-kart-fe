import { useEffect, useState } from "react";
import { Alert, Button, Chip, Container, Paper, Stack, Typography } from "@mui/material";
import { Link, useSearchParams } from "react-router-dom";
import { cancelOrder, getMyOrders, type Order } from "../../api/axios";

const statusColor = (status: string): "default" | "primary" | "info" | "success" | "error" => {
  switch (status) {
    case "PLACED":
    case "CREATED":
      return "primary";
    case "CONFIRMED":
    case "SHIPPED":
      return "info";
    case "DELIVERED":
      return "success";
    case "CANCELLED":
      return "error";
    default:
      return "default";
  }
};

export default function OrdersPage() {
  const [params] = useSearchParams();
  const placed = params.get("placed");
  const cartClearWarning = params.get("cartClearWarning");
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [notice, setNotice] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);

  useEffect(() => {
    getMyOrders()
      .then(setOrders)
      .catch(() => setError("Sign in to see your orders."));
  }, []);

  const handleCancel = async (order: Order) => {
    setBusyId(order.id);
    setActionError("");
    setNotice("");
    try {
      const updated = await cancelOrder(order.id);
      setOrders((current) => current.map((item) => (item.id === updated.id ? updated : item)));
      setNotice(`Order ${order.orderNumber} was cancelled and reserved stock was restored.`);
    } catch (cause) {
      const message = (cause as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setActionError(message || "Could not cancel this order.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <Container maxWidth="md" sx={{ py: 5 }}>
      <Typography variant="h4" sx={{ fontWeight: 800, mb: 3 }}>My orders</Typography>
      {placed && <Alert severity="success" sx={{ mb: 2 }}>Order {placed} was placed successfully.</Alert>}
      {cartClearWarning && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          Your order was placed, though your cart could not be cleared automatically.
        </Alert>
      )}
      {notice && <Alert severity="success" onClose={() => setNotice("")} sx={{ mb: 2 }}>{notice}</Alert>}
      {actionError && <Alert severity="error" onClose={() => setActionError("")} sx={{ mb: 2 }}>{actionError}</Alert>}
      {error && (
        <Alert severity="info" action={<Button component={Link} to="/login?next=%2Forders">Sign in</Button>}>
          {error}
        </Alert>
      )}
      {!error && orders.length === 0 && (
        <Paper sx={{ p: 5, textAlign: "center" }}>
          <Typography variant="h6" sx={{ mb: 2 }}>No orders yet</Typography>
          <Button component={Link} to="/products" variant="contained">Browse products</Button>
        </Paper>
      )}
      <Stack spacing={2}>
        {orders.map((o) => {
          const canCancel = o.status === "CREATED" || o.status === "PLACED";
          return (
            <Paper key={o.id} sx={{ p: 3 }}>
              <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", gap: 1 }}>
                <Typography sx={{ fontWeight: 700 }}>{o.orderNumber}</Typography>
                <Chip size="small" color={statusColor(o.status)} label={o.status} />
              </Stack>
              <Typography color="text.secondary" sx={{ mt: 1 }}>
                {new Date(o.createdAt).toLocaleString()} · {o.totalItems} items
              </Typography>
              {o.items.map((i) => (
                <Typography key={i.productId} variant="body2" sx={{ mt: 1 }}>
                  {i.productName} × {i.quantity} — ₹{Number(i.totalPrice).toLocaleString("en-IN")}
                </Typography>
              ))}
              <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", mt: 2, gap: 1 }}>
                <Stack spacing={0.25}>
                  {Boolean(o.discountAmount && o.discountAmount > 0) && (
                    <Typography variant="caption" color="success.main">
                      Coupon {o.couponCode} applied (−₹{Number(o.discountAmount).toLocaleString("en-IN")} off ₹{Number(o.subtotalAmount ?? o.totalAmount).toLocaleString("en-IN")})
                    </Typography>
                  )}
                  <Typography sx={{ fontWeight: 800 }}>
                    Total ₹{Number(o.totalAmount).toLocaleString("en-IN")}
                  </Typography>
                </Stack>
                {canCancel && (
                  <Button
                    color="error"
                    variant="outlined"
                    size="small"
                    disabled={busyId === o.id}
                    onClick={() => void handleCancel(o)}
                  >
                    {busyId === o.id ? "Cancelling…" : "Cancel order"}
                  </Button>
                )}
              </Stack>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                Deliver to: {o.shippingAddress}
              </Typography>
            </Paper>
          );
        })}
      </Stack>
    </Container>
  );
}
