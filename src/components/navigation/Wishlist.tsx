import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import { Badge, IconButton } from "@mui/material";
import { Link } from "react-router-dom";
import { useWishlist } from "../../features/wishlist/useWishlist";

export default function Wishlist() {
  const { ids } = useWishlist();
  return <IconButton component={Link} to="/wishlist" color="inherit" aria-label={`Wishlist, ${ids.length} saved items`}>
    <Badge badgeContent={ids.length} color="secondary"><FavoriteBorderIcon /></Badge>
  </IconButton>;
}
