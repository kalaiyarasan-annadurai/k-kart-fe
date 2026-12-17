import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import OrdersPage from "./OrdersPage";

const mocks = vi.hoisted(() => ({ getMyOrders: vi.fn(), cancelOrder: vi.fn() }));
vi.mock("../../api/axios", () => mocks);

describe("OrdersPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getMyOrders.mockResolvedValue([
      {
        id: 44,
        orderNumber: "ORD-12345678",
        status: "PLACED",
        totalAmount: 2400,
        totalItems: 1,
        items: [{ productId: 7, productName: "Everyday watch", quantity: 1, unitPrice: 2400, totalPrice: 2400 }],
        createdAt: "2026-01-01T00:00:00Z",
        shippingAddress: "12 Test Road",
      },
    ]);
    mocks.cancelOrder.mockResolvedValue({
      id: 44,
      orderNumber: "ORD-12345678",
      status: "CANCELLED",
      totalAmount: 2400,
      totalItems: 1,
      items: [{ productId: 7, productName: "Everyday watch", quantity: 1, unitPrice: 2400, totalPrice: 2400 }],
      createdAt: "2026-01-01T00:00:00Z",
      shippingAddress: "12 Test Road",
    });
  });

  it("allows cancelling a placed order", async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><OrdersPage /></MemoryRouter>);

    expect(await screen.findByText("ORD-12345678")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Cancel order" }));

    await waitFor(() => expect(mocks.cancelOrder).toHaveBeenCalledWith(44));
    expect(await screen.findByText(/ORD-12345678 was cancelled/i)).toBeInTheDocument();
    expect(screen.getByText("CANCELLED")).toBeInTheDocument();
  });
});
