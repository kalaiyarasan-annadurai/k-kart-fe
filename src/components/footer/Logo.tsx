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
          minWidth: { xs: 38, sm: 140 },
        }}
      >
        <ShoppingBagIcon
          sx={{
            color: "secondary.main",
            fontSize: { xs: 30, sm: 34 },
          }}
        />

        <Box>
          <Typography
            variant="h5"
            sx={{
              fontWeight: 800,
              color: "white",
              fontSize: { xs: 18, sm: 24 },
            }}
          >
            K-Kart
          </Typography>

          <Typography
            variant="caption"
            sx={{
              color: "#FFE082",
              display: { xs: "none", sm: "block" },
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
