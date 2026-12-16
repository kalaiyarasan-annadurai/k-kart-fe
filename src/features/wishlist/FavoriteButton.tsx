import { useState, type MouseEvent } from "react";
import { Alert, IconButton, Snackbar, Tooltip } from "@mui/material";
import FavoriteIcon from "@mui/icons-material/Favorite";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import { useLocation, useNavigate } from "react-router-dom";
import { useWishlist } from "./useWishlist";

export default function FavoriteButton({ productId }: { productId: number }) {
  const { ids, toggle } = useWishlist();
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const saved = ids.includes(productId);
  const onClick = async (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault(); event.stopPropagation();
    if (!sessionStorage.getItem("kkart-token")) {
      navigate(`/login?next=${encodeURIComponent(location.pathname + location.search)}`);
      return;
    }
    setBusy(true);
    try { await toggle(productId); setNotice(saved ? "Removed from your wishlist" : "Saved to your wishlist"); setError(false); }
    catch (cause) {
      const status = (cause as { response?: { status?: number } }).response?.status;
      if (status === 401) { sessionStorage.removeItem("kkart-token"); window.dispatchEvent(new Event("kkart-auth-changed")); navigate(`/login?next=${encodeURIComponent(location.pathname + location.search)}`); }
      else { setNotice("Could not update your wishlist. Please try again."); setError(true); }
    }
    finally { setBusy(false); }
  };
  return <>
    <Tooltip title={saved ? "Remove from wishlist" : "Add to wishlist"}>
      <IconButton onClick={onClick} disabled={busy} aria-label={saved ? "Remove from wishlist" : "Add to wishlist"} sx={{ bgcolor: "rgba(255,255,255,.94)", boxShadow: "0 2px 8px rgba(16,24,40,.12)", "&:hover": { bgcolor: "#fff" } }}>
        {saved ? <FavoriteIcon sx={{ color: "#e53955" }} /> : <FavoriteBorderIcon sx={{ color: "#344054" }} />}
      </IconButton>
    </Tooltip>
    <Snackbar open={Boolean(notice)} autoHideDuration={2600} onClose={() => setNotice("")}><Alert severity={error ? "error" : "success"} onClose={() => setNotice("")}>{notice}</Alert></Snackbar>
  </>;
}
