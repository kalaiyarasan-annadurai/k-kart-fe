import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Alert, Box, Breadcrumbs, Button, CircularProgress, Container, Divider, Paper, Stack, Typography } from "@mui/material";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import BoltIcon from "@mui/icons-material/Bolt";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import ReplayOutlinedIcon from "@mui/icons-material/ReplayOutlined";
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";
import { getProductById, type Product } from "../../../api/axios";
import { addToCart } from "../../../api/cart";
import FavoriteButton from "../../wishlist/FavoriteButton";

export default function ProductDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [added, setAdded] = useState(false);
  const [adding, setAdding] = useState(false);
  useEffect(() => {
    let alive = true;
    getProductById(Number(id)).then(p => alive && setProduct(p)).catch(() => alive && setError("Product not found or the service is unavailable.")).finally(() => alive && setLoading(false));
    return () => { alive = false; };
  }, [id]);
  const add = async (goToCart = false) => {
    if (!product) return;
    setAdding(true); setError("");
    try { await addToCart(product.id); setAdded(true); if (goToCart) navigate("/cart"); }
    catch { setError("Could not add this item to your cart. Please try again."); }
    finally { setAdding(false); }
  };

  if (loading) return <Box   sx={{ display: "grid", minHeight: "50vh", ...({ placeItems: "center" }) }}><CircularProgress /></Box>;
  if (error && !product) return <Container sx={{ py: 6 }}><Alert severity="error">{error}</Alert><Button component={Link} to="/products" sx={{ mt: 2 }}>Browse products</Button></Container>;
  if (!product) return null;
  const category = product.category?.replaceAll("_", " ").toLowerCase().replace(/\b\w/g, c => c.toUpperCase());

  return <Container  maxWidth="xl" sx={{ ...({ py: { xs: 2, md: 3 } }) }}>
    <Breadcrumbs sx={{ mb: 2, fontSize: 13 }}><Link to="/">Home</Link><Link to={`/products?category=${encodeURIComponent(product.category)}`}>{category}</Link><Typography color="text.secondary" sx={{ fontSize: 13 }}>{product.name}</Typography></Breadcrumbs>
    <Paper elevation={0} sx={{ p: { xs: 1.5, sm: 2.5, md: 3 }, border: "1px solid #e8ebef", borderRadius: 2 }}>
      <Stack direction={{ xs: "column", md: "row" }} spacing={{ xs: 2, md: 4 }} sx={{ alignItems: "stretch" }}>
        <Box sx={{ position: "relative", width: { xs: "100%", md: "42%" }, minHeight: { xs: 280, md: 480 }, border: "1px solid #edf0f4", borderRadius: 2, display: "grid", placeItems: "center", p: { xs: 1, md: 2 }, bgcolor: "#fff" }}>
          <Box sx={{ position: "absolute", top: 12, right: 12, zIndex: 1 }}><FavoriteButton productId={product.id} /></Box>
          {product.imageUrl ? <Box component="img" src={product.imageUrl} alt={product.name} sx={{ width: "100%", height: { xs: 300, md: 450 }, objectFit: "contain" }} /> : <Typography color="text.secondary">Product image unavailable</Typography>}
        </Box>
        <Box sx={{ flex: 1, minWidth: 0, py: { md: 1 } }}>
          <Typography variant="overline" color="text.secondary" sx={{ fontWeight: 700, letterSpacing: 1 }}>{product.brand} · {category}</Typography>
          <Typography variant="h4" component="h1"  color="#172337" sx={{ fontWeight: 750, ...({ mt: 0.5, mb: 1, fontSize: { xs: 25, md: 32 }, lineHeight: 1.25 }) }}>{product.name}</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>Explore product details and availability</Typography>
          <Divider sx={{ mb: 2 }} />
          <Typography variant="h4"  color="primary.main" sx={{ fontWeight: 800, ...({ mb: 0.5 }) }}>₹{Number(product.price).toLocaleString("en-IN")}</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>Inclusive of all taxes</Typography>
          <Paper variant="outlined" sx={{ p: 1.5, mb: 2, bgcolor: "#f7faff", borderColor: "#dce9ff" }}>
            <Stack direction="row" spacing={1.2} sx={{ alignItems: "center" }}><LocalShippingOutlinedIcon color="primary"/><Box><Typography sx={{ fontWeight: 700, fontSize: 14 }} >Delivery and availability</Typography><Typography variant="body2" color="text.secondary">Availability can be confirmed during checkout.</Typography></Box></Stack>
          </Paper>
          <Typography color={product.stockQuantity > 0 ? "success.main" : "error.main"}  sx={{ fontWeight: 700, ...({ mb: 2 }) }}>{product.stockQuantity > 0 ? "In stock" : "Currently unavailable"}</Typography>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          {added && <Alert severity="success" sx={{ mb: 2 }}>Added to your cart.</Alert>}
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ mb: 2.5 }}>
            <Button onClick={() => void add()} disabled={!product.stockQuantity || adding} variant="contained" size="large" startIcon={<ShoppingCartIcon />} sx={{ flex: 1, py: 1.4 }}>{adding ? "Adding…" : "Add to cart"}</Button>
            <Button onClick={() => void add(true)} disabled={!product.stockQuantity || adding} variant="contained" size="large" color="secondary" startIcon={<BoltIcon />} sx={{ flex: 1, py: 1.4, color: "#172337" }}>Buy now</Button>
          </Stack>
          <Stack direction="row" spacing={2} sx={{ flexWrap: "wrap" }} useFlexGap>
            <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}><VerifiedUserOutlinedIcon fontSize="small" color="action"/><Typography variant="caption" color="text.secondary">Secure checkout</Typography></Stack>
            <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}><ReplayOutlinedIcon fontSize="small" color="action"/><Typography variant="caption" color="text.secondary">Order support</Typography></Stack>
          </Stack>
        </Box>
      </Stack>
    </Paper>
    <Paper elevation={0} sx={{ mt: 2, p: { xs: 2, md: 3 }, border: "1px solid #e8ebef", borderRadius: 2 }}>
      <Typography variant="h6" sx={{ fontWeight: 750, mb: 1.5 }} >Product details</Typography>
      <Divider sx={{ mb: 2 }} />
      <Typography sx={{ whiteSpace: "pre-line", lineHeight: 1.8, color: "#475467" }}>{product.description || "No additional description is available for this product."}</Typography>
    </Paper>
  </Container>;
}
