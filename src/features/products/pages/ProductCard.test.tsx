import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import ProductCard from "./ProductCard";

const mocks = vi.hoisted(() => ({ addToCart: vi.fn() }));
vi.mock("../../../api/cart", () => ({ addToCart: mocks.addToCart }));
vi.mock("../../wishlist/FavoriteButton", () => ({ default: () => null }));

const product = { id: 42, name: "Sample phone", price: 24999, imageUrl: "/phone.jpg", brand: "Test Brand", stockQuantity: 4 };

describe("ProductCard", () => {
  beforeEach(() => mocks.addToCart.mockResolvedValue({}));

  it("adds an available product to the cart and reports success", async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><ProductCard product={product} /></MemoryRouter>);

    await user.click(screen.getByRole("button", { name: "Add to cart" }));

    await waitFor(() => expect(mocks.addToCart).toHaveBeenCalledWith(42));
    expect(await screen.findByText("Sample phone added to cart")).toBeInTheDocument();
  });

  it("disables purchase for an out-of-stock product", () => {
    render(<MemoryRouter><ProductCard product={{ ...product, stockQuantity: 0 }} /></MemoryRouter>);

    expect(screen.getByRole("button", { name: "Out of stock" })).toBeDisabled();
    expect(mocks.addToCart).not.toHaveBeenCalled();
  });
});
