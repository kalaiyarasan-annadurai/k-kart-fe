import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import AccountPage from "./AccountPage";

const mocks = vi.hoisted(() => ({ getAccount: vi.fn(), getMyAddresses: vi.fn(), getMyOrders: vi.fn(), getCart: vi.fn(), updateAccount: vi.fn(), saveMyAddress: vi.fn(), deleteMyAddress: vi.fn() }));
vi.mock("../../api/axios", () => mocks);
vi.mock("../../api/cart", () => ({ getCart: mocks.getCart }));

describe("AccountPage", () => {
  beforeEach(() => {
    mocks.getAccount.mockResolvedValue({ id: 9, email: "customer@example.com", fullName: "Customer Name", phone: "9876543210", role: "CUSTOMER", createdAt: "2026-01-01T00:00:00Z" });
    mocks.getMyAddresses.mockResolvedValue([]);
    mocks.getMyOrders.mockResolvedValue([]);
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
});
