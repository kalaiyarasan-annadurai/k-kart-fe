import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Alert, Box, Button, Container, FormControl, Grid, InputLabel, MenuItem, Pagination, Paper, Select, Stack, TextField, Typography } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import { type Product, getProducts } from "../../../api/axios";
import ProductCard from "./ProductCard";

const cats = ["MOBILE", "LAPTOP", "TABLET", "SMART_WATCH", "HEADPHONES", "CAMERA", "MEN_FASHION", "WOMEN_FASHION", "FOOTWEAR", "BEAUTY", "GROCERY", "HOME_KITCHEN", "FURNITURE", "BOOKS", "TOYS", "SPORTS", "ELECTRONICS", "APPLIANCES", "AUTOMOTIVE", "HEALTH", "PET_SUPPLIES"];
const aliases: Record<string, string> = { mobiles: "MOBILE", fashion: "MEN_FASHION", electronics: "ELECTRONICS", grocery: "GROCERY", home: "HOME_KITCHEN" };
const formatCategory = (value: string) => value ? value.replaceAll("_", " ").toLowerCase().replace(/\b\w/g, c => c.toUpperCase()) : "All products";

export default function ProductListingPage() {
  const [params, setParams] = useSearchParams();
  const [category, setCategory] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(0);
  const [products, setProducts] = useState<Product[]>([]);
  const [pages, setPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    queueMicrotask(() => {
    const rawCategory = params.get("category") || "";
    const requestedCategory = aliases[rawCategory.toLowerCase()] || rawCategory.toUpperCase();
    setQ(params.get("q") || ""); setCategory(requestedCategory); setLoading(true);
    getProducts({ q: params.get("q") || undefined, category: requestedCategory || undefined, page, size: 12 })
      .then(data => { setProducts(data.content); setPages(data.totalPages); setError(""); })
      .catch(() => setError("Could not load products. Check that the product service is running."))
      .finally(() => setLoading(false));
    });
  }, [params, page]);

  const apply = () => {
    const next = new URLSearchParams();
    if (q.trim()) next.set("q", q.trim());
    if (category) next.set("category", category);
    setPage(0); setParams(next);
  };

  return <Container  maxWidth="xl" sx={{ ...({ py: { xs: 2, md: 3 } }) }}>
    <Stack direction="row" spacing={1}  sx={{ alignItems: "center", ...({ mb: 1, fontSize: 13 }) }}><Link to="/" style={{ color: "#667085", textDecoration: "none" }}>Home</Link><Typography color="text.disabled">/</Typography><Typography sx={{ fontSize: 13 }} color="text.secondary">{formatCategory(category)}</Typography></Stack>
    <Paper elevation={0} sx={{ p: { xs: 1.5, md: 2.5 }, mb: 2, border: "1px solid #e8ebef", borderRadius: 2 }}>
      <Stack direction={{ xs: "column", md: "row" }} sx={{ justifyContent: "space-between", alignItems: { md: "center" } }}  spacing={1.5}>
        <Box><Typography variant="h5" sx={{ fontWeight: 750 }} color="#172337">{q ? `Results for “${q}”` : formatCategory(category)}</Typography><Typography variant="body2" color="text.secondary">Browse products and choose what works for you.</Typography></Box>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1.2} sx={{ width: { xs: "100%", md: "auto" } }}>
          <TextField size="small" placeholder="Search products and brands" value={q} onChange={e => setQ(e.target.value)} onKeyDown={e => e.key === "Enter" && apply()} sx={{ minWidth: { sm: 250 } }} />
          <FormControl size="small" sx={{ minWidth: { xs: "100%", sm: 190 } }}><InputLabel id="category-label">Category</InputLabel><Select labelId="category-label" label="Category" value={category} onChange={e => setCategory(e.target.value)}><MenuItem value="">All categories</MenuItem>{cats.map(c => <MenuItem key={c} value={c}>{formatCategory(c)}</MenuItem>)}</Select></FormControl>
          <Button onClick={apply} variant="contained" startIcon={<SearchIcon />} sx={{ px: 2.5 }}>Search</Button>
        </Stack>
      </Stack>
    </Paper>
    {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
    {loading ? <Paper elevation={0} sx={{ p: 5, textAlign: "center" }}><Typography color="text.secondary">Loading products…</Typography></Paper> : products.length === 0 ? <Paper elevation={0} sx={{ p: 5, textAlign: "center" }}><Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }} >No products found</Typography><Typography color="text.secondary">Try another search or category.</Typography></Paper> : <Paper elevation={0} sx={{ p: { xs: 1.2, sm: 2 }, border: "1px solid #e8ebef", borderRadius: 2 }}>
      <Grid container spacing={{ xs: 1.2, sm: 2 }}>
        {products.map(p => <Grid key={p.id} size={{ xs: 6, sm: 4, md: 3 }}><ProductCard product={p} /></Grid>)}
      </Grid>
    </Paper>}
    {pages > 1 && <Box sx={{ display: "flex", justifyContent: "center", mt: 3 }}  ><Pagination page={page + 1} count={pages} onChange={(_, n) => { setPage(n - 1); window.scrollTo({ top: 0, behavior: "smooth" }); }} color="primary" shape="rounded" /></Box>}
  </Container>;
}
