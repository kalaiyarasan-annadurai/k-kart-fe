import {
  createTheme,
} from "@mui/material/styles";

export const appTheme =
  createTheme({
    palette: {
      primary: {
        main: "#2874F0",
      },
      secondary: {
        main: "#ffc107",
      },
      background: {
        default: "#f1f3f6",
        paper: "#ffffff",
      },
    },
    shape: { borderRadius: 10 },
    typography: {
      fontFamily: 'Inter, Roboto, "Helvetica Neue", Arial, sans-serif',
      button: { textTransform: "none", fontWeight: 700 },
    },
    components: {
      MuiAppBar: { styleOverrides: { root: { boxShadow: "0 2px 8px rgba(20, 40, 80, 0.12)" } } },
      MuiCard: { styleOverrides: { root: { border: "1px solid #edf0f4", boxShadow: "0 1px 4px rgba(20, 40, 80, 0.08)" } } },
      MuiButton: { styleOverrides: { root: { borderRadius: 8 } } },
    },
  });
