import LocationOnIcon from "@mui/icons-material/LocationOn";
import {
  Box,
  Typography,
} from "@mui/material";

const DeliveryLocation = () => {
  return (
    <Box
      sx={{
        display: {
          xs: "none",
          lg: "flex",
        },
        alignItems: "center",
        gap: 1,
      }}
    >
      <LocationOnIcon />

      <Box>
        <Typography
          variant="caption"
        >
          Deliver To
        </Typography>

        <Typography variant="body2" sx={{ fontWeight: 700 }}>
          Chennai 600119
        </Typography>
      </Box>
    </Box>
  );
};

export default DeliveryLocation;