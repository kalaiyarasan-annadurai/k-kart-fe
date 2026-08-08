import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";

import {
  Badge,
  IconButton,
} from "@mui/material";

const Wishlist = () => {
  return (
    <IconButton color="inherit">
      <Badge
        badgeContent={2}
        color="secondary"
      >
        <FavoriteBorderIcon />
      </Badge>
    </IconButton>
  );
};

export default Wishlist;