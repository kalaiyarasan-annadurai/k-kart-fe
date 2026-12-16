import { Box, Container, Grid, Link as MuiLink, Stack, Typography } from "@mui/material";
import { Link } from "react-router-dom";

const groups = [
  { title: "ABOUT K-KART", links: [["Our store", "/"], ["Browse products", "/products"]] },
  { title: "HELP", links: [["Your account", "/account"], ["Your orders", "/orders"], ["Wishlist", "/wishlist"], ["Shopping cart", "/cart"]] },
  { title: "SHOP BY", links: [["Mobiles", "/products?category=MOBILE"], ["Electronics", "/products?category=ELECTRONICS"]] },
];

export default function Footer() {
  return <Box component="footer" sx={{ mt: "auto", bgcolor: "#172337", color: "#fff", pt: 4, pb: 2 }}>
    <Container sx={{ maxWidth: "xl" }}>
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 4 }}><Typography sx={{ fontWeight: 800, fontSize: 20, mb: 1 }}  >K-Kart</Typography><Typography variant="body2" sx={{ color: "#b9c3d2", maxWidth: 300 }}>A thoughtful place to find everyday favorites and new discoveries.</Typography></Grid>
        {groups.map(group => <Grid key={group.title} size={{ xs: 6, sm: 4, md: 2.5 }}><Typography variant="overline" sx={{ color: "#aebbd0", fontWeight: 700 }}>{group.title}</Typography><Stack spacing={0.8} sx={{ mt: 1 }}>{group.links.map(([label, to]) => <MuiLink key={label} component={Link} to={to} underline="hover" color="inherit" variant="body2">{label}</MuiLink>)}</Stack></Grid>)}
      </Grid>
      <Box sx={{ borderTop: "1px solid rgba(255,255,255,.15)", mt: 3, pt: 2 }}><Typography variant="caption" sx={{ color: "#b9c3d2" }}>© K-Kart · Built for easier everyday shopping</Typography></Box>
    </Container>
  </Box>;
}
