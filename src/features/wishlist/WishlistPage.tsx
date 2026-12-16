import { useEffect, useState } from "react";
import { Alert, Box, Button, Container, Grid, Paper, Typography } from "@mui/material";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import { Link } from "react-router-dom";
import { getProductById, type Product } from "../../api/axios";
import ProductCard from "../products/pages/ProductCard";
import { useWishlist } from "./useWishlist";

export default function WishlistPage() {
  const { ids, loaded } = useWishlist();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const signedIn = Boolean(sessionStorage.getItem("kkart-token"));

  useEffect(() => {
    let alive = true;
    if (!loaded || !signedIn || ids.length === 0) { queueMicrotask(() => { if (alive) { setProducts([]); setLoading(false); } }); return () => { alive = false; }; }
    queueMicrotask(() => { if (alive) { setLoading(true); setError(""); } });
    Promise.all(ids.map(id => getProductById(id).catch(() => null)))
      .then(results => { if (alive) setProducts(results.filter((p): p is Product => p !== null && p.active)); })
      .catch(() => { if (alive) setError("Could not load saved products. Please try again."); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [ids, loaded, signedIn]);

  return <Container  maxWidth="xl" sx={{ ...({ py: { xs: 2, md: 3 } }) }}>
    <Typography variant="h5" sx={{ fontWeight: 750, mb: 2 }} color="#172337" >My wishlist</Typography>
    {!signedIn ? <Paper elevation={0} sx={{ p: { xs: 3, md: 5 }, textAlign: "center", border: "1px solid #e8ebef" }}><FavoriteBorderIcon color="primary" sx={{ fontSize: 42, mb: 1 }} /><Typography variant="h6" sx={{ fontWeight: 700 }}>Sign in to see your saved items</Typography><Typography color="text.secondary" sx={{ mb: 2 }}>Your wishlist is saved to your account and available when you sign in.</Typography><Button component={Link} to={`/login?next=${encodeURIComponent("/wishlist")}`} variant="contained">Sign in</Button></Paper>
      : !loaded || loading ? <Box sx={{ py: 5, textAlign: "center" }}><Typography color="text.secondary">Loading your wishlist…</Typography></Box>
      : error ? <Alert severity="error">{error}</Alert>
      : products.length === 0 ? <Paper elevation={0} sx={{ p: { xs: 3, md: 5 }, textAlign: "center", border: "1px solid #e8ebef" }}><FavoriteBorderIcon color="disabled" sx={{ fontSize: 42, mb: 1 }} /><Typography variant="h6" sx={{ fontWeight: 700 }}>Your wishlist is empty</Typography><Typography color="text.secondary" sx={{ mb: 2 }}>Tap the heart on a product to save it for later.</Typography><Button component={Link} to="/products" variant="contained">Explore products</Button></Paper>
      : <Grid container spacing={{ xs: 1.2, sm: 2 }}>{products.map(product => <Grid key={product.id} size={{ xs: 6, sm: 4, md: 3 }}><ProductCard product={product} /></Grid>)}</Grid>}
  </Container>;
}
