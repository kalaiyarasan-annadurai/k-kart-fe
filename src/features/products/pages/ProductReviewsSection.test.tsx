import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import ProductReviewsSection from "./ProductReviewsSection";

const mocks = vi.hoisted(() => ({
  getProductReviews: vi.fn(),
  getReviewEligibility: vi.fn(),
  getAccount: vi.fn(),
  submitProductReview: vi.fn(),
  deleteProductReview: vi.fn(),
  replyToReview: vi.fn(),
  deleteReviewReply: vi.fn(),
}));

vi.mock("../../../api/axios", () => mocks);

const sampleReviewsPage = {
  averageRating: 4.5,
  reviewCount: 1,
  ratingCounts: { "5": 1, "4": 0, "3": 0, "2": 0, "1": 0 },
  content: [
    {
      id: 101,
      productId: 41,
      userId: 5,
      authorName: "Buyer One",
      rating: 5,
      title: "Solid build",
      comment: "Works great out of the box.",
      verifiedBuyer: true,
      createdAt: "2026-01-01T00:00:00Z",
      updatedAt: "2026-01-01T00:00:00Z",
      replies: [],
    },
  ],
  page: 0,
  size: 5,
  totalElements: 1,
  totalPages: 1,
};

describe("ProductReviewsSection", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sessionStorage.setItem("kkart-token", "test-token");
    mocks.getProductReviews.mockResolvedValue(sampleReviewsPage);
    mocks.getAccount.mockResolvedValue({ id: 9, email: "shopper@example.com", fullName: "Shopper", role: "CUSTOMER", createdAt: "2026-01-01T00:00:00Z" });
  });

  afterEach(() => sessionStorage.clear());

  it("allows verified buyers to submit a review", async () => {
    const user = userEvent.setup();
    mocks.getReviewEligibility.mockResolvedValue({ canReview: true, hasReviewed: false, existingReview: null });
    mocks.submitProductReview.mockResolvedValue(sampleReviewsPage.content[0]);

    render(<MemoryRouter><ProductReviewsSection productId={41} /></MemoryRouter>);

    expect(await screen.findByText("Write a review")).toBeInTheDocument();
    await user.type(screen.getByRole("textbox", { name: "Review title (optional)" }), "Great value");
    await user.type(screen.getByRole("textbox", { name: /Your review/ }), "Really happy with this purchase.");
    await user.click(screen.getByRole("button", { name: "Submit review" }));

    await waitFor(() => expect(mocks.submitProductReview).toHaveBeenCalledWith(41, {
      rating: 5,
      title: "Great value",
      comment: "Really happy with this purchase.",
    }));
    expect(await screen.findByText("Thank you! Your review was published.")).toBeInTheDocument();
  });

  it("restricts review creation to verified buyers while allowing any signed-in user to reply", async () => {
    const user = userEvent.setup();
    mocks.getReviewEligibility.mockResolvedValue({ canReview: false, hasReviewed: false, existingReview: null });
    mocks.replyToReview.mockResolvedValue({
      id: 201,
      reviewId: 101,
      userId: 9,
      authorName: "Shopper",
      comment: "Thanks for the info!",
      createdAt: "2026-01-02T00:00:00Z",
      updatedAt: "2026-01-02T00:00:00Z",
    });

    render(<MemoryRouter><ProductReviewsSection productId={41} /></MemoryRouter>);

    expect(await screen.findByText(/Only customers who have ordered this product can write a review/i)).toBeInTheDocument();
    expect(screen.queryByText("Write a review")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Reply" }));
    await user.type(screen.getByRole("textbox", { name: /Write a reply/ }), "Thanks for the info!");
    await user.click(screen.getByRole("button", { name: "Post reply" }));

    await waitFor(() => expect(mocks.replyToReview).toHaveBeenCalledWith(41, 101, "Thanks for the info!"));
    expect(await screen.findByText("Reply posted.")).toBeInTheDocument();
  });
});
