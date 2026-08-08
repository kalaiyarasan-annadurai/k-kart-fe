export interface Product {
  id: number;
  title: string;
  price: number;
  rating: number;
  image: string;
  category: string;
}

export const products = [
  {
    id: 1,
    title: "Apple iPhone 15",
    price: 79999,
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=600",
    category: "Mobiles",
  },

  {
    id: 2,
    title: "Samsung Galaxy S24",
    price: 74999,
    rating: 4.6,
    image: "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=600",
    category: "Mobiles",
  },

  {
    id: 3,
    title: "MacBook Air M3",
    price: 114999,
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600",
    category: "Laptops",
  },

  {
    id: 4,
    title: "Sony WH-1000XM5",
    price: 24999,
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600",
    category: "Electronics",
  },

  {
    id: 5,
    title: "Apple Watch Series 9",
    price: 39999,
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600",
    category: "Wearables",
  },

  {
    id: 6,
    title: "Nike Air Max",
    price: 6999,
    rating: 4.5,
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600",
    category: "Fashion",
  },

  {
    id: 7,
    title: "Canon DSLR Camera",
    price: 52999,
    rating: 4.6,
    image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600",
    category: "Electronics",
  },

  {
    id: 8,
    title: "Gaming Keyboard RGB",
    price: 2999,
    rating: 4.4,
    image: "https://images.unsplash.com/photo-1541140532154-b024d705b90a?w=600",
    category: "Gaming",
  },

//   {
//     id: 9,
//     title: "Office Chair Premium",
//     price: 8999,
//     rating: 4.5,
//     image: "https://images.unsplash.com/photo-1505843490701-5be5d2b3d53b?w=600",
//     category: "Furniture",
//   },

  {
    id: 10,
    title: "Coffee Maker",
    price: 3499,
    rating: 4.3,
    image: "https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=600",
    category: "Home Appliances",
  }
];

export const products2: Product[] = [
  {
    id: 1,
    title: "Apple iPhone 15",
    price: 79999,
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1695048133142-1a20484d2569",
    category: "Mobiles",
  },
  {
    id: 2,
    title: "Samsung Galaxy S24",
    price: 74999,
    rating: 4.5,
    image: "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf",
    category: "Mobiles",
  },
  {
    id: 3,
    title: "MacBook Air M3",
    price: 114999,
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1517336714739-489689fd1ca8",
    category: "Laptops",
  },
];

export const products1 = Array.from(
  { length: 50 },
  (_, index) => ({
    id: index + 1,
    title: `K-Kart Product ${index + 1}`,
    price: 999 + index * 500,
    rating: 4.2,
    image: `https://picsum.photos/400/400?random=${index}`,
    category: "Electronics",
  })
);