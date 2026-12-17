import { useEffect, useMemo, useState } from "react";
import { Alert, Box, Button, Card, CardContent, Chip, CircularProgress, Container, Dialog, DialogActions, DialogContent, DialogTitle, Divider, Grid, IconButton, MenuItem, Paper, Rating, Stack, TextField, Typography } from "@mui/material";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import AccountCircleOutlinedIcon from "@mui/icons-material/AccountCircleOutlined";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined";
import CreditCardOutlinedIcon from "@mui/icons-material/CreditCardOutlined";
import RedeemOutlinedIcon from "@mui/icons-material/RedeemOutlined";
import NotificationsNoneOutlinedIcon from "@mui/icons-material/NotificationsNoneOutlined";
import RateReviewOutlinedIcon from "@mui/icons-material/RateReviewOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import { type Account, type AddressInput, type Coupon, type DeliveryAddress, deleteProductReview, getAccount, getActiveCoupons, getMyAddresses, getMyNotifications, getMyReviews, markAllNotificationsRead, markNotificationRead, notifyNotificationsChanged, updateAccount, saveMyAddress, deleteMyAddress, getMyOrders, type MyReview, type Order, type UserNotification } from "../../api/axios";
import { type Cart, getCart } from "../../api/cart";

const emptyAddress: AddressInput = { label: "HOME", recipient: "", phone: "", line1: "", line2: "", city: "", state: "", postalCode: "", country: "India", defaultAddress: false };
const errorMessage = (cause: unknown, fallback: string) => {
  if (typeof cause !== "object" || cause === null) return fallback;
  const message = (cause as { response?: { data?: { message?: unknown } } }).response?.data?.message;
  return typeof message === "string" ? message : fallback;
};
const rupees = (value: number) => `₹${Number(value || 0).toLocaleString("en-IN")}`;
const sections = [
  { id: "profile", label: "Personal information", icon: <AccountCircleOutlinedIcon /> },
  { id: "addresses", label: "Manage addresses", icon: <LocationOnOutlinedIcon /> },
  { id: "activity", label: "Orders and cart", icon: <ShoppingBagOutlinedIcon /> },
  { id: "payments", label: "Payments and gift cards", icon: <CreditCardOutlinedIcon /> },
  { id: "offers", label: "Coupons and offers", icon: <RedeemOutlinedIcon /> },
  { id: "notifications", label: "Notifications", icon: <NotificationsNoneOutlinedIcon /> },
  { id: "reviews", label: "Reviews and ratings", icon: <RateReviewOutlinedIcon /> },
];

export default function AccountPage() {
  const [searchParams] = useSearchParams();
  const initialSection = searchParams.get("section");
  const [user, setUser] = useState<Account | null>(null);
  const [addresses, setAddresses] = useState<DeliveryAddress[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [reviews, setReviews] = useState<MyReview[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [notifications, setNotifications] = useState<UserNotification[]>([]);
  const [cart, setCart] = useState<Cart | null>(null);
  const [section, setSection] = useState(() =>
    sections.some((item) => item.id === initialSection) ? initialSection! : "profile",
  );
  const [loadError, setLoadError] = useState("");
  const [busy, setBusy] = useState(true);
  const [editing, setEditing] = useState(false);
  const [addressDialog, setAddressDialog] = useState(false);
  const [editId, setEditId] = useState<number | undefined>();
  const [address, setAddress] = useState<AddressInput>(emptyAddress);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const nav = useNavigate();

  useEffect(() => {
    const requested = searchParams.get("section");
    if (requested && sections.some((item) => item.id === requested)) {
      queueMicrotask(() => setSection(requested));
    }
  }, [searchParams]);

  const refresh = async () => {
    setBusy(true); setLoadError("");
    try {
      const account = await getAccount(); setUser(account); setName(account.fullName); setPhone(account.phone || "");
      const results = await Promise.allSettled([getMyAddresses(), getMyOrders(), getCart(), getMyReviews(), getActiveCoupons(), getMyNotifications()]);
      if (results[0].status === "fulfilled") setAddresses(results[0].value);
      if (results[1].status === "fulfilled") setOrders(results[1].value);
      if (results[2].status === "fulfilled") setCart(results[2].value);
      if (results[3].status === "fulfilled") setReviews(results[3].value);
      if (results[4].status === "fulfilled") setCoupons(results[4].value);
      if (results[5].status === "fulfilled") setNotifications(results[5].value.items);
    } catch { setLoadError("Sign in to view and manage your account."); }
    finally { setBusy(false); }
  };
  useEffect(() => { queueMicrotask(() => { void refresh(); }); }, []);
  const recentOrders = useMemo(() => orders.slice(0, 3), [orders]);

  const saveProfile = async () => {
    setError(""); setMessage("");
    try { const updated = await updateAccount({ fullName: name, phone }); setUser(updated); setEditing(false); setMessage("Your profile details were updated."); }
    catch (e) { setError(errorMessage(e, "Could not update your details. Please try again.")); }
  };
  const openAddress = (item?: DeliveryAddress) => {
    setEditId(item?.id); setAddress(item ? { label: item.label, recipient: item.recipient, phone: item.phone, line1: item.line1, line2: item.line2 || "", city: item.city, state: item.state, postalCode: item.postalCode, country: item.country, defaultAddress: item.defaultAddress } : { ...emptyAddress, defaultAddress: addresses.length === 0 });
    setError(""); setAddressDialog(true);
  };
  const submitAddress = async () => {
    setError("");
    try { await saveMyAddress(address, editId); setAddressDialog(false); setMessage(editId ? "Address updated." : "Address added."); setAddresses(await getMyAddresses()); }
    catch (e) { setError(errorMessage(e, "Could not save this address. Check the required fields.")); }
  };
  const removeAddress = async (id: number) => {
    try { await deleteMyAddress(id); setAddresses(await getMyAddresses()); setMessage("Address removed."); }
    catch { setError("Could not remove this address. Please try again."); }
  };
  const removeReview = async (review: MyReview) => {
    try {
      await deleteProductReview(review.productId, review.id);
      setReviews((current) => current.filter((item) => item.id !== review.id));
      setMessage("Review removed.");
    } catch {
      setError("Could not remove this review. Please try again.");
    }
  };
  const readNotification = async (id: number) => {
    try {
      const updated = await markNotificationRead(id);
      setNotifications((current) => current.map((n) => (n.id === id ? updated : n)));
      notifyNotificationsChanged();
    } catch {
      setError("Could not update notification status.");
    }
  };
  const readAllNotifications = async () => {
    try {
      await markAllNotificationsRead();
      setNotifications((current) => current.map((n) => ({ ...n, read: true })));
      notifyNotificationsChanged();
      setMessage("All notifications marked as read.");
    } catch {
      setError("Could not mark notifications as read.");
    }
  };

  if (busy) return <Container  maxWidth="lg" sx={{ ...({ py: 7, textAlign: "center" }) }}><CircularProgress /></Container>;
  if (loadError || !user) return <Container  maxWidth="md" sx={{ ...({ py: 5 }) }}><Alert severity="info" action={<Button component={Link} to={`/login?next=${encodeURIComponent("/account")}`}>Sign in</Button>}>{loadError || "Sign in to view your account."}</Alert></Container>;

  return <Container  maxWidth="xl" sx={{ ...({ py: { xs: 2, md: 4 } }) }}>
    <Typography variant="h4" sx={{ fontWeight: 800, mb: 0.5 }} color="#172337" >My account</Typography>
    <Typography color="text.secondary" sx={{ mb: 3 }}>Manage your profile, delivery addresses and shopping activity.</Typography>
    {message && <Alert severity="success" onClose={() => setMessage("")} sx={{ mb: 2 }}>{message}</Alert>}{error && !addressDialog && <Alert severity="error" onClose={() => setError("")} sx={{ mb: 2 }}>{error}</Alert>}
    <Grid container spacing={2.5} sx={{ alignItems: "flex-start" }}>
      <Grid size={{ xs: 12, md: 3 }}>
        <Paper variant="outlined" sx={{ overflow: "hidden", borderColor: "#e5e9ef" }}>
          <Box sx={{ p: 2, bgcolor: "#2874f0", color: "white" }}><Typography variant="body2">Hello,</Typography><Typography sx={{ fontWeight: 750 }}>{user.fullName}</Typography></Box>
          <Stack>{sections.map(item => <Button key={item.id} onClick={() => { setSection(item.id); setError(""); }} startIcon={item.icon} sx={{ justifyContent: "flex-start", textTransform: "none", borderRadius: 0, px: 2, py: 1.5, color: section === item.id ? "#2874f0" : "#303b4b", bgcolor: section === item.id ? "#f1f6ff" : "white", fontWeight: section === item.id ? 700 : 500 }}>{item.label}</Button>)}</Stack>
          <Divider /><Button fullWidth sx={{ py: 1.5 }} onClick={() => { sessionStorage.removeItem("kkart-token"); window.dispatchEvent(new Event("kkart-auth-changed")); nav("/"); }}>Sign out</Button>
        </Paper>
      </Grid>
      <Grid size={{ xs: 12, md: 9 }}>
        {section === "profile" && <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderColor: "#e5e9ef" }}>
          <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", mb: 2 }}  ><Typography variant="h6" sx={{ fontWeight: 750 }}>Personal information</Typography>{!editing && <Button startIcon={<EditOutlinedIcon />} onClick={() => setEditing(true)}>Edit</Button>}</Stack>
          {editing ? <Stack spacing={2} sx={{ maxWidth: 520 }}><TextField label="Full name" value={name} onChange={e => setName(e.target.value)} required/><TextField label="Email address" value={user.email} disabled helperText="Email changes require account verification."/><TextField label="Mobile number" value={phone} onChange={e => setPhone(e.target.value)} placeholder="+91 98765 43210"/><Stack direction="row" spacing={1}><Button variant="contained" onClick={saveProfile}>Save changes</Button><Button onClick={() => {setEditing(false);setName(user.fullName);setPhone(user.phone || "");}}>Cancel</Button></Stack></Stack> : <Stack spacing={2}><Box><Typography variant="caption" color="text.secondary">Full name</Typography><Typography>{user.fullName}</Typography></Box><Box><Typography variant="caption" color="text.secondary">Email address</Typography><Typography>{user.email}</Typography></Box><Box><Typography variant="caption" color="text.secondary">Mobile number</Typography><Typography>{user.phone || "Add a mobile number"}</Typography></Box><Box><Typography variant="caption" color="text.secondary">Account type</Typography><Typography>{user.role.toLowerCase()}</Typography></Box></Stack>}
          <Divider sx={{ my: 3 }}/><Stack direction={{ xs: "column", sm: "row" }} spacing={1}><Button component={Link} to="/orders" variant="outlined">View orders</Button><Button component={Link} to="/wishlist" variant="outlined">Saved items</Button>{user.role === "ADMIN" && <><Button component={Link} to="/admin/products">Manage products</Button><Button component={Link} to="/admin/orders">Manage orders</Button></>}</Stack>
        </Paper>}
        {section === "addresses" && <Stack spacing={2}><Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center" }} ><Box><Typography variant="h6" sx={{ fontWeight: 750 }}>Manage addresses</Typography><Typography color="text.secondary" variant="body2">Add delivery locations and choose your default address.</Typography></Box><Button variant="contained" startIcon={<AddIcon />} onClick={() => openAddress()}>Add address</Button></Stack>
          {addresses.length === 0 ? <Paper variant="outlined" sx={{ p: 5, textAlign: "center" }}><LocationOnOutlinedIcon color="disabled" sx={{ fontSize: 44 }}/><Typography sx={{ fontWeight: 700, mt: 1 }} >No saved addresses</Typography><Typography color="text.secondary" sx={{ mb: 2 }}>Add an address to make checkout faster.</Typography><Button variant="contained" onClick={() => openAddress()}>Add your first address</Button></Paper> : addresses.map(item => <Paper key={item.id} variant="outlined" sx={{ p: 2.5 }}><Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "flex-start" }} ><Box><Stack direction="row" spacing={1} sx={{ alignItems: "center", mb: 1 }} ><Chip size="small" label={item.label}/>{item.defaultAddress && <Chip size="small" color="primary" label="DEFAULT"/>}</Stack><Typography sx={{ fontWeight: 700 }}>{item.recipient} · {item.phone}</Typography><Typography>{item.line1}{item.line2 ? `, ${item.line2}` : ""}</Typography><Typography>{item.city}, {item.state} {item.postalCode}</Typography><Typography>{item.country}</Typography></Box><Stack direction="row"><IconButton aria-label="Edit address" onClick={() => openAddress(item)}><EditOutlinedIcon/></IconButton><IconButton aria-label="Delete address" onClick={() => void removeAddress(item.id)}><DeleteIcon/></IconButton></Stack></Stack></Paper>)}</Stack>}
        {section === "activity" && <Stack spacing={2}><Typography variant="h6" sx={{ fontWeight: 750 }}>Orders and cart</Typography><Grid container spacing={2}><Grid size={{ xs: 12, sm: 6 }}><Card variant="outlined"><CardContent><Stack direction="row" spacing={1} sx={{ alignItems: "center" }}><ShoppingBagOutlinedIcon color="primary"/><Typography sx={{ fontWeight: 700 }}>Orders</Typography></Stack><Typography variant="h4" sx={{ fontWeight: 800, mt: 1 }} >{orders.length}</Typography><Typography color="text.secondary" variant="body2" sx={{ mb: 2 }}>Orders placed from your account</Typography><Button component={Link} to="/orders">View all orders</Button></CardContent></Card></Grid><Grid size={{ xs: 12, sm: 6 }}><Card variant="outlined"><CardContent><Stack direction="row" spacing={1} sx={{ alignItems: "center" }}><ShoppingCartOutlinedIcon color="primary"/><Typography sx={{ fontWeight: 700 }}>Shopping cart</Typography></Stack><Typography variant="h4" sx={{ fontWeight: 800, mt: 1 }} >{cart?.items?.length || 0} items</Typography><Typography color="text.secondary" variant="body2" sx={{ mb: 2 }}>Current total: {rupees(cart?.total || 0)}</Typography><Button component={Link} to="/cart">Open cart</Button></CardContent></Card></Grid></Grid>
          {recentOrders.length > 0 && <><Typography sx={{ fontWeight: 700, mt: 1 }} >Recent orders</Typography>{recentOrders.map(order => <Paper key={order.id} variant="outlined" sx={{ p: 2 }}><Stack direction="row" sx={{ justifyContent: "space-between" }}><Typography sx={{ fontWeight: 700 }}>{order.orderNumber}</Typography><Chip size="small" label={order.status}/></Stack><Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>{order.totalItems} items · {rupees(order.totalAmount)} · {new Date(order.createdAt).toLocaleDateString()}</Typography></Paper>)}</>}
        </Stack>}
        {section === "payments" && <Stack spacing={2}><Typography variant="h6" sx={{ fontWeight: 750 }}>Payments and gift cards</Typography><Paper variant="outlined" sx={{ p: 2.5 }}><Typography sx={{ fontWeight: 700 }}>Saved UPI IDs</Typography><Typography color="text.secondary" variant="body2" sx={{ mt: 0.5 }}>UPI handle management and payment processing are not connected to this app yet. Never enter or save a UPI PIN here.</Typography><Button component={Link} to="/checkout" sx={{ mt: 1 }}>Continue to checkout</Button></Paper><Paper variant="outlined" sx={{ p: 2.5 }}><Typography sx={{ fontWeight: 700 }}>Gift card balance</Typography><Typography color="text.secondary" variant="body2" sx={{ mt: 0.5 }}>There is no gift-card issuer or stored-value ledger connected, so no redeemable balance is shown.</Typography></Paper></Stack>}
        {section === "offers" && <Stack spacing={2}>
          <Typography variant="h6" sx={{ fontWeight: 750 }}>Coupons and offers</Typography>
          {coupons.length === 0 ? (
            <Paper variant="outlined" sx={{ p: 2.5 }}>
              <Typography color="text.secondary">No active coupons are available right now. Check back soon or browse our products.</Typography>
              <Button component={Link} to="/products" sx={{ mt: 1 }}>Browse products</Button>
            </Paper>
          ) : coupons.map((coupon) => (
            <Paper key={coupon.id} variant="outlined" sx={{ p: 2.5 }}>
              <Stack direction={{ xs: "column", sm: "row" }} sx={{ justifyContent: "space-between", alignItems: { sm: "center" }, gap: 1 }}>
                <Box>
                  <Stack direction="row" spacing={1} sx={{ alignItems: "center", mb: 0.5 }}>
                    <Chip size="small" color="primary" label={coupon.code} />
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>
                      {coupon.discountType === "PERCENT" ? `${coupon.discountValue}% OFF` : `₹${Number(coupon.discountValue).toLocaleString("en-IN")} OFF`}
                    </Typography>
                  </Stack>
                  <Typography variant="body2">{coupon.description}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    Min order: ₹{Number(coupon.minOrderAmount).toLocaleString("en-IN")}
                    {coupon.maxDiscountAmount ? ` · Max discount ₹${Number(coupon.maxDiscountAmount).toLocaleString("en-IN")}` : ""}
                    {coupon.expiresAt ? ` · Expires ${new Date(coupon.expiresAt).toLocaleDateString()}` : ""}
                  </Typography>
                </Box>
                <Button
                  size="small"
                  variant="outlined"
                  onClick={() => {
                    void navigator.clipboard?.writeText(coupon.code);
                    setMessage(`Copied coupon code ${coupon.code}`);
                  }}
                >
                  Copy code
                </Button>
              </Stack>
            </Paper>
          ))}
        </Stack>}
        {section === "notifications" && <Stack spacing={2}>
          <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center" }}>
            <Typography variant="h6" sx={{ fontWeight: 750 }}>Notifications</Typography>
            {notifications.some((n) => !n.read) && (
              <Button size="small" onClick={() => void readAllNotifications()}>Mark all read</Button>
            )}
          </Stack>
          {notifications.length === 0 ? (
            <Paper variant="outlined" sx={{ p: 2.5 }}>
              <Typography color="text.secondary">You have no notifications yet. Order updates and review replies will appear here.</Typography>
            </Paper>
          ) : notifications.map((item) => (
            <Paper key={item.id} variant="outlined" sx={{ p: 2.5, bgcolor: item.read ? "white" : "#f7faff" }}>
              <Stack direction={{ xs: "column", sm: "row" }} sx={{ justifyContent: "space-between", alignItems: { sm: "center" }, gap: 1 }}>
                <Box>
                  <Stack direction="row" spacing={1} sx={{ alignItems: "center", mb: 0.5 }}>
                    <Chip size="small" label={item.type} color={item.read ? "default" : "primary"} />
                    <Typography sx={{ fontWeight: 700 }}>{item.title}</Typography>
                  </Stack>
                  <Typography variant="body2">{item.message}</Typography>
                  <Typography variant="caption" color="text.secondary">{new Date(item.createdAt).toLocaleString()}</Typography>
                </Box>
                <Stack direction="row" spacing={1}>
                  {item.link && <Button component={Link} to={item.link} size="small">View</Button>}
                  {!item.read && <Button size="small" variant="outlined" onClick={() => void readNotification(item.id)}>Mark read</Button>}
                </Stack>
              </Stack>
            </Paper>
          ))}
        </Stack>}
        {section === "reviews" && <Stack spacing={2}>
          <Typography variant="h6" sx={{ fontWeight: 750 }}>Reviews and ratings</Typography>
          {reviews.length === 0 ? (
            <Paper variant="outlined" sx={{ p: 3 }}>
              <Typography color="text.secondary">You have not written any product reviews yet. Verified buyers can review products from any product page.</Typography>
              <Button component={Link} to="/orders" sx={{ mt: 1 }}>View your orders</Button>
            </Paper>
          ) : reviews.map((review) => (
            <Paper key={review.id} variant="outlined" sx={{ p: 2.5 }}>
              <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "flex-start", gap: 1 }}>
                <Box>
                  <Button component={Link} to={`/products/${review.productId}`} sx={{ p: 0, textTransform: "none", fontWeight: 750 }}>{review.productName}</Button>
                  <Stack direction="row" spacing={1} sx={{ alignItems: "center", mt: 0.5 }}>
                    <Rating value={review.rating} readOnly size="small" />
                    <Typography variant="caption" color="text.secondary">{new Date(review.createdAt).toLocaleDateString()}</Typography>
                  </Stack>
                  {review.title && <Typography sx={{ fontWeight: 700, mt: 1 }}>{review.title}</Typography>}
                  <Typography variant="body2" sx={{ mt: 0.5, whiteSpace: "pre-line" }}>{review.comment}</Typography>
                </Box>
                <IconButton aria-label={`Delete review for ${review.productName}`} onClick={() => void removeReview(review)}><DeleteIcon /></IconButton>
              </Stack>
            </Paper>
          ))}
        </Stack>}
      </Grid>
    </Grid>
    <Dialog open={addressDialog} onClose={() => setAddressDialog(false)} fullWidth maxWidth="sm"><DialogTitle>{editId ? "Edit address" : "Add a new address"}</DialogTitle><DialogContent><Stack spacing={2} sx={{ pt: 1 }}><TextField select label="Address type" value={address.label} onChange={e => setAddress({...address,label:e.target.value})}><MenuItem value="HOME">Home</MenuItem><MenuItem value="WORK">Work</MenuItem><MenuItem value="OTHER">Other</MenuItem></TextField><TextField label="Recipient name" value={address.recipient} onChange={e => setAddress({...address,recipient:e.target.value})} required/><TextField label="Mobile number" value={address.phone} onChange={e => setAddress({...address,phone:e.target.value})} required/><TextField label="Address line 1" value={address.line1} onChange={e => setAddress({...address,line1:e.target.value})} required/><TextField label="Address line 2 (optional)" value={address.line2} onChange={e => setAddress({...address,line2:e.target.value})}/><Grid container spacing={1.5}><Grid size={{xs:12,sm:6}}><TextField fullWidth label="City" value={address.city} onChange={e => setAddress({...address,city:e.target.value})} required/></Grid><Grid size={{xs:12,sm:6}}><TextField fullWidth label="State" value={address.state} onChange={e => setAddress({...address,state:e.target.value})} required/></Grid><Grid size={{xs:12,sm:6}}><TextField fullWidth label="PIN code" value={address.postalCode} onChange={e => setAddress({...address,postalCode:e.target.value})} required/></Grid><Grid size={{xs:12,sm:6}}><TextField fullWidth label="Country" value={address.country} onChange={e => setAddress({...address,country:e.target.value})} required/></Grid></Grid><label style={{display:"flex",gap:8,alignItems:"center"}}><input type="checkbox" checked={address.defaultAddress} onChange={e => setAddress({...address,defaultAddress:e.target.checked})}/> Set as my default address</label>{error && <Alert severity="error">{error}</Alert>}</Stack></DialogContent><DialogActions><Button onClick={() => setAddressDialog(false)}>Cancel</Button><Button variant="contained" onClick={submitAddress}>Save address</Button></DialogActions></Dialog>
  </Container>;
}
