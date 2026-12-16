import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import CheckoutPage from "./CheckoutPage";

const mocks = vi.hoisted(() => ({ getCart: vi.fn(), removeCartItem: vi.fn(), getMyAddresses: vi.fn(), createOrder: vi.fn() }));
vi.mock("../../../api/cart", () => ({ getCart: mocks.getCart, removeCartItem: mocks.removeCartItem }));
vi.mock("../../../api/axios", () => ({ getMyAddresses: mocks.getMyAddresses, createOrder: mocks.createOrder }));

describe("CheckoutPage", () => {
  beforeEach(() => {
    sessionStorage.setItem("kkart-token", "test-token");
    mocks.getCart.mockResolvedValue({ cartId: "cart-test", items: [{ productId: 7, name: "Everyday watch", price: 2400, quantity: 1, lineTotal: 2400 }], total: 2400 });
    mocks.getMyAddresses.mockResolvedValue([{ id: 3, label: "HOME", recipient: "Kalai", phone: "9876543210", line1: "12 Test Road", line2: "", city: "Chennai", state: "Tamil Nadu", postalCode: "600119", country: "India", defaultAddress: true }]);
  });
  afterEach(() => sessionStorage.clear());

  it("preselects the saved default delivery address", async () => {
    render(<MemoryRouter><CheckoutPage /></MemoryRouter>);

    const addressField = await screen.findByRole("textbox", { name: /Full delivery address/ });
    await waitFor(() => expect(addressField).toHaveValue("Kalai, 9876543210, 12 Test Road, Chennai, Tamil Nadu 600119, India"));
    expect(screen.getByRole("combobox", { name: "Choose a saved address" })).toBeInTheDocument();
  });
});
