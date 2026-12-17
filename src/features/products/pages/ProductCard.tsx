import { useState, type MouseEvent } from "react";
import { Alert, Box, Button, Card, CardActionArea, CardContent, CardMedia, Snackbar, Typography } from "@mui/material";
import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined";
import { Link } from "react-router-dom";
import { addToCart } from "../../../api/cart";
import FavoriteButton from "../../wishlist/FavoriteButton";

type Product = { id: number; name: string; price: number; imageUrl?: string | null; brand?: string; stockQuantity?: number; averageRating?: number | null; reviewCount?: number | null; };
export default function ProductCard({ product }: { product: Product }) {
  const [adding, setAdding] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);
  const handleAdd = async (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault(); event.stopPropagation(); setAdding(true);
    try { await addToCart(product.id); setMessage(`${product.name} added to cart`); setError(false); }
    catch { setMessage("Could not add this item. Please try again."); setError(true); }
    finally { setAdding(false); }
  };
  return <>
    <Card sx={{ height: "100%", display: "flex", flexDirection: "column", position: "relative", overflow: "hidden", "&:hover": { boxShadow: "0 8px 22px rgba(23,35,55,.12)" } }}>
      <Box sx={{ position: "absolute", zIndex: 2, top: 9, right: 9 }}><FavoriteButton productId={product.id} /></Box>
      <CardActionArea component={Link} to={`/products/${product.id}`} sx={{ flexGrow: 1 }}>
        {product.imageUrl ? <CardMedia component="img"  image={product.imageUrl} alt={product.name} sx={{ ...({ width: "100%", height: { xs: 165, sm: 190, md: 220 }, objectFit: "contain", boxSizing: "border-box", p: { xs: 1.5, sm: 2 }, bgcolor: "common.white" }) }} /> : <CardMedia sx={{ height: 220, bgcolor: "grey.100", display: "grid", placeItems: "center" }}><Typography color="text.secondary">K-Kart</Typography></CardMedia>}
        <CardContent sx={{ pb: 1 }}><Typography sx={{ fontWeight: 650, lineHeight: 1.35, minHeight: 40, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{product.name}</Typography><Typography color="text.secondary" variant="body2">{product.brand}</Typography>{Boolean(product.reviewCount) && <Typography variant="caption" sx={{ display: "inline-flex", alignItems: "center", gap: 0.5, mt: 0.5, px: 0.8, py: 0.15, borderRadius: 1, bgcolor: "#eef7ee", color: "#1b5e20", fontWeight: 700 }}>★ {Number(product.averageRating ?? 0).toFixed(1)} ({product.reviewCount})</Typography>}<Typography sx={{ fontWeight: 750, color: "primary.main", mt: 1 }}>₹{Number(product.price).toLocaleString("en-IN")}</Typography></CardContent>
      </CardActionArea>
      <CardContent sx={{ pt: 0 }}><Button onClick={handleAdd} disabled={adding || product.stockQuantity === 0} variant="contained" fullWidth size="small" startIcon={<ShoppingCartOutlinedIcon />}>{product.stockQuantity === 0 ? "Out of stock" : adding ? "Adding…" : "Add to cart"}</Button></CardContent>
    </Card>
    <Snackbar open={Boolean(message)} autoHideDuration={3000} onClose={() => setMessage("")}><Alert severity={error ? "error" : "success"} onClose={() => setMessage("")}>{message}</Alert></Snackbar>
  </>;
}
