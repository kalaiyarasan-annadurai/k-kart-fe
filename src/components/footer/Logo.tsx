import { Box, Typography } from "@mui/material";
import ShoppingBagIcon from "@mui/icons-material/ShoppingBag";
import { Link } from "react-router-dom";

const Logo = () => {
  return (
    <Link
      to="/"
      style={{
        textDecoration: "none",
        color: "inherit",
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1,
          minWidth: 140,
        }}
      >
        <ShoppingBagIcon
          sx={{
            color: "secondary.main",
            fontSize: 34,
          }}
        />

        <Box>
          <Typography
            variant="h5"
            sx={{
              fontWeight: 800,
              color: "white",
            }}
          >
            K-Kart
          </Typography>

          <Typography
            variant="caption"
            sx={{
              color: "#FFE082",
            }}
          >
            Explore Plus
          </Typography>
        </Box>
      </Box>
    </Link>
  );
};

export default Logo;