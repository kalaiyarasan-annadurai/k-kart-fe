import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import CartPage from "./CartPage";

const mocks = vi.hoisted(() => ({ getCart: vi.fn(), updateCartItem: vi.fn(), removeCartItem: vi.fn() }));
vi.mock("../../../api/cart", () => mocks);

const cart = { cartId: "cart-test", items: [{ productId: 7, name: "Everyday watch", price: 2400, quantity: 1, lineTotal: 2400 }], total: 2400 };

describe("CartPage", () => {
  beforeEach(() => {
    mocks.getCart.mockResolvedValue(cart);
    mocks.updateCartItem.mockResolvedValue({ ...cart, items: [{ ...cart.items[0], quantity: 2, lineTotal: 4800 }], total: 4800 });
  });

  it("loads cart contents and updates a line quantity", async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><CartPage /></MemoryRouter>);

    expect(await screen.findByText("Everyday watch")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Increase Everyday watch quantity" }));

    await waitFor(() => expect(mocks.updateCartItem).toHaveBeenCalledWith(7, 2));
    expect((await screen.findAllByText("₹4,800")).length).toBeGreaterThan(0);
  });

  it("shows an empty-cart state", async () => {
    mocks.getCart.mockResolvedValueOnce({ cartId: "empty", items: [], total: 0 });
    render(<MemoryRouter><CartPage /></MemoryRouter>);

    expect(await screen.findByText("Your cart is empty")).toBeInTheDocument();
  });
});
