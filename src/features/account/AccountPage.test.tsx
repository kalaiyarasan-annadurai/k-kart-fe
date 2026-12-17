import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import AccountPage from "./AccountPage";

const mocks = vi.hoisted(() => ({ getAccount: vi.fn(), getMyAddresses: vi.fn(), getMyOrders: vi.fn(), getMyReviews: vi.fn(), getActiveCoupons: vi.fn(), getMyNotifications: vi.fn(), markNotificationRead: vi.fn(), markAllNotificationsRead: vi.fn(), notifyNotificationsChanged: vi.fn(), deleteProductReview: vi.fn(), getCart: vi.fn(), updateAccount: vi.fn(), saveMyAddress: vi.fn(), deleteMyAddress: vi.fn() }));
vi.mock("../../api/axios", () => mocks);
vi.mock("../../api/cart", () => ({ getCart: mocks.getCart }));

describe("AccountPage", () => {
  beforeEach(() => {
    mocks.getAccount.mockResolvedValue({ id: 9, email: "customer@example.com", fullName: "Customer Name", phone: "9876543210", role: "CUSTOMER", createdAt: "2026-01-01T00:00:00Z" });
    mocks.getMyAddresses.mockResolvedValue([]);
    mocks.getMyOrders.mockResolvedValue([]);
    mocks.getMyReviews.mockResolvedValue([]);
    mocks.getActiveCoupons.mockResolvedValue([]);
    mocks.getMyNotifications.mockResolvedValue({ unreadCount: 0, items: [] });
    mocks.getCart.mockResolvedValue({ cartId: "test", items: [], total: 0 });
    mocks.updateAccount.mockImplementation(async (profile) => ({ id: 9, email: "customer@example.com", ...profile, role: "CUSTOMER", createdAt: "2026-01-01T00:00:00Z" }));
  });

  it("loads account details and saves profile edits", async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><AccountPage /></MemoryRouter>);

    expect((await screen.findAllByText("Customer Name")).length).toBeGreaterThan(0);
    await user.click(screen.getByRole("button", { name: "Edit" }));
    const nameField = screen.getByRole("textbox", { name: "Full name" });
    await user.clear(nameField);
    await user.type(nameField, "Updated Customer");
    await user.click(screen.getByRole("button", { name: "Save changes" }));

    await waitFor(() => expect(mocks.updateAccount).toHaveBeenCalledWith({ fullName: "Updated Customer", phone: "9876543210" }));
    expect(await screen.findByText("Your profile details were updated.")).toBeInTheDocument();
  });

  it("loads saved delivery addresses", async () => {
    mocks.getMyAddresses.mockResolvedValue([{ id: 4, userId: 9, label: "HOME", recipient: "Customer Name", phone: "9876543210", line1: "12 Main Road", line2: "", city: "Chennai", state: "Tamil Nadu", postalCode: "600119", country: "India", defaultAddress: true }]);
    const user = userEvent.setup();
    render(<MemoryRouter><AccountPage /></MemoryRouter>);

    await screen.findAllByText("Customer Name");
    await waitFor(() => expect(screen.queryByRole("progressbar")).not.toBeInTheDocument());
    await user.click(screen.getAllByRole("button", { name: "Manage addresses" })[0]);
    expect(await screen.findByText("12 Main Road")).toBeInTheDocument();
    expect(screen.getByText("DEFAULT")).toBeInTheDocument();
  });

  it("loads and deletes submitted product reviews", async () => {
    mocks.getMyReviews.mockResolvedValue([
      { id: 15, productId: 41, productName: "Apple iPhone Duo", rating: 5, title: "Superb", comment: "Battery lasts all day.", createdAt: "2026-01-02T00:00:00Z", updatedAt: "2026-01-02T00:00:00Z" },
    ]);
    mocks.deleteProductReview.mockResolvedValue({});
    const user = userEvent.setup();
    render(<MemoryRouter><AccountPage /></MemoryRouter>);

    await screen.findAllByText("Customer Name");
    await waitFor(() => expect(screen.queryByRole("progressbar")).not.toBeInTheDocument());
    await user.click(screen.getByRole("button", { name: "Reviews and ratings" }));

    expect(await screen.findByText("Apple iPhone Duo")).toBeInTheDocument();
    expect(screen.getByText("Battery lasts all day.")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Delete review for Apple iPhone Duo" }));
    await waitFor(() => expect(mocks.deleteProductReview).toHaveBeenCalledWith(41, 15));
  });

  it("loads coupons and marks notifications as read", async () => {
    mocks.getActiveCoupons.mockResolvedValue([
      { id: 1, code: "SAVE20", description: "20% off phones", discountType: "PERCENT", discountValue: 20, minOrderAmount: 1000, active: true, usedCount: 0 },
    ]);
    mocks.getMyNotifications.mockResolvedValue({
      unreadCount: 1,
      items: [{ id: 9, type: "ORDER", title: "Order placed", message: "Order ORD-123 placed", link: "/orders", read: false, createdAt: "2026-01-03T00:00:00Z" }],
    });
    mocks.markNotificationRead.mockResolvedValue({
      id: 9, type: "ORDER", title: "Order placed", message: "Order ORD-123 placed", link: "/orders", read: true, createdAt: "2026-01-03T00:00:00Z",
    });

    const user = userEvent.setup();
    render(<MemoryRouter><AccountPage /></MemoryRouter>);

    await screen.findAllByText("Customer Name");
    await waitFor(() => expect(screen.queryByRole("progressbar")).not.toBeInTheDocument());

    await user.click(screen.getByRole("button", { name: "Coupons and offers" }));
    expect(await screen.findByText("SAVE20")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Notifications" }));
    expect(await screen.findByText("Order ORD-123 placed")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Mark read" }));
    await waitFor(() => expect(mocks.markNotificationRead).toHaveBeenCalledWith(9));
  });
});
