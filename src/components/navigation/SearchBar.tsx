import SearchIcon from "@mui/icons-material/Search";
import {
  Paper,
  InputBase,
  IconButton,
} from "@mui/material";

const SearchBar = () => {
  return (
    <Paper
      elevation={0}
      sx={{
        flex: 1,
        display: "flex",
        alignItems: "center",
        borderRadius: 2,
        px: 2,
        height: 46,
        bgcolor: "#fff",
      }}
    >
      <InputBase
        placeholder="Search products, brands and more"
        sx={{
          flex: 1,
        }}
      />

      <IconButton>
        <SearchIcon color="primary" />
      </IconButton>
    </Paper>
  );
};

export default SearchBar;