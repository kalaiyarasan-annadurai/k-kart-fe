
import { AppBar, Toolbar, Typography, TextField, Badge } from '@mui/material';
import Logo from '../footer/Logo';
import SearchBar from './SearchBar';
import DeliveryLocation from './DeliveryLocation';
import ProfileMenu from './ProfileMenu';
import Wishlist from './Wishlist';
import Cart from './Cart';
export default function Navbar() {
    return (
        <AppBar position="sticky">

            <Toolbar>

                <Logo />

                <SearchBar />

                <DeliveryLocation />

                <ProfileMenu />

                <Wishlist />

                <Cart />

            </Toolbar>
        </AppBar>
    );
}
