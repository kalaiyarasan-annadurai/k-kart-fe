
import { Box, Grid, Typography } from '@mui/material';
export default function Footer(){
 return <Box sx={{p:4, mt:4, bgcolor:'#111', color:'#fff'}}>
  <Grid container spacing={2}>
   <Grid size={{xs:12, md:3}}><Typography>About</Typography></Grid>
   <Grid size={{xs:12, md:3}}><Typography>Help</Typography></Grid>
   <Grid size={{xs:12, md:3}}><Typography>Policies</Typography></Grid>
   <Grid size={{xs:12, md:3}}><Typography>Social</Typography></Grid>
  </Grid>
 </Box>
}
