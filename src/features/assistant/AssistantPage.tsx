import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  CardMedia,
  Chip,
  CircularProgress,
  Container,
  IconButton,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import SendRoundedIcon from "@mui/icons-material/SendRounded";
import RestartAltRoundedIcon from "@mui/icons-material/RestartAltRounded";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import { Link } from "react-router-dom";
import {
  askAssistant,
  createOrder,
  getAccount,
  getMyAddresses,
  getMyOrders,
  saveMyAddress,
  updateAccount,
  type AddressInput,
  type AssistantResponse,
  type DeliveryAddress,
} from "../../api/axios";
import { addToCart, getCart, removeCartItem, updateCartItem, type Cart } from "../../api/cart";
import { addWishlistItem, getWishlist, notifyWishlistChanged } from "../../api/wishlist";

type ChatMessage = {
  id: number;
  role: "user" | "assistant";
  text: string;
  products?: AssistantResponse["products"];
  addresses?: DeliveryAddress[];
  cart?: Cart;
  signInLink?: boolean;
};

type PendingAction =
  | { kind: "place-order"; cart: Cart; addresses: DeliveryAddress[]; selectedAddressId: number }
  | { kind: "profile"; name: string; phone: string }
  | { kind: "address"; addressId?: number; draft: AddressInput };

const blankAddress = (): AddressInput => ({
  label: "HOME", recipient: "", phone: "", line1: "", line2: "", city: "", state: "", postalCode: "", country: "India", defaultAddress: false,
});

const formatAddress = (address: DeliveryAddress) =>
  `${address.recipient}, ${address.phone}, ${address.line1}${address.line2 ? `, ${address.line2}` : ""}, ${address.city}, ${address.state} ${address.postalCode}, ${address.country}`;

const money = (value: number) => `₹${Number(value || 0).toLocaleString("en-IN")}`;

const isSignedIn = () => Boolean(sessionStorage.getItem("kkart-token"));

const suggestions = [
  "A phone under ₹25,000 with a great camera",
  "Show my orders and their delivery status",
  "How many product units have I ordered?",
  "Place an order from my cart",
  "Update my phone number",
  "Manage my delivery addresses",
];

const welcomeMessage: ChatMessage = {
  id: 0,
  role: "assistant",
  text: "Hi! I’m your K-Kart shopping assistant. Tell me what you need, your budget, or the features that matter most, and I’ll find options from our catalog.",
};

export default function AssistantPage() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([welcomeMessage]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [actionBusy, setActionBusy] = useState(false);
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);
  const listEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, loading]);

  const appendAssistant = (text: string, extra: Partial<ChatMessage> = {}) => {
    setMessages((current) => [...current, { id: Date.now() + Math.random(), role: "assistant", text, ...extra }]);
  };

  const askForSignIn = () => appendAssistant("Please sign in first. After signing in, return here and I can help with your account.", { signInLink: true });

  const submitMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    setMessages((current) => [...current, { id: Date.now(), role: "user", text: trimmed }]);
    setMessage("");
    setError("");
    setLoading(true);

    try {
      const normalized = trimmed.toLowerCase();
      const asksOrderInfo = /\b(order|orders|ordered|purchase|purchases|bought)\b/.test(normalized)
        && /\b(list|show|status|track|tracking|details?|how many|count|ordered|history|bought|recent|latest)\b/.test(normalized)
        || /^(show\s+)?(me\s+)?my\s+(orders?|purchases?)\??$/.test(normalized)
        || /\bwhat\b.*\b(order|ordered|purchase|bought)\b/.test(normalized)
        || Boolean(trimmed.match(/ORD-[A-Z0-9-]+/i) && /\b(status|track|details?)\b/.test(normalized));
      const asksToPlaceOrder = /\b(place|submit|checkout|complete|buy|purchase)\b/.test(normalized)
        && /\b(order|cart|purchase|items?)\b/.test(normalized);

      if (asksOrderInfo) {
        if (!isSignedIn()) { askForSignIn(); return; }
        const orders = await getMyOrders();
        if (!orders.length) { appendAssistant("You don’t have any orders yet. Add products to your cart and I can help you check out."); return; }
        const totalUnits = orders.reduce((sum, order) => sum + order.totalItems, 0);
        const countOnly = /\bhow many|count|number of\b/.test(normalized) && !/\bdetails?|status|track\b/.test(normalized);
        if (countOnly) {
          appendAssistant(`You have ${orders.length} order${orders.length === 1 ? "" : "s"}, with ${totalUnits} product unit${totalUnits === 1 ? "" : "s"} ordered in total.`);
          return;
        }
        const requestedNumber = trimmed.match(/ORD-[A-Z0-9-]+/i)?.[0];
        const visibleOrders = requestedNumber ? orders.filter((order) => order.orderNumber.toLowerCase() === requestedNumber.toLowerCase()) : orders;
        if (!visibleOrders.length) { appendAssistant(`I couldn’t find order ${requestedNumber} in your account.`); return; }
        const lines = visibleOrders.slice(0, 10).map((order) => {
          const items = order.items.map((item) => `${item.productName} × ${item.quantity}`).join(", ");
          const progression = order.status === "CANCELLED" ? "Order cancelled" : ["PLACED", "CONFIRMED", "SHIPPED", "DELIVERED"].slice(0, Math.max(1, ["PLACED", "CONFIRMED", "SHIPPED", "DELIVERED"].indexOf(order.status) + 1)).join(" → ");
          return `${order.orderNumber} · ${order.status} · ${order.totalItems} unit${order.totalItems === 1 ? "" : "s"} · ${money(order.totalAmount)}\n${items}\nStatus progress: ${progression}\nDelivering to: ${order.shippingAddress}`;
        });
        appendAssistant(`${requestedNumber ? "Order details" : `Your ${orders.length} order${orders.length === 1 ? "" : "s"}`} (${totalUnits} product units total):\n\n${lines.join("\n\n")}${visibleOrders.length > 10 ? "\n\nShowing the latest 10 orders." : ""}`);
        return;
      }

      if (asksToPlaceOrder) {
        if (!isSignedIn()) { askForSignIn(); return; }
        const [cart, addresses] = await Promise.all([getCart(), getMyAddresses()]);
        if (!cart.items.length) { appendAssistant("Your cart is empty, so there’s nothing to order yet. Ask me to find a product, then add it to your cart."); return; }
        if (!addresses.length) {
          appendAssistant("Before checkout, add a delivery address below. Once it’s saved, ask me to place the order.");
          setPendingAction({ kind: "address", draft: { ...blankAddress(), defaultAddress: true } });
          return;
        }
        const selected = addresses.find((address) => address.defaultAddress) ?? addresses[0];
        setPendingAction({ kind: "place-order", cart, addresses, selectedAddressId: selected.id });
        appendAssistant("Review the cart, delivery address, and total below. I’ll submit the order only after you confirm.");
        return;
      }

      if (/\b(profile|phone number|mobile number|update my name|change my name|update.*phone|change.*phone)\b/.test(normalized)) {
        if (!isSignedIn()) { askForSignIn(); return; }
        const account = await getAccount();
        const phoneMatch = trimmed.match(/(?:to|as)\s*(\+?[\d\s().-]{7,24})/i);
        const nameMatch = trimmed.match(/(?:name)\s+(?:to|as)\s+(.+)$/i);
        setPendingAction({ kind: "profile", name: nameMatch?.[1]?.trim() || account.fullName, phone: phoneMatch?.[1]?.trim() || account.phone || "" });
        appendAssistant("Review your profile changes below. You can edit the name or phone number before saving.");
        return;
      }

      if (/\b(address|addresses)\b/.test(normalized)) {
        if (!isSignedIn()) { askForSignIn(); return; }
        if (/\b(add|new|create)\b/.test(normalized)) {
          setPendingAction({ kind: "address", draft: { ...blankAddress(), defaultAddress: false } });
          appendAssistant("Fill in the delivery address below, then save it to your account.");
          return;
        }
        const addresses = await getMyAddresses();
        appendAssistant(addresses.length ? "Here are your saved delivery addresses. You can edit one or add another." : "You don’t have any saved delivery addresses yet. Add one below.", { addresses });
        return;
      }

      if (/\b(cart|basket)\b/.test(normalized)) {
        if (!isSignedIn()) { askForSignIn(); return; }
        const cart = await getCart();
        if (!cart.items.length) { appendAssistant("Your cart is empty right now."); return; }
        appendAssistant(`Your cart has ${cart.items.reduce((sum, item) => sum + item.quantity, 0)} product units, totaling ${money(cart.total)}:\n${cart.items.map((item) => `• ${item.name} × ${item.quantity} — ${money(item.lineTotal)}`).join("\n")}\n\nYou can update quantities below or ask me to place the order.`, { cart });
        return;
      }

      if (/\b(wishlist|saved items|favorites)\b/.test(normalized)) {
        if (!isSignedIn()) { askForSignIn(); return; }
        const ids = await getWishlist();
        appendAssistant(ids.length ? `You have ${ids.length} saved item${ids.length === 1 ? "" : "s"}. Open your wishlist to see them.` : "Your wishlist is empty right now.");
        return;
      }

      const result = await askAssistant(trimmed);
      setMessages((current) => [
        ...current,
        { id: Date.now() + 1, role: "assistant", text: result.answer, products: result.products },
      ]);
    } catch (cause) {
      const status = (cause as { response?: { status?: number } })?.response?.status;
      if (status === 401) { askForSignIn(); return; }
      setError(
        status === 503
          ? "The assistant is temporarily unavailable. Please check that its services are running and try again."
          : "I couldn’t reach the assistant. Check that the gateway, AI service, and product service are running, then try again.",
      );
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    void submitMessage(message);
  };

  const handleInputKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void submitMessage(message);
    }
  };

  const startNewChat = () => {
    setMessages([welcomeMessage]);
    setMessage("");
    setError("");
    setPendingAction(null);
    inputRef.current?.focus();
  };

  const confirmOrder = async () => {
    if (pendingAction?.kind !== "place-order") return;
    const action = pendingAction;
    const delivery = action.addresses.find((address) => address.id === action.selectedAddressId);
    if (!delivery) { appendAssistant("Choose a delivery address before confirming your order."); return; }
    setActionBusy(true);
    try {
      const order = await createOrder(action.cart.items.map((item) => ({ productId: item.productId, quantity: item.quantity })), formatAddress(delivery));
      const cleanup = await Promise.allSettled(action.cart.items.map((item) => removeCartItem(item.productId)));
      setPendingAction(null);
      appendAssistant(`Your order ${order.orderNumber} has been placed. Status: ${order.status}. ${order.totalItems} product units · ${money(order.totalAmount)}.${cleanup.some((result) => result.status === "rejected") ? " The cart may still show some items; check your cart before trying checkout again." : ""}`);
    } catch (cause) {
      const message = (cause as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(message || "The order could not be placed. Check stock and try again.");
    } finally { setActionBusy(false); }
  };

  const saveProfileChanges = async () => {
    if (pendingAction?.kind !== "profile") return;
    setActionBusy(true);
    try {
      const updated = await updateAccount({ fullName: pendingAction.name, phone: pendingAction.phone });
      setPendingAction(null);
      appendAssistant(`Profile updated for ${updated.fullName}.`);
    } catch (cause) {
      const status = (cause as { response?: { status?: number } })?.response?.status;
      setError(status === 401 ? "Your sign-in session expired. Sign in again, then retry." : "Could not update your profile. Please check the details and retry.");
    } finally { setActionBusy(false); }
  };

  const saveAddress = async () => {
    if (pendingAction?.kind !== "address") return;
    setActionBusy(true);
    try {
      const saved = await saveMyAddress(pendingAction.draft, pendingAction.addressId);
      setPendingAction(null);
      appendAssistant(`Saved the ${saved.label.toLowerCase()} address for ${saved.recipient}.`);
    } catch (cause) {
      const message = (cause as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(message || "Could not save this address. Check the required fields and retry.");
    } finally { setActionBusy(false); }
  };

  const updateQuantity = async (productId: number, quantity: number) => {
    if (quantity < 1 || actionBusy) return;
    setActionBusy(true);
    try {
      const cart = await updateCartItem(productId, quantity);
      setMessages((current) => current.map((item) => item.cart ? { ...item, cart } : item));
      appendAssistant(`Cart updated. New total: ${money(cart.total)}.`);
    } catch { setError("Could not update that cart quantity. Please retry."); }
    finally { setActionBusy(false); }
  };

  const removeFromCart = async (productId: number) => {
    if (actionBusy) return;
    setActionBusy(true);
    try {
      const cart = await removeCartItem(productId);
      setMessages((current) => current.map((item) => item.cart ? { ...item, cart } : item));
      appendAssistant(cart.items.length ? "Removed that item from your cart." : "Removed the last item. Your cart is now empty.");
    } catch { setError("Could not remove that item from your cart. Please retry."); }
    finally { setActionBusy(false); }
  };

  const addProduct = async (productId: number, name: string) => {
    if (!isSignedIn()) { askForSignIn(); return; }
    setActionBusy(true);
    try {
      const cart = await addToCart(productId, 1);
      appendAssistant(`${name} added to your cart. Cart total: ${money(cart.total)}.`);
    } catch { setError("Could not add this product to the cart. Please retry."); }
    finally { setActionBusy(false); }
  };

  const saveProduct = async (productId: number, name: string) => {
    if (!isSignedIn()) { askForSignIn(); return; }
    setActionBusy(true);
    try {
      const ids = await addWishlistItem(productId);
      notifyWishlistChanged(ids);
      appendAssistant(`${name} saved to your wishlist.`);
    } catch { setError("Could not save this product to your wishlist. Please retry."); }
    finally { setActionBusy(false); }
  };

  return (
    <Box sx={{ minHeight: "calc(100vh - 72px)", py: { xs: 2, md: 4 }, px: { xs: 1.5, sm: 2 } }}>
      <Container maxWidth="md" disableGutters>
        <Paper
          elevation={0}
          sx={{
            overflow: "hidden",
            borderRadius: { xs: 3, md: 4 },
            border: "1px solid",
            borderColor: "divider",
            bgcolor: "background.paper",
            boxShadow: { xs: "0 8px 28px rgba(31,45,61,.07)", md: "0 18px 55px rgba(31,45,61,.09)" },
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 2,
              px: { xs: 2, sm: 3 },
              py: 2,
              color: "white",
              background: "linear-gradient(110deg, #1557c0 0%, #2874f0 58%, #5897ff 100%)",
            }}
          >
            <Box sx={{ display: "flex", gap: 1.5, alignItems: "center" }}>
              <Avatar sx={{ width: 44, height: 44, bgcolor: "rgba(255,255,255,.18)", color: "white" }}>
                <AutoAwesomeIcon />
              </Avatar>
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 800, lineHeight: 1.2 }}>K-Kart Assistant</Typography>
                <Box sx={{ display: "flex", gap: 0.75, alignItems: "center", mt: 0.4 }}>
                  <Box sx={{ width: 7, height: 7, borderRadius: "50%", bgcolor: "#83f2bb" }} />
                  <Typography variant="caption" sx={{ color: "rgba(255,255,255,.88)" }}>Ready to help you shop</Typography>
                </Box>
              </Box>
            </Box>
            <Button
              onClick={startNewChat}
              color="inherit"
              size="small"
              startIcon={<RestartAltRoundedIcon />}
              sx={{ textTransform: "none", borderRadius: 2, bgcolor: "rgba(255,255,255,.12)", display: { xs: "none", sm: "inline-flex" } }}
            >
              New chat
            </Button>
            <IconButton aria-label="Start a new chat" onClick={startNewChat} sx={{ color: "white", display: { xs: "inline-flex", sm: "none" } }}>
              <RestartAltRoundedIcon />
            </IconButton>
          </Box>

          <Box
            aria-live="polite"
            sx={{
              px: { xs: 1.5, sm: 3 },
              py: { xs: 2, sm: 3 },
              minHeight: { xs: 380, sm: 470 },
              maxHeight: { xs: "calc(100dvh - 310px)", sm: "min(620px, calc(100dvh - 330px))" },
              overflowY: "auto",
              bgcolor: "#f7f9fc",
            }}
          >
            <Stack spacing={2.25}>
              {messages.map((item) => (
                <Box key={item.id} sx={{ display: "flex", flexDirection: "row", gap: 1, alignItems: "flex-start", justifyContent: item.role === "user" ? "flex-end" : "flex-start" }}>
                  {item.role === "assistant" && (
                    <Avatar sx={{ width: 32, height: 32, mt: 0.25, bgcolor: "primary.main", color: "white" }}>
                      <AutoAwesomeIcon sx={{ fontSize: 18 }} />
                    </Avatar>
                  )}
                  <Box sx={{ maxWidth: { xs: "90%", sm: "82%" }, minWidth: 0 }}>
                    <Paper
                      elevation={0}
                      sx={{
                        px: 2,
                        py: 1.5,
                        borderRadius: item.role === "user" ? "18px 18px 5px 18px" : "5px 18px 18px 18px",
                        bgcolor: item.role === "user" ? "primary.main" : "white",
                        color: item.role === "user" ? "white" : "text.primary",
                        border: item.role === "assistant" ? "1px solid" : "none",
                        borderColor: "divider",
                        boxShadow: "0 2px 8px rgba(31,45,61,.045)",
                      }}
                    >
                      <Typography variant="body2" sx={{ whiteSpace: "pre-wrap", lineHeight: 1.65 }}>{item.text}</Typography>
                    </Paper>
                    {item.signInLink && (
                      <Button component={Link} to={`/login?next=${encodeURIComponent("/assistant")}`} size="small" variant="contained" sx={{ mt: 1, textTransform: "none" }}>
                        Sign in
                      </Button>
                    )}
                    {item.products && item.products.length > 0 && (
                      <Box sx={{ mt: 1.5 }}>
                        <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 1, ml: 0.5, fontWeight: 700, letterSpacing: ".02em" }}>
                          PICKS FROM OUR CATALOG
                        </Typography>
                        <Box sx={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 190px), 1fr))", gap: 1.25 }}>
                          {item.products.map((product) => (
                            <Card
                              key={product.id}
                              sx={{
                                borderRadius: 2.5,
                                border: "1px solid",
                                borderColor: "divider",
                                boxShadow: "none",
                                transition: "transform .18s ease, box-shadow .18s ease",
                                "&:hover": { transform: "translateY(-2px)", boxShadow: "0 8px 20px rgba(31,45,61,.12)" },
                              }}
                            >
                              <Link to={`/products/${product.id}`} style={{ color: "inherit", textDecoration: "none" }}>
                                {product.imageUrl ? (
                                  <CardMedia component="img" height="132" image={product.imageUrl} alt={product.name} sx={{ objectFit: "contain", p: 1.25, bgcolor: "#fbfcfe" }} />
                                ) : (
                                  <Box sx={{ height: 132, display: "grid", placeItems: "center", bgcolor: "#f2f6fc", color: "primary.main" }}>
                                    <ShoppingBagOutlinedIcon sx={{ fontSize: 38 }} />
                                  </Box>
                                )}
                                <CardContent sx={{ p: 1.5, "&:last-child": { pb: 1 } }}>
                                  <Typography variant="body2" sx={{ fontWeight: 750, lineHeight: 1.35 }} noWrap>{product.name}</Typography>
                                  <Typography variant="caption" color="text.secondary" noWrap>{product.brand}</Typography>
                                  <Typography sx={{ color: "primary.main", fontWeight: 800, mt: 0.75 }}>{money(Number(product.price))}</Typography>
                                  <Typography variant="caption" color="primary.main" sx={{ display: "flex", alignItems: "center", gap: 0.4, mt: 0.75, fontWeight: 700 }}>
                                    View product <span aria-hidden="true">→</span>
                                  </Typography>
                                </CardContent>
                              </Link>
                              <Box sx={{ display: "flex", gap: 0.5, px: 1.25, pb: 1.25 }}>
                                <Button size="small" fullWidth disabled={actionBusy} onClick={() => void addProduct(product.id, product.name)} sx={{ textTransform: "none" }}>Add to cart</Button>
                                <Button size="small" fullWidth disabled={actionBusy} onClick={() => void saveProduct(product.id, product.name)} sx={{ textTransform: "none" }}>Save</Button>
                              </Box>
                            </Card>
                          ))}
                        </Box>
                      </Box>
                    )}
                    {item.addresses && item.addresses.length > 0 && (
                      <Stack spacing={1} sx={{ mt: 1.25 }}>
                        {item.addresses.map((address) => (
                          <Paper key={address.id} variant="outlined" sx={{ p: 1.5, borderRadius: 2 }}>
                            <Box sx={{ display: "flex", justifyContent: "space-between", gap: 1, alignItems: "center" }}>
                              <Box>
                                <Stack direction="row" spacing={0.75} sx={{ alignItems: "center", mb: 0.5 }}>
                                  <Chip size="small" label={address.label} />
                                  {address.defaultAddress && <Chip size="small" color="primary" label="DEFAULT" />}
                                </Stack>
                                <Typography variant="body2" sx={{ fontWeight: 700 }}>{address.recipient} · {address.phone}</Typography>
                                <Typography variant="caption" color="text.secondary">{address.line1}{address.line2 ? `, ${address.line2}` : ""}, {address.city}, {address.state} {address.postalCode}</Typography>
                              </Box>
                              <Button size="small" onClick={() => setPendingAction({ kind: "address", addressId: address.id, draft: { label: address.label, recipient: address.recipient, phone: address.phone, line1: address.line1, line2: address.line2 || "", city: address.city, state: address.state, postalCode: address.postalCode, country: address.country, defaultAddress: address.defaultAddress } })} sx={{ textTransform: "none" }}>Edit</Button>
                            </Box>
                          </Paper>
                        ))}
                      </Stack>
                    )}
                    {item.addresses && (
                      <Button size="small" onClick={() => setPendingAction({ kind: "address", draft: { ...blankAddress(), defaultAddress: item.addresses?.length === 0 } })} sx={{ mt: 0.5, textTransform: "none" }}>
                        Add address
                      </Button>
                    )}
                    {item.cart && (
                      <Stack spacing={0.75} sx={{ mt: 1.25 }}>
                        {item.cart.items.map((cartItem) => (
                          <Paper key={cartItem.productId} variant="outlined" sx={{ p: 1, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 1, borderRadius: 2 }}>
                            <Typography variant="body2" sx={{ flex: 1 }}>{cartItem.name} · {money(cartItem.lineTotal)}</Typography>
                            <Button size="small" disabled={actionBusy || cartItem.quantity <= 1} onClick={() => void updateQuantity(cartItem.productId, cartItem.quantity - 1)} aria-label={`Decrease ${cartItem.name} quantity`}>−</Button>
                            <Typography variant="body2">{cartItem.quantity}</Typography>
                            <Button size="small" disabled={actionBusy} onClick={() => void updateQuantity(cartItem.productId, cartItem.quantity + 1)} aria-label={`Increase ${cartItem.name} quantity`}>+</Button>
                            <Button size="small" color="error" disabled={actionBusy} onClick={() => void removeFromCart(cartItem.productId)} sx={{ textTransform: "none" }}>Remove</Button>
                          </Paper>
                        ))}
                      </Stack>
                    )}
                  </Box>
                  {item.role === "user" && (
                    <Avatar sx={{ width: 32, height: 32, mt: 0.25, bgcolor: "#e4ebf6", color: "#42536b" }}>
                      <Typography variant="caption" sx={{ fontWeight: 800 }}>You</Typography>
                    </Avatar>
                  )}
                </Box>
              ))}
              {loading && (
                <Box sx={{ display: "flex", gap: 1, alignItems: "flex-start" }}>
                  <Avatar sx={{ width: 32, height: 32, bgcolor: "primary.main" }}><AutoAwesomeIcon sx={{ fontSize: 18 }} /></Avatar>
                  <Paper elevation={0} sx={{ px: 2, py: 1.5, borderRadius: "5px 18px 18px 18px", border: "1px solid", borderColor: "divider", bgcolor: "white" }}>
                    <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
                      <CircularProgress size={15} />
                      <Typography variant="body2" color="text.secondary">Finding the right picks…</Typography>
                    </Box>
                  </Paper>
                </Box>
              )}
              {error && <Alert severity="warning" sx={{ borderRadius: 2 }}>{error}</Alert>}
              {messages.length === 1 && !loading && (
                <Box sx={{ pt: 0.5, pl: { xs: 0, sm: 5 } }}>
                  <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 1 }}>Try asking</Typography>
                  <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                    {suggestions.map((suggestion) => (
                      <Chip
                        key={suggestion}
                        label={suggestion}
                        onClick={() => void submitMessage(suggestion)}
                        variant="outlined"
                        sx={{ height: "auto", py: 0.5, bgcolor: "white", borderColor: "#dbe3ef", "& .MuiChip-label": { whiteSpace: "normal", py: 0.35 } }}
                      />
                    ))}
                  </Box>
                </Box>
              )}
              {pendingAction?.kind === "place-order" && (
                <Paper variant="outlined" sx={{ p: { xs: 1.5, sm: 2 }, borderRadius: 2.5, bgcolor: "white" }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>Review your order</Typography>
                  <Stack spacing={0.75} sx={{ my: 1.25 }}>
                    {pendingAction.cart.items.map((item) => (
                      <Box key={item.productId} sx={{ display: "flex", justifyContent: "space-between", gap: 2 }}>
                        <Typography variant="body2">{item.name} × {item.quantity}</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 650 }}>{money(item.lineTotal)}</Typography>
                      </Box>
                    ))}
                  </Stack>
                  <TextField
                    select fullWidth label="Delivery address" value={pendingAction.selectedAddressId}
                    onChange={(event) => setPendingAction((current) => current?.kind === "place-order" ? { ...current, selectedAddressId: Number(event.target.value) } : current)}
                    sx={{ mb: 1.25 }}
                  >
                    {pendingAction.addresses.map((address) => <MenuItem key={address.id} value={address.id}>{address.label}: {address.line1}, {address.city} {address.postalCode}{address.defaultAddress ? " · Default" : ""}</MenuItem>)}
                  </TextField>
                  <Box sx={{ display: "flex", justifyContent: "space-between", borderTop: "1px solid", borderColor: "divider", pt: 1, mb: 1 }}>
                    <Typography variant="body2" sx={{ fontWeight: 750 }}>Total · Cash on delivery</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 850 }}>{money(pendingAction.cart.total)}</Typography>
                  </Box>
                  <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                    <Button variant="contained" disabled={actionBusy} onClick={() => void confirmOrder()}>{actionBusy ? "Submitting…" : "Confirm and place order"}</Button>
                    <Button disabled={actionBusy} onClick={() => setPendingAction(null)}>Cancel</Button>
                  </Box>
                </Paper>
              )}
              {pendingAction?.kind === "profile" && (
                <Paper variant="outlined" sx={{ p: { xs: 1.5, sm: 2 }, borderRadius: 2.5, bgcolor: "white" }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 1.25 }}>Update your profile</Typography>
                  <Stack spacing={1.25}>
                    <TextField label="Full name" value={pendingAction.name} onChange={(event) => setPendingAction((current) => current?.kind === "profile" ? { ...current, name: event.target.value } : current)} />
                    <TextField label="Phone number" value={pendingAction.phone} onChange={(event) => setPendingAction((current) => current?.kind === "profile" ? { ...current, phone: event.target.value } : current)} />
                    <Typography variant="caption" color="text.secondary">Email changes require account verification and aren’t supported here.</Typography>
                    <Box sx={{ display: "flex", gap: 1 }}>
                      <Button variant="contained" disabled={actionBusy || !pendingAction.name.trim()} onClick={() => void saveProfileChanges()}>{actionBusy ? "Saving…" : "Save profile changes"}</Button>
                      <Button disabled={actionBusy} onClick={() => setPendingAction(null)}>Cancel</Button>
                    </Box>
                  </Stack>
                </Paper>
              )}
              {pendingAction?.kind === "address" && (
                <Paper variant="outlined" sx={{ p: { xs: 1.5, sm: 2 }, borderRadius: 2.5, bgcolor: "white" }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 1.25 }}>{pendingAction.addressId ? "Edit delivery address" : "Add delivery address"}</Typography>
                  <Stack spacing={1.25}>
                    <TextField select label="Address type" value={pendingAction.draft.label} onChange={(event) => setPendingAction((current) => current?.kind === "address" ? { ...current, draft: { ...current.draft, label: event.target.value } } : current)}>
                      <MenuItem value="HOME">Home</MenuItem><MenuItem value="WORK">Work</MenuItem><MenuItem value="OTHER">Other</MenuItem>
                    </TextField>
                    <TextField label="Recipient name" required value={pendingAction.draft.recipient} onChange={(event) => setPendingAction((current) => current?.kind === "address" ? { ...current, draft: { ...current.draft, recipient: event.target.value } } : current)} />
                    <TextField label="Phone number" required value={pendingAction.draft.phone} onChange={(event) => setPendingAction((current) => current?.kind === "address" ? { ...current, draft: { ...current.draft, phone: event.target.value } } : current)} />
                    <TextField label="Address line 1" required value={pendingAction.draft.line1} onChange={(event) => setPendingAction((current) => current?.kind === "address" ? { ...current, draft: { ...current.draft, line1: event.target.value } } : current)} />
                    <TextField label="Address line 2 (optional)" value={pendingAction.draft.line2} onChange={(event) => setPendingAction((current) => current?.kind === "address" ? { ...current, draft: { ...current.draft, line2: event.target.value } } : current)} />
                    <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 1.25 }}>
                      <TextField label="City" required value={pendingAction.draft.city} onChange={(event) => setPendingAction((current) => current?.kind === "address" ? { ...current, draft: { ...current.draft, city: event.target.value } } : current)} />
                      <TextField label="State" required value={pendingAction.draft.state} onChange={(event) => setPendingAction((current) => current?.kind === "address" ? { ...current, draft: { ...current.draft, state: event.target.value } } : current)} />
                      <TextField label="PIN code" required value={pendingAction.draft.postalCode} onChange={(event) => setPendingAction((current) => current?.kind === "address" ? { ...current, draft: { ...current.draft, postalCode: event.target.value } } : current)} />
                      <TextField label="Country" required value={pendingAction.draft.country} onChange={(event) => setPendingAction((current) => current?.kind === "address" ? { ...current, draft: { ...current.draft, country: event.target.value } } : current)} />
                    </Box>
                    <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <input type="checkbox" checked={pendingAction.draft.defaultAddress} onChange={(event) => setPendingAction((current) => current?.kind === "address" ? { ...current, draft: { ...current.draft, defaultAddress: event.target.checked } } : current)} />
                      Use as my default address
                    </label>
                    <Box sx={{ display: "flex", gap: 1 }}>
                      <Button variant="contained" disabled={actionBusy || !pendingAction.draft.recipient.trim() || !pendingAction.draft.phone.trim() || !pendingAction.draft.line1.trim() || !pendingAction.draft.city.trim() || !pendingAction.draft.state.trim() || !pendingAction.draft.postalCode.trim() || !pendingAction.draft.country.trim()} onClick={() => void saveAddress()}>{actionBusy ? "Saving…" : "Save address"}</Button>
                      <Button disabled={actionBusy} onClick={() => setPendingAction(null)}>Cancel</Button>
                    </Box>
                  </Stack>
                </Paper>
              )}
              <div ref={listEndRef} />
            </Stack>
          </Box>

          <Box component="form" onSubmit={submit} sx={{ p: { xs: 1.5, sm: 2.5 }, borderTop: "1px solid", borderColor: "divider", bgcolor: "white" }}>
            <Box sx={{ display: "flex", gap: 1, alignItems: "flex-end" }}>
              <TextField
                inputRef={inputRef}
                fullWidth
                multiline
                maxRows={4}
                placeholder="Ask about products, prices, or features…"
                value={message}
                onChange={(event) => setMessage(event.target.value.slice(0, 500))}
                onKeyDown={handleInputKeyDown}
                slotProps={{ htmlInput: { maxLength: 500, "aria-label": "Message the shopping assistant" } }}
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: 3, bgcolor: "#f8fafd", py: 1, pr: 1.25 } }}
              />
              <Button
                type="submit"
                variant="contained"
                aria-label="Send message"
                disabled={loading || !message.trim()}
                sx={{ minWidth: 52, width: 52, height: 52, borderRadius: 3, boxShadow: "none" }}
              >
                {loading ? <CircularProgress size={20} color="inherit" /> : <SendRoundedIcon />}
              </Button>
            </Box>
            <Box sx={{ display: "flex", justifyContent: "space-between", mt: 0.75, px: 0.5 }}>
              <Typography variant="caption" color="text.secondary">Enter to send · Shift + Enter for a new line</Typography>
              <Typography variant="caption" color={message.length >= 480 ? "warning.main" : "text.secondary"}>{message.length}/500</Typography>
            </Box>
          </Box>
        </Paper>
        <Box sx={{ display: "flex", justifyContent: "center", mt: 1.5 }}>
          <Typography variant="caption" color="text.secondary">Recommendations are based on products currently available in the K-Kart catalog.</Typography>
        </Box>
      </Container>
    </Box>
  );
}
