import { useEffect, useState } from "react";
import { Alert, Box, Button, Container, Grid, Paper, Stack, Typography } from "@mui/material";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import PhoneIphoneIcon from "@mui/icons-material/PhoneIphone";
import LaptopMacIcon from "@mui/icons-material/LaptopMac";
import HeadphonesIcon from "@mui/icons-material/Headphones";
import WatchIcon from "@mui/icons-material/Watch";
import HomeIcon from "@mui/icons-material/Home";
import { Link } from "react-router-dom";
import ProductCard from "./ProductCard";
import { getHomePageProducts, type Product } from "../../../api/axios";

const categories = [
  { label: "Mobiles", category: "MOBILE", icon: <PhoneIphoneIcon /> },
  { label: "Laptops", category: "LAPTOP", icon: <LaptopMacIcon /> },
  { label: "Audio", category: "HEADPHONES", icon: <HeadphonesIcon /> },
  { label: "Smart watches", category: "SMART_WATCH", icon: <WatchIcon /> },
  { label: "Home", category: "HOME_KITCHEN", icon: <HomeIcon /> },
];

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState("");
  useEffect(() => { getHomePageProducts().then(setProducts).catch(() => setError("Could not load products. Please try again shortly.")); }, []);

  return <Box sx={{ pb: 5 }}>
    <Container  maxWidth="xl" sx={{ ...({ pt: { xs: 2, md: 3 } }) }}>
      <Paper elevation={0} sx={{ display: "flex", justifyContent: "center", gap: { xs: 1, sm: 3, md: 7 }, py: 2, px: 1, mb: 2.5, overflowX: "auto", border: "1px solid #edf0f4", borderRadius: 2 }}>
        {categories.map((item) => <Button key={item.category} component={Link} to={`/products?category=${item.category}`} color="inherit" sx={{ minWidth: 88, flexDirection: "column", gap: 0.4, color: "#344054", fontSize: 12, fontWeight: 650, whiteSpace: "nowrap", "& .MuiSvgIcon-root": { color: "primary.main", fontSize: 27 } }}>{item.icon}{item.label}</Button>)}
      </Paper>

      <Paper elevation={0} sx={{ position: "relative", overflow: "hidden", minHeight: { xs: 250, md: 310 }, display: "flex", alignItems: "center", p: { xs: 3, sm: 5, md: 7 }, color: "#fff", background: "linear-gradient(115deg, #0b3d91 0%, #1769d2 55%, #62a9ff 100%)", borderRadius: 2.5, mb: 3 }}>
        <Box sx={{ position: "absolute", width: 330, height: 330, right: { xs: -130, md: 100 }, top: -70, borderRadius: "50%", border: "1px solid rgba(255,255,255,.22)", boxShadow: "0 0 0 34px rgba(255,255,255,.07), 0 0 0 72px rgba(255,255,255,.05)" }} />
        <Box sx={{ position: "relative", maxWidth: 580 }}>
          <Typography variant="overline" sx={{ letterSpacing: 2, color: "#d8eaff", fontWeight: 700 }}>THE LATEST, ALL IN ONE PLACE</Typography>
          <Typography variant="h3" component="h1" sx={{ mt: 0.5, mb: 1.5, color: "#fff", fontWeight: 800, letterSpacing: -1, lineHeight: 1.05, fontSize: { xs: 32, sm: 42, md: 52 } }}>Find your next<br />favorite thing.</Typography>
          <Typography sx={{ mb: 2.5, color: "rgba(255,255,255,.86)", maxWidth: 460 }}>Explore new arrivals, everyday essentials, and great finds picked for you.</Typography>
          <Button component={Link} to="/products" variant="contained" endIcon={<ArrowForwardIcon />} sx={{ px: 2.5, py: 1.1, bgcolor: "#ffd54f", color: "#172337", "&:hover": { bgcolor: "#ffe082" } }}>Explore products</Button>
        </Box>
      </Paper>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <Paper elevation={0} sx={{ p: { xs: 1.5, md: 2.5 }, border: "1px solid #edf0f4", borderRadius: 2 }}>
        <Stack direction="row"   sx={{ alignItems: "center", justifyContent: "space-between", ...({ pb: 2, mb: 2, borderBottom: "1px solid #edf0f4" }) }}>
          <Box><Typography variant="h5" sx={{ fontWeight: 750 }} color="#172337">Trending Products</Typography><Typography variant="body2" color="text.secondary">Popular picks to get you started</Typography></Box>
          <Button component={Link} to="/products" endIcon={<ArrowForwardIcon />} sx={{ whiteSpace: "nowrap" }}>View all</Button>
        </Stack>
        <Grid container spacing={{ xs: 1.5, md: 2 }}>
          {products.map((product) => <Grid key={product.id} size={{ xs: 6, sm: 4, md: 3, lg: 3 }}><ProductCard product={product} /></Grid>)}
        </Grid>
      </Paper>
    </Container>
  </Box>;
}
