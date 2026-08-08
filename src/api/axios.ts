import axios from "axios";

// create axios instance
// const api = axios.create({
//   baseURL: import.meta.env.VITE_API_URL || "",
//   headers: { "Content-Type": "application/json" },
// });

// Get Home Page Products
export const getHomePageProducts = async () => {
  const response = await axios.get("http://localhost:8080/api/v1/products/get-home-page-products");

  console.log("response from backend api axios ", response.data);
  return response.data;
};

// Get Product By Id
export const getProductById = async (productId: number) => {
//   const response = await api.get(`/products/${productId}`);
//   return response.data;
};

// Create Product
export const createProduct = async (product: any) => {
//   const response = await api.post("/products/create-product", product);
//   return response.data;
};

// Update Product
// export const updateProduct = async (
//   productId: number,
//   product: any
// ) => {
//   const response = await api.put(
//     `/products/update-product/${productId}`,
//     product
//   );
//   return response.data;
// };

// // Delete Product
// export const deleteProduct = async (productId: number) => {
//   const response = await api.delete(
//     `/products/delete-product/${productId}`
//   );
//   return response.data;
// };

// // Search Products
// export const searchProducts = async (keyword: string) => {
//   const response = await api.get(
//     `/products/search?keyword=${encodeURIComponent(keyword)}`
//   );
//   return response.data;
// };

// // Get Products By Category
// export const getProductsByCategory = async (category: string) => {
//   const response = await api.get(
//     `/products/category/${encodeURIComponent(category)}`
//   );
//   return response.data;
// };