import React from "react";
import {
  Drawer,
  Box,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  Typography,
  IconButton,
} from "@mui/material";

import CloseIcon from "@mui/icons-material/Close";
import HomeIcon from "@mui/icons-material/Home";
import SmartphoneIcon from "@mui/icons-material/Smartphone";
import CheckroomIcon from "@mui/icons-material/Checkroom";
import LaptopMacIcon from "@mui/icons-material/LaptopMac";
import LocalGroceryStoreIcon from "@mui/icons-material/LocalGroceryStore";
import WeekendIcon from "@mui/icons-material/Weekend";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import PersonIcon from "@mui/icons-material/Person";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";

import { useNavigate, useLocation } from "react-router-dom";

interface ResponsiveMobileDrawerProps {
  open: boolean;
  onClose: () => void;
}

const categories = [
  {
    name: "Mobiles",
    icon: <SmartphoneIcon />,
    path: "/products?category=mobiles",
  },
  {
    name: "Fashion",
    icon: <CheckroomIcon />,
    path: "/products?category=fashion",
  },
  {
    name: "Electronics",
    icon: <LaptopMacIcon />,
    path: "/products?category=electronics",
  },
  {
    name: "Grocery",
    icon: <LocalGroceryStoreIcon />,
    path: "/products?category=grocery",
  },
  {
    name: "Home",
    icon: <WeekendIcon />,
    path: "/products?category=home",
  },
];

const ResponsiveMobileDrawer: React.FC<
  ResponsiveMobileDrawerProps
> = ({ open, onClose }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleNavigate = (path: string) => {
    navigate(path);
    onClose();
  };

  return (
    <Drawer
      anchor="left"
      open={open}
      onClose={onClose}
      sx={{
        '& .MuiDrawer-paper': {
          width: 300,
        },
      }}
    >
      {/* Header */}
      <Box
        sx={{
          bgcolor: "primary.main",
          color: "white",
          p: 2,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Box>
          <Typography
            // variant="h6"
            // fontWeight={700}
          >
            K-Kart
          </Typography>

          <Typography
            variant="caption"
          >
            Explore More
          </Typography>
        </Box>

        <IconButton
          onClick={onClose}
          sx={{ color: "white" }}
        >
          <CloseIcon />
        </IconButton>
      </Box>

      {/* Main Navigation */}
      <List>
        <ListItemButton
          selected={
            location.pathname === "/"
          }
          onClick={() =>
            handleNavigate("/")
          }
        >
          <ListItemIcon>
            <HomeIcon />
          </ListItemIcon>

          <ListItemText
            primary="Home"
          />
        </ListItemButton>

        <ListItemButton
          selected={
            location.pathname === "/cart"
          }
          onClick={() =>
            handleNavigate("/cart")
          }
        >
          <ListItemIcon>
            <ShoppingCartIcon />
          </ListItemIcon>

          <ListItemText
            primary="Cart"
          />
        </ListItemButton>

        <ListItemButton
          onClick={() =>
            handleNavigate("/account")
          }
        >
          <ListItemIcon>
            <PersonIcon />
          </ListItemIcon>

          <ListItemText
            primary="My Account"
          />
        </ListItemButton>

        <ListItemButton
          onClick={() =>
            handleNavigate("/orders")
          }
        >
          <ListItemIcon>
            <ReceiptLongIcon />
          </ListItemIcon>

          <ListItemText
            primary="Orders"
          />
        </ListItemButton>
      </List>

      <Divider />

      {/* Categories */}
      <Box
        sx={{
          px: 2,
          py: 1.5,
        }}
      >
        <Typography
        //   variant="subtitle2"
        //   color="text.secondary"
        //   fontWeight={700}
        >
          SHOP BY CATEGORY
        </Typography>
      </Box>

      <List>
        {categories.map(
          (category) => (
            <ListItemButton
              key={category.name}
              onClick={() =>
                handleNavigate(
                  category.path
                )
              }
            >
              <ListItemIcon>
                {category.icon}
              </ListItemIcon>

              <ListItemText
                primary={
                  category.name
                }
              />
            </ListItemButton>
          )
        )}
      </List>

      <Divider />

      {/* Footer */}
      <Box
        sx={{
          mt: "auto",
          p: 2,
          bgcolor: "#f5f5f5",
        }}
      >
        <Typography
          variant="body2"
          color="text.secondary"
        >
          K-Kart v1.0
        </Typography>

        <Typography
          variant="caption"
          color="text.secondary"
        >
          Shop Smart. Live Better.
        </Typography>
      </Box>
    </Drawer>
  );
};

export default ResponsiveMobileDrawer;