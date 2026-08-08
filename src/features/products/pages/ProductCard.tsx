import {
    Card,
    CardMedia,
    CardContent,
    Typography,
    Button,
} from "@mui/material";

export default function ProductCard({
    product,
}: any) {
    return (
        <Card sx={{ height: "100%" }}>
            <CardMedia
                component="img"
                height="220"
                image={product.image}
            />

            <CardContent>
                <Typography
                    sx={{ fontWeight: 600 }}
                >
                    {product.title}
                </Typography>

                <Typography
                    sx={{ fontWeight: 700, color: 'primary.main' }}
                >

                    ₹{product.price}
                </Typography>

                <Button
                    variant="contained"
                    fullWidth
                    sx={{ mt: 2 }}
                >
                    Add To Cart
                </Button>
            </CardContent>
        </Card>
    );
}