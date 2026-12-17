import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import CheckoutPage from "./CheckoutPage";

const mocks = vi.hoisted(() => ({ getCart: vi.fn(), clearCart: vi.fn(), getMyAddresses: vi.fn(), createOrder: vi.fn(), previewCoupon: vi.fn() }));
vi.mock("../../../api/cart", () => ({ getCart: mocks.getCart, clearCart: mocks.clearCart }));
vi.mock("../../../api/axios", () => ({ getMyAddresses: mocks.getMyAddresses, createOrder: mocks.createOrder, previewCoupon: mocks.previewCoupon }));

describe("CheckoutPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sessionStorage.setItem("kkart-token", "test-token");
    mocks.getCart.mockResolvedValue({ cartId: "cart-test", items: [{ productId: 7, name: "Everyday watch", price: 2400, quantity: 1, lineTotal: 2400 }], total: 2400 });
    mocks.getMyAddresses.mockResolvedValue([{ id: 3, label: "HOME", recipient: "Kalai", phone: "9876543210", line1: "12 Test Road", line2: "", city: "Chennai", state: "Tamil Nadu", postalCode: "600119", country: "India", defaultAddress: true }]);
    mocks.clearCart.mockResolvedValue({ cartId: "cart-test", items: [], total: 0 });
  });
  afterEach(() => sessionStorage.clear());

  it("preselects the saved default delivery address", async () => {
    render(<MemoryRouter><CheckoutPage /></MemoryRouter>);

    const addressField = await screen.findByRole("textbox", { name: /Full delivery address/ });
    await waitFor(() => expect(addressField).toHaveValue("Kalai, 9876543210, 12 Test Road, Chennai, Tamil Nadu 600119, India"));
    expect(screen.getByRole("combobox", { name: "Choose a saved address" })).toBeInTheDocument();
  });

  it("does not clear the cart when order creation fails", async () => {
    const user = userEvent.setup();
    mocks.createOrder.mockRejectedValueOnce({ response: { data: { message: "Product stock changed or is unavailable; refresh your cart and retry." } } });

    render(<MemoryRouter><CheckoutPage /></MemoryRouter>);
    await screen.findByRole("button", { name: "Place order" });
    await user.click(screen.getByRole("button", { name: "Place order" }));

    expect(await screen.findByText("Product stock changed or is unavailable; refresh your cart and retry.")).toBeInTheDocument();
    expect(mocks.clearCart).not.toHaveBeenCalled();
  });

  it("still navigates to orders when order creation succeeds even if cart clearing fails", async () => {
    const user = userEvent.setup();
    mocks.createOrder.mockResolvedValueOnce({ id: 1, orderNumber: "ORD-12345678", status: "PLACED", totalAmount: 2400, totalItems: 1, items: [], createdAt: "2026-01-01T00:00:00Z", shippingAddress: "Kalai" });
    mocks.clearCart.mockRejectedValueOnce(new Error("Cart service temporarily unavailable"));

    render(
      <MemoryRouter initialEntries={["/checkout"]}>
        <Routes>
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/orders" element={<div>Orders destination</div>} />
        </Routes>
      </MemoryRouter>,
    );

    await screen.findByRole("button", { name: "Place order" });
    await user.click(screen.getByRole("button", { name: "Place order" }));

    expect(await screen.findByText("Orders destination")).toBeInTheDocument();
    expect(mocks.clearCart).toHaveBeenCalledTimes(1);
  });

  it("applies a promo code and submits it with the order", async () => {
    const user = userEvent.setup();
    mocks.previewCoupon.mockResolvedValueOnce({
      valid: true,
      code: "SAVE20",
      discountAmount: 400,
      finalTotal: 2000,
      message: "Coupon SAVE20 applied",
    });
    mocks.createOrder.mockResolvedValueOnce({ id: 2, orderNumber: "ORD-87654321", status: "PLACED", totalAmount: 2000, totalItems: 1, items: [], createdAt: "2026-01-01T00:00:00Z", shippingAddress: "Kalai" });

    render(
      <MemoryRouter initialEntries={["/checkout"]}>
        <Routes>
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/orders" element={<div>Orders destination</div>} />
        </Routes>
      </MemoryRouter>,
    );

    const promoField = await screen.findByRole("textbox", { name: "Promo code" });
    await user.type(promoField, "save20");
    await user.click(screen.getByRole("button", { name: "Apply" }));

    expect(await screen.findByText("Coupon SAVE20 applied")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Place order" }));

    await waitFor(() => expect(mocks.createOrder).toHaveBeenCalledWith(
      [{ productId: 7, quantity: 1 }],
      "Kalai, 9876543210, 12 Test Road, Chennai, Tamil Nadu 600119, India",
      "SAVE20",
    ));
  });
});
