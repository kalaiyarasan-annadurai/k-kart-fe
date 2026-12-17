
import { AppBar, Toolbar, Box, Button } from '@mui/material';
import { Link } from 'react-router-dom';
import Logo from '../footer/Logo';
import SearchBar from './SearchBar';
import DeliveryLocation from './DeliveryLocation';
import ProfileMenu from './ProfileMenu';
import NotificationsBell from './NotificationsBell';
import Wishlist from './Wishlist';
import Cart from './Cart';
export default function Navbar() {
    return (
        <AppBar  color="primary" sx={{ position: "sticky", ...({ zIndex: (theme) => theme.zIndex.appBar }) }}>
            <Toolbar sx={{ gap: { xs: 0.5, sm: 1.5 }, px: { xs: 1.5, md: 4 }, minHeight: { xs: 64, md: 76 } }}>
                <Logo />
                <SearchBar />
                <DeliveryLocation />
                <ProfileMenu />
                <NotificationsBell />
                <Wishlist />
                <Cart />
            </Toolbar>
            <Box sx={{ bgcolor: "#fff", color: "#172337", display: "flex", justifyContent: "center", gap: { xs: 0.5, md: 4 }, px: 1, overflowX: "auto", borderBottom: "1px solid #e8ebef", scrollbarWidth: "none", "&::-webkit-scrollbar": { display: "none" } }}>
                {[["For you", "/"], ["Mobiles", "/products?category=MOBILE"], ["Electronics", "/products?category=ELECTRONICS"], ["Fashion", "/products?category=MEN_FASHION"], ["Home", "/products?category=HOME_KITCHEN"], ["Deals", "/products"], ["Shopping assistant", "/assistant"]].map(([label, to]) => (
                    <Button key={label} component={Link} to={to} color="inherit" sx={{ flex: "0 0 auto", minHeight: 44, px: { xs: 1.2, md: 2 }, borderRadius: 0, fontSize: 14, fontWeight: 650, whiteSpace: "nowrap", "&:hover": { color: "primary.main", bgcolor: "transparent" } }}>{label}</Button>
                ))}
            </Box>
        </AppBar>
    );
}
