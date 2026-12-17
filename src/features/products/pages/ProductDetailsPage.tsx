import { type FormEvent, useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  Alert,
  Box,
  Breadcrumbs,
  Button,
  Chip,
  CircularProgress,
  Container,
  Divider,
  Grid,
  IconButton,
  MenuItem,
  Paper,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import BoltIcon from "@mui/icons-material/Bolt";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import LocalOfferOutlinedIcon from "@mui/icons-material/LocalOfferOutlined";
import ReplayOutlinedIcon from "@mui/icons-material/ReplayOutlined";
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";
import ShareOutlinedIcon from "@mui/icons-material/ShareOutlined";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import StarIcon from "@mui/icons-material/Star";
import {
  type Coupon,
  getActiveCoupons,
  getProductById,
  getProducts,
  type Product,
} from "../../../api/axios";
import { addToCart } from "../../../api/cart";
import FavoriteButton from "../../wishlist/FavoriteButton";
import ProductCard from "./ProductCard";
import ProductReviewsSection from "./ProductReviewsSection";

const LOCATION_STORAGE_KEY = "kkart-delivery-location";

type SavedDelivery = { city: string; postcode: string; lat?: number; lng?: number };

const readDeliveryLocation = (): SavedDelivery => {
  try {
    const raw = localStorage.getItem(LOCATION_STORAGE_KEY);
    return raw ? { city: "Chennai", postcode: "600119", ...JSON.parse(raw) } : { city: "Chennai", postcode: "600119" };
  } catch {
    return { city: "Chennai", postcode: "600119" };
  }
};

export default function ProductDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [similarProducts, setSimilarProducts] = useState<Product[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [added, setAdded] = useState(false);
  const [adding, setAdding] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [delivery, setDelivery] = useState<SavedDelivery>(readDeliveryLocation);
  const [pinInput, setPinInput] = useState(() => readDeliveryLocation().postcode);
  const [pinFeedback, setPinFeedback] = useState("");
  const [snackbar, setSnackbar] = useState("");

  useEffect(() => {
    let alive = true;
    const productId = Number(id);
    queueMicrotask(() => {
      if (!alive) return;
      setLoading(true);
      setError("");
      setAdded(false);
      setQuantity(1);
      setSimilarProducts([]);
    });

    Promise.all([
      getProductById(productId),
      getActiveCoupons().catch(() => [] as Coupon[]),
    ])
      .then(([loaded, activeCoupons]) => {
        if (!alive) return;
        setProduct(loaded);
        setCoupons(activeCoupons);
        void getProducts({ category: loaded.category, size: 5 })
          .then((page) => {
            if (alive) {
              setSimilarProducts(page.content.filter((item) => item.id !== loaded.id).slice(0, 4));
            }
          })
          .catch(() => {
            if (alive) setSimilarProducts([]);
          });
      })
      .catch(() => {
        if (alive) setError("Product not found or the service is unavailable.");
      })
      .finally(() => {
        if (alive) setLoading(false);
      });

    return () => {
      alive = false;
    };
  }, [id]);

  useEffect(() => {
    const onLocationChanged = (event: Event) => {
      const detail = (event as CustomEvent<SavedDelivery>).detail;
      if (detail) {
        setDelivery(detail);
        setPinInput(detail.postcode || "");
      }
    };
    window.addEventListener("kkart-delivery-location-changed", onLocationChanged);
    return () => window.removeEventListener("kkart-delivery-location-changed", onLocationChanged);
  }, []);

  const add = async (buyNow = false) => {
    if (!product) return;
    setAdding(true);
    setError("");
    try {
      await addToCart(product.id, quantity);
      setAdded(true);
      if (buyNow) {
        navigate("/checkout");
      }
    } catch (e) {
      const apiMessage = (e as { response?: { data?: { message?: string } } }).response?.data?.message;
      setError(apiMessage || "Could not add this item to your cart. Please try again.");
    } finally {
      setAdding(false);
    }
  };

  const handleSummaryChange = useCallback((summary: { averageRating: number | null; reviewCount: number }) => {
    setProduct((current) =>
      current ? { ...current, averageRating: summary.averageRating, reviewCount: summary.reviewCount } : current,
    );
  }, []);

  const handlePinCheck = (event: FormEvent) => {
    event.preventDefault();
    const cleaned = pinInput.replace(/\D/g, "").slice(0, 6);
    if (cleaned.length !== 6) {
      setPinFeedback("Enter a valid 6-digit PIN code.");
      return;
    }
    const updated: SavedDelivery = { ...delivery, city: delivery.postcode === cleaned ? delivery.city : `PIN ${cleaned}`, postcode: cleaned };
    try {
      localStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // ignore storage errors
    }
    setDelivery(updated);
    window.dispatchEvent(new CustomEvent<SavedDelivery>("kkart-delivery-location-changed", { detail: updated }));
    setPinFeedback(`Delivery PIN set to ${cleaned}. Coverage and delivery are confirmed at checkout.`);
  };

  const shareProduct = () => {
    const url = window.location.href;
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(url);
    }
    setSnackbar("Product link copied to clipboard.");
  };

  const highlights = product?.description
    ? product.description
        .split(/\r?\n|(?<=[.!?])\s+/)
        .map((line) => line.trim())
        .filter((line) => line.length >= 6)
        .slice(0, 5)
    : [];

  if (loading) {
    return (
      <Box sx={{ display: "grid", minHeight: "50vh", placeItems: "center" }}>
        <CircularProgress />
      </Box>
    );
  }
  if (error && !product) {
    return (
      <Container sx={{ py: 6 }}>
        <Alert severity="error">{error}</Alert>
        <Button component={Link} to="/products" sx={{ mt: 2 }}>Browse products</Button>
      </Container>
    );
  }
  if (!product) return null;

  const category = product.category?.replaceAll("_", " ").toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
  const maxSelectableQty = Math.max(1, Math.min(10, product.stockQuantity || 1));

  return (
    <Container maxWidth="xl" sx={{ py: { xs: 2, md: 3 } }}>
      <Paper elevation={0} sx={{ p: { xs: 1.5, sm: 2.5, md: 3 }, border: "1px solid #e8ebef", borderRadius: 2 }}>
        <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", mb: 2, gap: 1 }}>
          <Breadcrumbs sx={{ fontSize: 13 }}>
            <Link to="/">Home</Link>
            <Link to={`/products?category=${encodeURIComponent(product.category)}`}>{category}</Link>
            <Link to={`/products?q=${encodeURIComponent(product.brand)}`}>{product.brand}</Link>
            <Typography color="text.secondary" sx={{ fontSize: 13 }} noWrap>
              {product.name}
            </Typography>
          </Breadcrumbs>
          <Button size="small" startIcon={<ShareOutlinedIcon />} onClick={shareProduct} sx={{ textTransform: "none" }}>
            Share
          </Button>
        </Stack>

        <Stack direction={{ xs: "column", md: "row" }} spacing={{ xs: 2.5, md: 4 }} sx={{ alignItems: "flex-start" }}>
          {/* Left Sticky Gallery + Action Buttons */}
          <Box sx={{ width: { xs: "100%", md: "41%" }, position: { md: "sticky" }, top: { md: 88 } }}>
            <Box
              sx={{
                position: "relative",
                minHeight: { xs: 280, md: 440 },
                border: "1px solid #edf0f4",
                borderRadius: 2,
                display: "grid",
                placeItems: "center",
                p: { xs: 1.5, md: 2.5 },
                bgcolor: "#fff",
                overflow: "hidden",
              }}
            >
              <Box sx={{ position: "absolute", top: 12, right: 12, zIndex: 1 }}>
                <FavoriteButton productId={product.id} />
              </Box>
              {product.imageUrl ? (
                <Box
                  component="img"
                  src={product.imageUrl}
                  alt={product.name}
                  sx={{
                    width: "100%",
                    height: { xs: 280, md: 400 },
                    objectFit: "contain",
                    transition: "transform 0.25s ease",
                    "&:hover": { transform: "scale(1.04)" },
                  }}
                />
              ) : (
                <Typography color="text.secondary">Product image unavailable</Typography>
              )}
            </Box>

            {product.stockQuantity > 0 && (
              <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", mt: 2 }}>
                <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>
                  Quantity:
                </Typography>
                <TextField
                  select
                  size="small"
                  aria-label="Quantity"
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  sx={{ minWidth: 84 }}
                >
                  {Array.from({ length: maxSelectableQty }, (_, index) => index + 1).map((qty) => (
                    <MenuItem key={qty} value={qty}>{qty}</MenuItem>
                  ))}
                </TextField>
              </Stack>
            )}

            <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ mt: 2 }}>
              <Button
                onClick={() => void add(false)}
                disabled={!product.stockQuantity || adding}
                variant="contained"
                size="large"
                startIcon={<ShoppingCartIcon />}
                sx={{
                  flex: 1,
                  py: 1.5,
                  fontWeight: 750,
                  bgcolor: "#ff9f00",
                  color: "#fff",
                  "&:hover": { bgcolor: "#e68f00" },
                }}
              >
                {adding ? "Adding…" : "Add to cart"}
              </Button>
              <Button
                onClick={() => void add(true)}
                disabled={!product.stockQuantity || adding}
                variant="contained"
                size="large"
                startIcon={<BoltIcon />}
                sx={{
                  flex: 1,
                  py: 1.5,
                  fontWeight: 750,
                  bgcolor: "#fb641b",
                  color: "#fff",
                  "&:hover": { bgcolor: "#e05613" },
                }}
              >
                Buy now
              </Button>
            </Stack>
            {error && <Alert severity="error" sx={{ mt: 1.5 }}>{error}</Alert>}
            {added && (
              <Alert
                severity="success"
                sx={{ mt: 1.5 }}
                action={<Button component={Link} to="/cart" size="small">View cart</Button>}
              >
                Added to your cart.
              </Alert>
            )}
          </Box>

          {/* Right Scrollable Product Details */}
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="overline" color="text.secondary" sx={{ fontWeight: 700, letterSpacing: 1 }}>
              {product.brand} · {category}
            </Typography>
            <Typography
              variant="h4"
              component="h1"
              color="#172337"
              sx={{ fontWeight: 750, mt: 0.25, mb: 1, fontSize: { xs: 22, md: 28 }, lineHeight: 1.3 }}
            >
              {product.name}
            </Typography>

            <Stack direction="row" spacing={1.25} sx={{ alignItems: "center", mb: 1.5, flexWrap: "wrap" }} useFlexGap>
              {product.reviewCount && product.reviewCount > 0 ? (
                <Button
                  href="#customer-reviews"
                  size="small"
                  sx={{ p: 0, textTransform: "none", gap: 1, minWidth: 0 }}
                >
                  <Box
                    sx={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 0.4,
                      px: 1,
                      py: 0.25,
                      borderRadius: 1,
                      bgcolor: "#388e3c",
                      color: "#fff",
                      fontWeight: 750,
                      fontSize: 13,
                    }}
                  >
                    {Number(product.averageRating ?? 0).toFixed(1)}
                    <StarIcon sx={{ fontSize: 14 }} />
                  </Box>
                  <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>
                    {product.reviewCount} Rating{product.reviewCount === 1 ? "" : "s"} & Reviews
                  </Typography>
                </Button>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  No ratings yet · <a href="#customer-reviews" style={{ color: "inherit" }}>Be the first verified buyer to review</a>
                </Typography>
              )}
              {product.stockQuantity > 0 && product.stockQuantity <= 5 && (
                <Chip size="small" color="warning" label={`Only ${product.stockQuantity} left`} />
              )}
            </Stack>

            <Box sx={{ my: 1.5 }}>
              <Typography variant="h4" color="#172337" sx={{ fontWeight: 800, fontSize: { xs: 28, md: 32 } }}>
                ₹{Number(product.price).toLocaleString("en-IN")}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Inclusive of all taxes · Cash on delivery available
              </Typography>
            </Box>

            <Typography
              color={product.stockQuantity > 0 ? "success.main" : "error.main"}
              sx={{ fontWeight: 700, mb: 2 }}
            >
              {product.stockQuantity > 0 ? "In stock" : "Currently out of stock"}
            </Typography>

            <Divider sx={{ my: 2 }} />

            {/* Available Offers from real active coupons */}
            <Box sx={{ mb: 2.5 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 750, mb: 1 }}>
                Available offers
              </Typography>
              {coupons.length > 0 ? (
                <Stack spacing={1}>
                  {coupons.slice(0, 4).map((coupon) => (
                    <Stack key={coupon.id} direction="row" spacing={1} sx={{ alignItems: "center", flexWrap: "wrap" }}>
                      <LocalOfferOutlinedIcon color="success" sx={{ fontSize: 18 }} />
                      <Typography variant="body2">
                        <strong>{coupon.code}</strong> — {coupon.description} (
                        {coupon.discountType === "PERCENT"
                          ? `${coupon.discountValue}% off`
                          : `₹${Number(coupon.discountValue).toLocaleString("en-IN")} off`}
                        {Number(coupon.minOrderAmount) > 0
                          ? `, min order ₹${Number(coupon.minOrderAmount).toLocaleString("en-IN")}`
                          : ""}
                        )
                      </Typography>
                      <IconButton
                        size="small"
                        aria-label={`Copy coupon ${coupon.code}`}
                        onClick={() => {
                          void navigator.clipboard?.writeText(coupon.code);
                          setSnackbar(`Copied coupon ${coupon.code}`);
                        }}
                      >
                        <ContentCopyIcon sx={{ fontSize: 15 }} />
                      </IconButton>
                    </Stack>
                  ))}
                </Stack>
              ) : (
                <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                  <LocalOfferOutlinedIcon color="primary" sx={{ fontSize: 18 }} />
                  <Typography variant="body2" color="text.secondary">
                    Check <Link to="/account?section=offers">Coupons and offers</Link> in your account or apply a promo code at checkout.
                  </Typography>
                </Stack>
              )}
            </Box>

            {/* Delivery & PIN Checker */}
            <Paper variant="outlined" sx={{ p: 2, mb: 2.5, bgcolor: "#fafcff", borderColor: "#e3eaf5" }}>
              <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ alignItems: { sm: "center" }, justifyContent: "space-between" }}>
                <Stack direction="row" spacing={1.2} sx={{ alignItems: "center" }}>
                  <LocalShippingOutlinedIcon color="primary" />
                  <Box>
                    <Typography sx={{ fontWeight: 700, fontSize: 14 }}>
                      Deliver to {delivery.city}{delivery.postcode ? ` – ${delivery.postcode}` : ""}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Availability & address coverage are confirmed during checkout.
                    </Typography>
                  </Box>
                </Stack>
                <Stack component="form" direction="row" spacing={1} onSubmit={handlePinCheck}>
                  <TextField
                    size="small"
                    placeholder="Enter PIN code"
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    slotProps={{ htmlInput: { inputMode: "numeric", maxLength: 6, "aria-label": "Delivery PIN code" } }}
                    sx={{ width: 135 }}
                  />
                  <Button type="submit" size="small" variant="outlined">Check</Button>
                </Stack>
              </Stack>
              {pinFeedback && (
                <Typography variant="caption" color="primary.main" sx={{ display: "block", mt: 1, fontWeight: 600 }}>
                  {pinFeedback}
                </Typography>
              )}
            </Paper>

            {/* Highlights + Service Guarantees */}
            <Stack direction={{ xs: "column", sm: "row" }} spacing={3} sx={{ mb: 2.5 }}>
              {highlights.length > 0 && (
                <Box sx={{ flex: 1 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 750, mb: 1 }}>Highlights</Typography>
                  <Box component="ul" sx={{ m: 0, pl: 2.2, color: "#344054", "& li": { mb: 0.6, fontSize: 14 } }}>
                    {highlights.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </Box>
                </Box>
              )}
              <Box sx={{ minWidth: { sm: 220 } }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 750, mb: 1 }}>Services</Typography>
                <Stack spacing={1}>
                  <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                    <VerifiedUserOutlinedIcon fontSize="small" color="primary" />
                    <Typography variant="body2" color="text.secondary">Cash on Delivery available</Typography>
                  </Stack>
                  <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                    <ReplayOutlinedIcon fontSize="small" color="primary" />
                    <Typography variant="body2" color="text.secondary">Cancel eligible orders before shipping</Typography>
                  </Stack>
                </Stack>
              </Box>
            </Stack>

            <Divider sx={{ my: 2 }} />

            {/* Specifications Table */}
            <Box sx={{ mb: 2.5 }}>
              <Typography variant="h6" sx={{ fontWeight: 750, mb: 1.5 }}>Specifications</Typography>
              <Paper variant="outlined" sx={{ overflow: "hidden" }}>
                <Table size="small">
                  <TableBody>
                    <TableRow>
                      <TableCell sx={{ width: "34%", color: "text.secondary", fontWeight: 600 }}>Brand</TableCell>
                      <TableCell>{product.brand}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ color: "text.secondary", fontWeight: 600 }}>Category</TableCell>
                      <TableCell>{category}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ color: "text.secondary", fontWeight: 600 }}>Product Name</TableCell>
                      <TableCell>{product.name}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ color: "text.secondary", fontWeight: 600 }}>Availability</TableCell>
                      <TableCell>{product.stockQuantity > 0 ? `In stock (${product.stockQuantity} units)` : "Out of stock"}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ color: "text.secondary", fontWeight: 600 }}>Payment</TableCell>
                      <TableCell>Cash on Delivery</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </Paper>
            </Box>

            {/* Full Description */}
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 750, mb: 1 }}>Product Description</Typography>
              <Typography sx={{ whiteSpace: "pre-line", lineHeight: 1.8, color: "#475467" }}>
                {product.description || "No additional description is available for this product."}
              </Typography>
            </Box>

            {/* Customer Reviews */}
            <Box id="customer-reviews">
              <ProductReviewsSection productId={product.id} onSummaryChange={handleSummaryChange} />
            </Box>
          </Box>
        </Stack>
      </Paper>

      {/* Similar Products */}
      {similarProducts.length > 0 && (
        <Paper elevation={0} sx={{ mt: 2.5, p: { xs: 1.5, md: 2.5 }, border: "1px solid #e8ebef", borderRadius: 2 }}>
          <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", mb: 2 }}>
            <Typography variant="h6" sx={{ fontWeight: 750 }}>Similar Products</Typography>
            <Button component={Link} to={`/products?category=${encodeURIComponent(product.category)}`}>
              View all {category}
            </Button>
          </Stack>
          <Grid container spacing={{ xs: 1.2, sm: 2 }}>
            {similarProducts.map((item) => (
              <Grid key={item.id} size={{ xs: 6, sm: 4, md: 3 }}>
                <ProductCard product={item} />
              </Grid>
            ))}
          </Grid>
        </Paper>
      )}

      <Snackbar open={Boolean(snackbar)} autoHideDuration={2500} onClose={() => setSnackbar("")} message={snackbar} />
    </Container>
  );
}
