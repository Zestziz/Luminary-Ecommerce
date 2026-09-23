'use client';

import React, { useState } from 'react';
import { Review } from '@/types/ecommerce';
import { Star, MessageSquarePlus, User } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useUser, SignInButton } from '@clerk/nextjs';
import { submitReview } from '@/app/actions/reviews';
import { formatDateTime } from '@/utils/formatters';

interface ProductReviewSectionProps {
  productId: string;
  initialReviews: Review[];
}

export function ProductReviewSection({
  productId,
  initialReviews,
}: ProductReviewSectionProps) {
  const { isSignedIn, user } = useUser();
  const [reviews, setReviews] = useState<Review[]>(initialReviews);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [hoverRating, setHoverRating] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Compute stats
  const totalReviews = reviews.length;
  const avgRating =
    totalReviews > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews).toFixed(1)
      : '0.0';

  const ratingCounts = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviews.filter((r) => r.rating === star).length,
    percentage:
      totalReviews > 0
        ? Math.round(
            (reviews.filter((r) => r.rating === star).length / totalReviews) * 100
          )
        : 0,
  }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSignedIn) return;

    setIsSubmitting(true);
    setError(null);

    const result = await submitReview({
      productId,
      rating,
      comment,
    });

    if (result.success) {
      // Optimistic update
      const newReview: Review = {
        id: `temp_${Date.now()}`,
        productId,
        userId: user?.id || 'current_user',
        userName: user?.fullName || user?.firstName || 'You',
        userAvatar: user?.imageUrl,
        rating,
        comment,
        createdAt: new Date().toISOString(),
      };
      setReviews([newReview, ...reviews]);
      setComment('');
      setRating(5);
    } else {
      setError(result.error || 'Failed to submit review');
    }

    setIsSubmitting(false);
  };

  return (
    <div className="space-y-8 bg-white dark:bg-zinc-900 p-6 sm:p-8 rounded-2xl border border-slate-200/80 dark:border-zinc-800/80 shadow-sm">
      <h2 className="text-xl font-bold text-slate-900 dark:text-white">
        Customer Reviews
      </h2>

      {/* Breakdown Header */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-8 border-b border-slate-100 dark:border-zinc-800">
        <div className="flex flex-col items-center justify-center p-6 bg-slate-50 dark:bg-zinc-800/50 rounded-xl">
          <div className="text-5xl font-extrabold text-slate-900 dark:text-white">
            {avgRating}
          </div>
          <div className="flex items-center gap-1 my-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={`w-5 h-5 ${
                  i < Math.round(parseFloat(avgRating))
                    ? 'text-amber-400 fill-amber-400'
                    : 'text-slate-200 dark:text-zinc-700'
                }`}
              />
            ))}
          </div>
          <p className="text-xs text-slate-500">Based on {totalReviews} reviews</p>
        </div>

        <div className="md:col-span-2 flex flex-col justify-center space-y-2">
          {ratingCounts.map(({ star, count, percentage }) => (
            <div key={star} className="flex items-center gap-4 text-xs">
              <div className="flex items-center gap-1 w-12 text-slate-600 dark:text-slate-400">
                <span>{star}</span>
                <Star className="w-3 h-3 fill-current text-amber-400" />
              </div>
              <div className="flex-1 h-2 bg-slate-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-amber-400 rounded-full"
                  style={{ width: `${percentage}%` }}
                />
              </div>
              <span className="w-8 text-right text-slate-400">{count}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Review Form */}
      <div className="bg-slate-50 dark:bg-zinc-800/30 p-6 rounded-xl border border-slate-100 dark:border-zinc-800">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">
          Write a Review
        </h3>

        {isSignedIn ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Rating
              </label>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    className="p-1 focus:outline-none"
                  >
                    <Star
                      className={`w-6 h-6 transition-colors ${
                        star <= (hoverRating || rating)
                          ? 'text-amber-400 fill-amber-400'
                          : 'text-slate-300 dark:text-zinc-600'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Review Details
              </label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="What did you like or dislike about this product?"
                required
                rows={4}
                className="w-full p-3 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-white"
              />
            </div>

            {error && <p className="text-xs text-red-500">{error}</p>}

            <Button type="submit" disabled={isSubmitting} size="sm">
              <MessageSquarePlus className="w-4 h-4 mr-2" />
              {isSubmitting ? 'Submitting...' : 'Submit Review'}
            </Button>
          </form>
        ) : (
          <div className="text-center py-6">
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
              Please sign in to leave a review.
            </p>
            <SignInButton mode="modal">
              <Button size="sm">Sign In</Button>
            </SignInButton>
          </div>
        )}
      </div>

      {/* Review List */}
      <div className="space-y-4">
        {reviews.length === 0 ? (
          <p className="text-center py-8 text-sm text-slate-500">
            No reviews yet. Be the first to review this product!
          </p>
        ) : (
          reviews.map((r) => (
            <div
              key={r.id}
              className="p-4 rounded-xl border border-slate-100 dark:border-zinc-800 space-y-2"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-zinc-700 flex items-center justify-center overflow-hidden">
                    {r.userAvatar ? (
                      <img src={r.userAvatar} alt={r.userName || 'User'} className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-4 h-4 text-slate-500" />
                    )}
                  </div>
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">
                    {r.userName || 'Verified Buyer'}
                  </span>
                </div>
                <span className="text-xs text-slate-400">
                  {formatDateTime(r.createdAt)}
                </span>
              </div>

              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`w-3.5 h-3.5 ${
                      i < r.rating
                        ? 'text-amber-400 fill-amber-400'
                        : 'text-slate-200 dark:text-zinc-700'
                    }`}
                  />
                ))}
              </div>

              <p className="text-sm text-slate-600 dark:text-slate-300">
                {r.comment}
              </p>

              {r.adminReply && (
                <div className="mt-3 pl-3 border-l-2 border-amber-400 bg-amber-50/60 dark:bg-amber-950/20 rounded-r-lg p-3">
                  <p className="text-xs font-semibold text-amber-700 dark:text-amber-400 mb-1">Response from Luminary</p>
                  <p className="text-xs text-slate-600 dark:text-slate-300">{r.adminReply}</p>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
