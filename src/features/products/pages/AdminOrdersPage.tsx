import { type FormEvent, useCallback, useEffect, useState } from "react";
import { Alert, Button, Chip, Container, Divider, MenuItem, Paper, Stack, TextField, Typography } from "@mui/material";
import { Link } from "react-router-dom";
import {
  type Account,
  type Coupon,
  createAdminCoupon,
  deleteAdminCoupon,
  getAccount,
  getAdminCoupons,
  getAdminOrders,
  type Order,
  updateOrderStatus,
} from "../../../api/axios";

const filterStatuses = ["ALL", "PLACED", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"];

const allowedNext = (status: string): string[] => {
  switch (status) {
    case "CREATED":
      return ["PLACED", "CONFIRMED", "CANCELLED"];
    case "PLACED":
      return ["CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"];
    case "CONFIRMED":
      return ["SHIPPED", "DELIVERED", "CANCELLED"];
    case "SHIPPED":
      return ["DELIVERED"];
    default:
      return [];
  }
};

export default function AdminOrdersPage() {
  const [user, setUser] = useState<Account | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [discountType, setDiscountType] = useState<"PERCENT" | "FLAT">("PERCENT");
  const [discountValue, setDiscountValue] = useState("10");
  const [minOrderAmount, setMinOrderAmount] = useState("0");
  const [couponBusy, setCouponBusy] = useState(false);

  const refresh = useCallback(async (filter = statusFilter) => {
    try {
      const [acct, list, couponList] = await Promise.all([
        getAccount(),
        getAdminOrders(filter === "ALL" ? undefined : filter),
        getAdminCoupons(),
      ]);
      setUser(acct);
      setOrders(list);
      setCoupons(couponList);
      setError("");
    } catch {
      setError("Sign in with an administrator account to manage orders and coupons.");
    }
  }, [statusFilter]);

  useEffect(() => {
    queueMicrotask(() => { void refresh(); });
  }, [refresh]);

  const changeStatus = async (order: Order, nextStatus: string) => {
    if (!nextStatus || nextStatus === order.status) return;
    setBusyId(order.id);
    setError("");
    setNotice("");
    try {
      const updated = await updateOrderStatus(order.id, nextStatus);
      setOrders((current) => current.map((o) => (o.id === updated.id ? updated : o)));
      setNotice(`Updated ${order.orderNumber} to ${updated.status}.`);
    } catch (cause) {
      const message = (cause as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(message || "Could not update order status.");
    } finally {
      setBusyId(null);
    }
  };

  const addCoupon = async (event: FormEvent) => {
    event.preventDefault();
    setCouponBusy(true);
    setError("");
    setNotice("");
    try {
      const created = await createAdminCoupon({
        code: code.trim().toUpperCase(),
        description: description.trim(),
        discountType,
        discountValue: Number(discountValue),
        minOrderAmount: Number(minOrderAmount || 0),
        active: true,
      });
      setCoupons((current) => [created, ...current]);
      setCode("");
      setDescription("");
      setNotice(`Created coupon ${created.code}.`);
    } catch (cause) {
      const message = (cause as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(message || "Could not create coupon.");
    } finally {
      setCouponBusy(false);
    }
  };

  const removeCoupon = async (coupon: Coupon) => {
    setError("");
    setNotice("");
    try {
      await deleteAdminCoupon(coupon.id);
      setCoupons((current) => current.filter((c) => c.id !== coupon.id));
      setNotice(`Deleted coupon ${coupon.code}.`);
    } catch {
      setError("Could not delete coupon.");
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 5 }}>
      <Stack direction={{ xs: "column", sm: "row" }} sx={{ justifyContent: "space-between", alignItems: { sm: "center" }, mb: 3, gap: 2 }}>
        <Typography variant="h4" sx={{ fontWeight: 800 }}>Order & coupon management</Typography>
        <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
          <TextField
            select
            size="small"
            label="Filter status"
            value={statusFilter}
            onChange={(e) => {
              const next = e.target.value;
              setStatusFilter(next);
              void refresh(next);
            }}
            sx={{ minWidth: 160 }}
          >
            {filterStatuses.map((status) => (
              <MenuItem key={status} value={status}>{status}</MenuItem>
            ))}
          </TextField>
          <Button component={Link} to="/admin/products" variant="outlined">Manage products</Button>
        </Stack>
      </Stack>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {notice && <Alert severity="success" onClose={() => setNotice("")} sx={{ mb: 2 }}>{notice}</Alert>}
      {user && user.role !== "ADMIN" && (
        <Alert severity="warning" sx={{ mb: 2 }}>This account does not have administrator access.</Alert>
      )}

      {!error && orders.length === 0 ? (
        <Paper sx={{ p: 4, textAlign: "center" }}>
          <Typography color="text.secondary">No orders found for this filter.</Typography>
        </Paper>
      ) : (
        <Stack spacing={2}>
          {orders.map((order) => {
            const nextOptions = allowedNext(order.status);
            return (
              <Paper key={order.id} sx={{ p: 2.5 }}>
                <Stack direction={{ xs: "column", sm: "row" }} sx={{ justifyContent: "space-between", alignItems: { sm: "center" }, gap: 1.5 }}>
                  <Stack spacing={0.5}>
                    <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                      <Typography sx={{ fontWeight: 750 }}>{order.orderNumber}</Typography>
                      <Chip size="small" label={order.status} color={order.status === "CANCELLED" ? "error" : order.status === "DELIVERED" ? "success" : "primary"} />
                      {order.couponCode && <Chip size="small" variant="outlined" label={order.couponCode} />}
                    </Stack>
                    <Typography variant="body2" color="text.secondary">
                      User #{order.userId ?? "—"} · {new Date(order.createdAt).toLocaleString()} · {order.totalItems} items · ₹{Number(order.totalAmount).toLocaleString("en-IN")}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Deliver to: {order.shippingAddress}
                    </Typography>
                  </Stack>
                  {nextOptions.length > 0 && (
                    <TextField
                      select
                      size="small"
                      label="Update status"
                      value=""
                      disabled={busyId === order.id}
                      onChange={(e) => void changeStatus(order, e.target.value)}
                      sx={{ minWidth: 180 }}
                    >
                      {nextOptions.map((option) => (
                        <MenuItem key={option} value={option}>{option}</MenuItem>
                      ))}
                    </TextField>
                  )}
                </Stack>
              </Paper>
            );
          })}
        </Stack>
      )}

      <Divider sx={{ my: 4 }} />
      <Typography variant="h5" sx={{ fontWeight: 800, mb: 2 }}>Promo coupons</Typography>
      <Paper sx={{ p: 2.5, mb: 2 }}>
        <Stack component="form" direction={{ xs: "column", md: "row" }} spacing={1.5} onSubmit={(e) => void addCoupon(e)}>
          <TextField size="small" label="Code" required value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} />
          <TextField size="small" label="Description" required value={description} onChange={(e) => setDescription(e.target.value)} sx={{ flex: 1 }} />
          <TextField select size="small" label="Type" value={discountType} onChange={(e) => setDiscountType(e.target.value as "PERCENT" | "FLAT")} sx={{ minWidth: 120 }}>
            <MenuItem value="PERCENT">Percent</MenuItem>
            <MenuItem value="FLAT">Flat (₹)</MenuItem>
          </TextField>
          <TextField size="small" type="number" label="Value" required value={discountValue} onChange={(e) => setDiscountValue(e.target.value)} slotProps={{ htmlInput: { min: 0.01, step: 0.01 } }} sx={{ width: 110 }} />
          <TextField size="small" type="number" label="Min order (₹)" value={minOrderAmount} onChange={(e) => setMinOrderAmount(e.target.value)} slotProps={{ htmlInput: { min: 0, step: 1 } }} sx={{ width: 130 }} />
          <Button type="submit" variant="contained" disabled={couponBusy}>Create</Button>
        </Stack>
      </Paper>
      <Stack spacing={1.5}>
        {coupons.map((coupon) => (
          <Paper key={coupon.id} sx={{ p: 2, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 2 }}>
            <Stack>
              <Typography sx={{ fontWeight: 700 }}>
                {coupon.code} · {coupon.discountType === "PERCENT" ? `${coupon.discountValue}%` : `₹${coupon.discountValue}`}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {coupon.description} · Min ₹{Number(coupon.minOrderAmount).toLocaleString("en-IN")} · Used {coupon.usedCount}{coupon.usageLimit ? `/${coupon.usageLimit}` : ""}
              </Typography>
            </Stack>
            <Button color="error" size="small" onClick={() => void removeCoupon(coupon)}>Delete</Button>
          </Paper>
        ))}
      </Stack>
    </Container>
  );
}
