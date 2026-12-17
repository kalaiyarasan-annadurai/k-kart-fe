import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import ProductListingPage from "./ProductListingPage";

const mocks = vi.hoisted(() => ({ getProducts: vi.fn() }));
vi.mock("../../../api/axios", () => ({ getProducts: mocks.getProducts }));
vi.mock("./ProductCard", () => ({ default: () => null }));

describe("ProductListingPage", () => {
  beforeEach(() => mocks.getProducts.mockResolvedValue({ content: [], totalPages: 0 }));

  it("loads a category and search term from the URL", async () => {
    render(<MemoryRouter initialEntries={["/products?category=MOBILE&q=pixel"]}><ProductListingPage /></MemoryRouter>);
    await waitFor(() => expect(mocks.getProducts).toHaveBeenCalledWith({ q: "pixel", category: "MOBILE", page: 0, size: 12 }));
    expect(await screen.findByText("No products found")).toBeInTheDocument();
  });

  it("supports the friendly mobiles category alias", async () => {
    render(<MemoryRouter initialEntries={["/products?category=mobiles"]}><ProductListingPage /></MemoryRouter>);
    await waitFor(() => expect(mocks.getProducts).toHaveBeenCalledWith({ q: undefined, category: "MOBILE", page: 0, size: 12 }));
  });

  it("applies sort, price bounds, and in-stock filter from URL params", async () => {
    render(<MemoryRouter initialEntries={["/products?sort=price&direction=asc&minPrice=500&maxPrice=2500&inStock=true"]}><ProductListingPage /></MemoryRouter>);
    await waitFor(() => expect(mocks.getProducts).toHaveBeenCalledWith({
      q: undefined,
      category: undefined,
      sort: "price",
      direction: "asc",
      minPrice: 500,
      maxPrice: 2500,
      inStock: true,
      page: 0,
      size: 12,
    }));
  });
});
