import { type FormEvent, useCallback, useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  LinearProgress,
  Pagination,
  Paper,
  Rating,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import VerifiedIcon from "@mui/icons-material/Verified";
import ReplyOutlinedIcon from "@mui/icons-material/ReplyOutlined";
import DeleteOutlineIcon from "@mui/icons-material/Delete";
import { Link } from "react-router-dom";
import {
  type Account,
  type ProductReviewsPage,
  type ReviewEligibility,
  deleteProductReview,
  deleteReviewReply,
  getAccount,
  getProductReviews,
  getReviewEligibility,
  replyToReview,
  submitProductReview,
} from "../../../api/axios";

const extractError = (cause: unknown, fallback: string) => {
  const message = (cause as { response?: { data?: { message?: unknown } } })?.response?.data?.message;
  return typeof message === "string" && message.trim() ? message : fallback;
};

export default function ProductReviewsSection({
  productId,
  onSummaryChange,
}: {
  productId: number;
  onSummaryChange?: (summary: { averageRating: number | null; reviewCount: number }) => void;
}) {
  const [reviewsPage, setReviewsPage] = useState<ProductReviewsPage | null>(null);
  const [eligibility, setEligibility] = useState<ReviewEligibility | null>(null);
  const [account, setAccount] = useState<Account | null>(null);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [rating, setRating] = useState<number>(5);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [replyOpenFor, setReplyOpenFor] = useState<number | null>(null);
  const [replyText, setReplyText] = useState("");
  const [replyBusy, setReplyBusy] = useState(false);

  const signedIn = Boolean(sessionStorage.getItem("kkart-token"));

  const loadReviews = useCallback(async (targetPage: number) => {
    setLoading(true);
    try {
      const data = await getProductReviews(productId, targetPage, 5);
      setReviewsPage(data);
      onSummaryChange?.({ averageRating: data.averageRating, reviewCount: data.reviewCount });
      setError("");
    } catch {
      setError("Could not load customer reviews.");
    } finally {
      setLoading(false);
    }
  }, [onSummaryChange, productId]);

  const loadViewerContext = useCallback(async () => {
    if (!sessionStorage.getItem("kkart-token")) {
      setAccount(null);
      setEligibility(null);
      return;
    }
    const [acct, elig] = await Promise.all([
      getAccount().catch(() => null),
      getReviewEligibility(productId).catch(() => null),
    ]);
    setAccount(acct);
    setEligibility(elig);
    if (elig?.existingReview) {
      setRating(elig.existingReview.rating);
      setTitle(elig.existingReview.title ?? "");
      setComment(elig.existingReview.comment);
    } else {
      setRating(5);
      setTitle("");
      setComment("");
    }
  }, [productId]);

  useEffect(() => {
    queueMicrotask(() => { void loadReviews(page); });
  }, [loadReviews, page]);

  useEffect(() => {
    queueMicrotask(() => { void loadViewerContext(); });
  }, [loadViewerContext]);

  const handleSubmitReview = async (event: FormEvent) => {
    event.preventDefault();
    if (!comment.trim()) {
      setError("Please write a review comment.");
      return;
    }
    setSubmitting(true);
    setError("");
    setNotice("");
    try {
      await submitProductReview(productId, {
        rating,
        title: title.trim() || undefined,
        comment: comment.trim(),
      });
      setNotice(eligibility?.hasReviewed ? "Your review was updated." : "Thank you! Your review was published.");
      await Promise.all([loadReviews(0), loadViewerContext()]);
      setPage(0);
    } catch (cause) {
      setError(extractError(cause, "Could not save your review."));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteReview = async (reviewId: number) => {
    setError("");
    setNotice("");
    try {
      await deleteProductReview(productId, reviewId);
      setNotice("Review deleted.");
      await Promise.all([loadReviews(page), loadViewerContext()]);
    } catch (cause) {
      setError(extractError(cause, "Could not delete this review."));
    }
  };

  const handleAddReply = async (event: FormEvent, reviewId: number) => {
    event.preventDefault();
    if (!replyText.trim()) return;
    setReplyBusy(true);
    setError("");
    setNotice("");
    try {
      await replyToReview(productId, reviewId, replyText.trim());
      setReplyText("");
      setReplyOpenFor(null);
      setNotice("Reply posted.");
      await loadReviews(page);
    } catch (cause) {
      setError(extractError(cause, "Could not post your reply."));
    } finally {
      setReplyBusy(false);
    }
  };

  const handleDeleteReply = async (reviewId: number, replyId: number) => {
    setError("");
    setNotice("");
    try {
      await deleteReviewReply(productId, reviewId, replyId);
      setNotice("Reply deleted.");
      await loadReviews(page);
    } catch (cause) {
      setError(extractError(cause, "Could not delete this reply."));
    }
  };

  const totalCount = reviewsPage?.reviewCount ?? 0;
  const avg = reviewsPage?.averageRating ?? null;

  return (
    <Paper elevation={0} sx={{ mt: 2, p: { xs: 2, md: 3 }, border: "1px solid #e8ebef", borderRadius: 2 }}>
      <Typography variant="h6" sx={{ fontWeight: 750, mb: 2 }}>Customer reviews & ratings</Typography>
      <Divider sx={{ mb: 2.5 }} />

      {error && <Alert severity="error" onClose={() => setError("")} sx={{ mb: 2 }}>{error}</Alert>}
      {notice && <Alert severity="success" onClose={() => setNotice("")} sx={{ mb: 2 }}>{notice}</Alert>}

      <Stack direction={{ xs: "column", md: "row" }} spacing={3} sx={{ mb: 3 }}>
        <Paper variant="outlined" sx={{ p: 2.5, minWidth: { md: 280 }, bgcolor: "#fafcff" }}>
          <Typography variant="h3" sx={{ fontWeight: 800, color: "#172337" }}>
            {avg !== null ? avg.toFixed(1) : "—"}
          </Typography>
          <Rating value={avg ?? 0} precision={0.1} readOnly sx={{ my: 0.5 }} />
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {totalCount === 0 ? "No reviews yet" : `Based on ${totalCount} verified review${totalCount === 1 ? "" : "s"}`}
          </Typography>
          <Stack spacing={0.75}>
            {[5, 4, 3, 2, 1].map((star) => {
              const count = Number(reviewsPage?.ratingCounts?.[String(star)] ?? 0);
              const pct = totalCount > 0 ? Math.round((count / totalCount) * 100) : 0;
              return (
                <Stack key={star} direction="row" spacing={1} sx={{ alignItems: "center" }}>
                  <Typography variant="caption" sx={{ minWidth: 26, fontWeight: 700 }}>{star} ★</Typography>
                  <LinearProgress variant="determinate" value={pct} sx={{ flex: 1, height: 7, borderRadius: 4 }} />
                  <Typography variant="caption" color="text.secondary" sx={{ minWidth: 28, textAlign: "right" }}>
                    {count}
                  </Typography>
                </Stack>
              );
            })}
          </Stack>
        </Paper>

        <Box sx={{ flex: 1 }}>
          {!signedIn ? (
            <Alert
              severity="info"
              action={
                <Button component={Link} to={`/login?next=${encodeURIComponent(`/products/${productId}`)}`} size="small">
                  Sign in
                </Button>
              }
            >
              Sign in to write a review (verified buyers) or reply to customer reviews.
            </Alert>
          ) : eligibility?.canReview ? (
            <Paper variant="outlined" sx={{ p: 2.5 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 750, mb: 1.5 }}>
                {eligibility.hasReviewed ? "Update your review" : "Write a review"}
              </Typography>
              <Stack component="form" spacing={1.5} onSubmit={handleSubmitReview}>
                <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>Your rating</Typography>
                  <Rating
                    name="product-review-rating"
                    value={rating}
                    onChange={(_, value) => setRating(value ?? 5)}
                  />
                </Stack>
                <TextField
                  label="Review title (optional)"
                  size="small"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  slotProps={{ htmlInput: { maxLength: 120 } }}
                />
                <TextField
                  label="Your review"
                  required
                  multiline
                  minRows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  slotProps={{ htmlInput: { maxLength: 2000 } }}
                />
                <Stack direction="row" spacing={1}>
                  <Button type="submit" variant="contained" disabled={submitting}>
                    {submitting ? "Saving…" : eligibility.hasReviewed ? "Update review" : "Submit review"}
                  </Button>
                  {eligibility.existingReview && (
                    <Button
                      color="error"
                      disabled={submitting}
                      onClick={() => void handleDeleteReview(eligibility.existingReview!.id)}
                    >
                      Delete my review
                    </Button>
                  )}
                </Stack>
              </Stack>
            </Paper>
          ) : (
            <Alert severity="info">
              Only customers who have ordered this product can write a review. Any signed-in user can still reply to reviews below.
            </Alert>
          )}
        </Box>
      </Stack>

      {loading ? (
        <Box sx={{ py: 4, textAlign: "center" }}><CircularProgress size={26} /></Box>
      ) : !reviewsPage?.content.length ? (
        <Typography color="text.secondary">No customer reviews yet for this product.</Typography>
      ) : (
        <Stack spacing={2}>
          {reviewsPage.content.map((review) => {
            const canDeleteReview = Boolean(account && (account.id === review.userId || account.role === "ADMIN"));
            return (
              <Paper key={review.id} variant="outlined" sx={{ p: 2.5, borderRadius: 2 }}>
                <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "flex-start", gap: 1 }}>
                  <Box>
                    <Stack direction="row" spacing={1} sx={{ alignItems: "center", flexWrap: "wrap", mb: 0.5 }}>
                      <Rating value={review.rating} readOnly size="small" />
                      {review.title && <Typography sx={{ fontWeight: 750 }}>{review.title}</Typography>}
                      {review.verifiedBuyer && (
                        <Chip
                          size="small"
                          color="success"
                          variant="outlined"
                          icon={<VerifiedIcon />}
                          label="Verified buyer"
                        />
                      )}
                    </Stack>
                    <Typography variant="caption" color="text.secondary">
                      {review.authorName} · {new Date(review.createdAt).toLocaleDateString()}
                    </Typography>
                  </Box>
                  {canDeleteReview && (
                    <Button
                      size="small"
                      color="error"
                      startIcon={<DeleteOutlineIcon />}
                      onClick={() => void handleDeleteReview(review.id)}
                    >
                      Delete
                    </Button>
                  )}
                </Stack>

                <Typography sx={{ mt: 1.25, whiteSpace: "pre-line", color: "#344054" }}>
                  {review.comment}
                </Typography>

                {review.replies.length > 0 && (
                  <Stack spacing={1} sx={{ mt: 2, pl: 2, borderLeft: "2px solid #e4e7ec" }}>
                    {review.replies.map((reply) => {
                      const canDeleteReply = Boolean(account && (account.id === reply.userId || account.role === "ADMIN"));
                      return (
                        <Box key={reply.id} sx={{ bgcolor: "#f8fafc", p: 1.25, borderRadius: 1.5 }}>
                          <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", gap: 1 }}>
                            <Typography variant="caption" sx={{ fontWeight: 700 }}>
                              {reply.authorName} · {new Date(reply.createdAt).toLocaleDateString()}
                            </Typography>
                            {canDeleteReply && (
                              <Button
                                size="small"
                                color="error"
                                onClick={() => void handleDeleteReply(review.id, reply.id)}
                              >
                                Delete reply
                              </Button>
                            )}
                          </Stack>
                          <Typography variant="body2" sx={{ mt: 0.4, whiteSpace: "pre-line" }}>
                            {reply.comment}
                          </Typography>
                        </Box>
                      );
                    })}
                  </Stack>
                )}

                {signedIn && (
                  <Box sx={{ mt: 1.5 }}>
                    {replyOpenFor === review.id ? (
                      <Stack component="form" spacing={1} onSubmit={(e) => void handleAddReply(e, review.id)} sx={{ mt: 1 }}>
                        <TextField
                          size="small"
                          multiline
                          minRows={2}
                          label="Write a reply"
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          slotProps={{ htmlInput: { maxLength: 1000 } }}
                          required
                        />
                        <Stack direction="row" spacing={1}>
                          <Button type="submit" size="small" variant="contained" disabled={replyBusy || !replyText.trim()}>
                            {replyBusy ? "Posting…" : "Post reply"}
                          </Button>
                          <Button
                            size="small"
                            disabled={replyBusy}
                            onClick={() => {
                              setReplyOpenFor(null);
                              setReplyText("");
                            }}
                          >
                            Cancel
                          </Button>
                        </Stack>
                      </Stack>
                    ) : (
                      <Button
                        size="small"
                        startIcon={<ReplyOutlinedIcon />}
                        onClick={() => {
                          setReplyOpenFor(review.id);
                          setReplyText("");
                        }}
                      >
                        Reply
                      </Button>
                    )}
                  </Box>
                )}
              </Paper>
            );
          })}
        </Stack>
      )}

      {reviewsPage && reviewsPage.totalPages > 1 && (
        <Box sx={{ display: "flex", justifyContent: "center", mt: 3 }}>
          <Pagination
            page={page + 1}
            count={reviewsPage.totalPages}
            onChange={(_, next) => setPage(next - 1)}
            color="primary"
          />
        </Box>
      )}
    </Paper>
  );
}
