import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import ProductDetailsPage from "./ProductDetailsPage";

const mocks = vi.hoisted(() => ({
  getProductById: vi.fn(),
  getProducts: vi.fn(),
  getActiveCoupons: vi.fn(),
  addToCart: vi.fn(),
}));

vi.mock("../../../api/axios", () => ({
  getProductById: mocks.getProductById,
  getProducts: mocks.getProducts,
  getActiveCoupons: mocks.getActiveCoupons,
}));
vi.mock("../../../api/cart", () => ({ addToCart: mocks.addToCart }));
vi.mock("../../wishlist/FavoriteButton", () => ({ default: () => null }));
vi.mock("./ProductReviewsSection", () => ({ default: () => <div>Reviews Section</div> }));
vi.mock("./ProductCard", () => ({ default: ({ product }: { product: { name: string } }) => <div>{product.name}</div> }));

describe("ProductDetailsPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    mocks.getProductById.mockResolvedValue({
      id: 41,
      name: "11-inch Curved Claw Hammer",
      description: "Heavy-duty steel head.\nAnti-slip rubber grip for DIY and woodwork.",
      price: 499,
      brand: "Inphatool",
      category: "HOME_KITCHEN",
      stockQuantity: 4,
      active: true,
      averageRating: 4.6,
      reviewCount: 12,
    });
    mocks.getActiveCoupons.mockResolvedValue([
      { id: 1, code: "TOOLS10", description: "10% off tools", discountType: "PERCENT", discountValue: 10, minOrderAmount: 300, active: true, usedCount: 0 },
    ]);
    mocks.getProducts.mockResolvedValue({
      content: [
        { id: 41, name: "11-inch Curved Claw Hammer", price: 499, brand: "Inphatool", category: "HOME_KITCHEN", stockQuantity: 4, active: true },
        { id: 42, name: "Precision Screwdriver Kit", price: 699, brand: "Inphatool", category: "HOME_KITCHEN", stockQuantity: 8, active: true },
      ],
      totalElements: 2,
      totalPages: 1,
      number: 0,
      size: 5,
    });
    mocks.addToCart.mockResolvedValue({ cartId: "c1", items: [], total: 499 });
  });

  afterEach(() => localStorage.clear());

  it("renders Flipkart-style PDP details, offers, specs, and similar products", async () => {
    render(
      <MemoryRouter initialEntries={["/products/41"]}>
        <Routes>
          <Route path="/products/:id" element={<ProductDetailsPage />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(await screen.findByRole("heading", { name: "11-inch Curved Claw Hammer" })).toBeInTheDocument();
    expect(screen.getByText("4.6")).toBeInTheDocument();
    expect(screen.getByText("12 Ratings & Reviews")).toBeInTheDocument();
    expect(screen.getByText("Only 4 left")).toBeInTheDocument();
    expect(screen.getByText("TOOLS10")).toBeInTheDocument();
    expect(screen.getByText("Specifications")).toBeInTheDocument();
    expect(await screen.findByText("Precision Screwdriver Kit")).toBeInTheDocument();
    expect(screen.getByText("Reviews Section")).toBeInTheDocument();
  });

  it("checks PIN code and navigates to checkout on Buy now", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={["/products/41"]}>
        <Routes>
          <Route path="/products/:id" element={<ProductDetailsPage />} />
          <Route path="/checkout" element={<div>Checkout destination</div>} />
        </Routes>
      </MemoryRouter>,
    );

    await screen.findByRole("heading", { name: "11-inch Curved Claw Hammer" });

    const pinField = screen.getByRole("textbox", { name: "Delivery PIN code" });
    await user.clear(pinField);
    await user.type(pinField, "560001");
    await user.click(screen.getByRole("button", { name: "Check" }));
    expect(await screen.findByText(/Delivery PIN set to 560001/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Buy now" }));
    await waitFor(() => expect(mocks.addToCart).toHaveBeenCalledWith(41, 1));
    expect(await screen.findByText("Checkout destination")).toBeInTheDocument();
  });
});
