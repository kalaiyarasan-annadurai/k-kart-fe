import {
  Avatar,
  Box,
  Menu,
  MenuItem,
  Typography,
  IconButton,
} from "@mui/material";

import PersonIcon from "@mui/icons-material/Person";

import { useState } from "react";

const ProfileMenu = () => {
  const [anchorEl, setAnchorEl] =
    useState<null | HTMLElement>(null);

  return (
    <>
      <IconButton
        onClick={(e) =>
          setAnchorEl(e.currentTarget)
        }
      >
        <Avatar
          sx={{
            width: 34,
            height: 34,
          }}
        >
          <PersonIcon />
        </Avatar>
      </IconButton>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() =>
          setAnchorEl(null)
        }
      >
        <MenuItem>
          My Profile
        </MenuItem>

        <MenuItem>
          Orders
        </MenuItem>

        <MenuItem>
          Wishlist
        </MenuItem>

        <MenuItem>
          Logout
        </MenuItem>
      </Menu>
    </>
  );
};

export default ProfileMenu;