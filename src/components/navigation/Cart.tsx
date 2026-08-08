import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";

import {
  Badge,
  IconButton,
} from "@mui/material";

const Cart = () => {
  return (
    <IconButton color="inherit">
      <Badge
        badgeContent={9}
        color="secondary"
      >
        <ShoppingCartIcon />
      </Badge>
    </IconButton>
  );
};

export default Cart;