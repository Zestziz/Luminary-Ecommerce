'use client';
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Star,
  ShoppingBag,
  ExternalLink,
  MessageSquarePlus,
  User,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { cn } from '../../utils/cn';
import { Review } from '../../types/ecommerce';
import { getProductReviews, submitReview } from '../../app/actions/reviews';
import { useUser, SignInButton } from '@clerk/nextjs';

export function ProductQuickViewModal() {
  const { quickViewProduct, setQuickViewProduct, addToCart } = useStore();
  const { isSignedIn, user } = useUser();

  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  // Review state
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoadingReviews, setIsLoadingReviews] = useState(false);
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const product = quickViewProduct;

  useEffect(() => {
    if (product) {
      setQuantity(1);
      setRating(5);
      setHoverRating(0);
      setComment('');
      setSubmitError(null);
      setSubmitSuccess(false);
      setIsLoadingReviews(true);

      getProductReviews(product.id)
        .then((fetchedReviews) => {
          setReviews(fetchedReviews || []);
        })
        .catch((err) => {
          console.error('Failed to load reviews for quick view:', err);
          setReviews([]);
        })
        .finally(() => {
          setIsLoadingReviews(false);
        });
    } else {
      setReviews([]);
    }
  }, [product?.id]);

  const handleAdd = () => {
    if (!product || product.stock === 0) return;
    addToCart(product, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product || !isSignedIn) return;

    setIsSubmitting(true);
    setSubmitError(null);
    setSubmitSuccess(false);

    try {
      const res = await submitReview({
        productId: product.id,
        rating,
        comment: comment.trim(),
      });

      if (res.success) {
        setSubmitSuccess(true);
        const newReview: Review = res.review || {
          id: `temp_${Date.now()}`,
          productId: product.id,
          userId: user?.id || 'current_user',
          userName: user?.fullName || user?.firstName || 'You',
          userAvatar: user?.imageUrl,
          rating,
          comment: comment.trim(),
          createdAt: new Date().toISOString(),
        };

        setReviews((prev) => [newReview, ...prev]);
        setComment('');
        setRating(5);
        setTimeout(() => setSubmitSuccess(false), 3000);
      } else {
        setSubmitError(res.error || 'Failed to submit review');
      }
    } catch (err) {
      setSubmitError('An unexpected error occurred.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const discount = product?.originalPrice
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : null;

  const averageRating =
    reviews.length > 0
      ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
      : product?.rating
      ? Number(product.rating).toFixed(1)
      : '0.0';

  return (
    <AnimatePresence>
      {product && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setQuickViewProduct(null)}
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm dark:bg-black/70"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ type: 'spring', duration: 0.35, bounce: 0.1 }}
            className="relative w-full max-w-3xl max-h-[90vh] flex flex-col rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 shadow-2xl z-10 overflow-hidden"
          >
            {/* Close Button */}
            <button
              onClick={() => setQuickViewProduct(null)}
              aria-label="Close modal"
              className="absolute top-4 right-4 z-20 p-2 rounded-full bg-white/90 dark:bg-zinc-900/90 text-slate-500 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors shadow-sm"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Scrollable Container */}
            <div className="overflow-y-auto p-6 sm:p-8 space-y-8 divide-y divide-slate-100 dark:divide-zinc-800">
              {/* Product Top Section */}
              <div className="flex flex-col sm:flex-row gap-6 sm:gap-8">
                {/* Image */}
                <div className="sm:w-72 aspect-square flex-shrink-0 rounded-xl bg-slate-50 dark:bg-zinc-800/80 overflow-hidden border border-slate-200/60 dark:border-zinc-700/60 flex items-center justify-center">
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Details */}
                <div className="flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge variant="default">{product.category}</Badge>
                      {discount && <Badge variant="destructive">-{discount}%</Badge>}
                      {product.stock === 0 && <Badge variant="default">Out of Stock</Badge>}
                      {product.stock > 0 && product.stock <= 8 && (
                        <Badge variant="warning">Low Stock ({product.stock} left)</Badge>
                      )}
                      {product.isFeatured && <Badge variant="purple">Featured</Badge>}
                    </div>

                    <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
                      {product.name}
                    </h2>

                    <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                      {product.description}
                    </p>
                  </div>

                  {/* Rating summary */}
                  <div className="flex items-center gap-2">
                    <div className="flex gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={cn(
                            'w-4 h-4',
                            i < Math.round(Number(averageRating))
                              ? 'text-amber-400 fill-amber-400'
                              : 'text-slate-200 dark:text-zinc-700'
                          )}
                        />
                      ))}
                    </div>
                    <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                      {averageRating}
                    </span>
                    <span className="text-xs text-slate-400">
                      ({reviews.length > 0 ? reviews.length : product.reviewCount} reviews)
                    </span>
                  </div>

                  {/* Price */}
                  <div className="flex items-baseline gap-2 pt-1">
                    <span className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                      {formatCurrency(product.price)}
                    </span>
                    {product.originalPrice && (
                      <span className="text-sm text-slate-400 line-through">
                        {formatCurrency(product.originalPrice)}
                      </span>
                    )}
                  </div>

                  {/* Add to Cart Actions */}
                  <div className="flex items-center gap-3 pt-2">
                    <div className="flex items-center border border-slate-200 dark:border-zinc-700 rounded-lg overflow-hidden flex-shrink-0">
                      <button
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        disabled={product.stock === 0}
                        className="w-9 h-10 flex items-center justify-center hover:bg-slate-50 dark:hover:bg-zinc-800 text-slate-500 transition-colors disabled:opacity-40"
                      >
                        −
                      </button>
                      <span className="w-9 h-10 flex items-center justify-center text-sm font-medium text-slate-900 dark:text-slate-100">
                        {quantity}
                      </span>
                      <button
                        onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                        disabled={product.stock === 0}
                        className="w-9 h-10 flex items-center justify-center hover:bg-slate-50 dark:hover:bg-zinc-800 text-slate-500 transition-colors disabled:opacity-40"
                      >
                        +
                      </button>
                    </div>

                    <Button
                      onClick={handleAdd}
                      disabled={product.stock === 0}
                      className={cn(
                        'flex-1 gap-2 h-10 transition-colors font-medium',
                        added && 'bg-emerald-600 hover:bg-emerald-600'
                      )}
                    >
                      <ShoppingBag className="w-4 h-4" />
                      {added ? 'Added to Cart!' : product.stock === 0 ? 'Sold Out' : 'Add to Cart'}
                    </Button>
                  </div>

                  {/* View Full Product Details Link */}
                  <div className="pt-2">
                    <Link
                      href={`/products/${product.id}`}
                      prefetch={true}
                      onClick={() => setQuickViewProduct(null)}
                      className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-lg border border-slate-200 dark:border-zinc-700 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-zinc-800 hover:text-slate-900 dark:hover:text-white transition-colors"
                    >
                      <span>View Full Product Details</span>
                      <ExternalLink className="w-4 h-4 text-slate-400" />
                    </Link>
                  </div>
                </div>
              </div>

              {/* Customer Reviews & Ratings Section */}
              <div className="pt-8 space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    Customer Reviews & Ratings
                  </h3>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}
                  </span>
                </div>

                {/* Review Form Box */}
                <div className="bg-slate-50 dark:bg-zinc-800/40 p-4 sm:p-5 rounded-xl border border-slate-100 dark:border-zinc-800 space-y-4">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Write a Review
                  </h4>

                  {isSignedIn ? (
                    <form onSubmit={handleReviewSubmit} className="space-y-3">
                      <div>
                        <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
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
                              className="p-1 focus:outline-none transition-transform hover:scale-110"
                            >
                              <Star
                                className={cn(
                                  'w-5 h-5 transition-colors',
                                  star <= (hoverRating || rating)
                                    ? 'text-amber-400 fill-amber-400'
                                    : 'text-slate-300 dark:text-zinc-600'
                                )}
                              />
                            </button>
                          ))}
                          <span className="text-xs text-slate-500 dark:text-slate-400 ml-2 font-medium">
                            {hoverRating || rating} out of 5 stars
                          </span>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                          Comment <span className="text-slate-400 font-normal">(optional)</span>
                        </label>
                        <textarea
                          value={comment}
                          onChange={(e) => setComment(e.target.value)}
                          placeholder="What did you like or dislike about this product?"
                          rows={3}
                          className="w-full p-3 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-white placeholder:text-slate-400 dark:placeholder:text-zinc-500"
                        />
                      </div>

                      {submitError && (
                        <p className="text-xs text-red-500 font-medium">{submitError}</p>
                      )}

                      {submitSuccess && (
                        <div className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Thank you! Your review has been submitted.</span>
                        </div>
                      )}

                      <Button
                        type="submit"
                        disabled={isSubmitting}
                        size="sm"
                        className="gap-1.5 text-xs"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>Submitting...</span>
                          </>
                        ) : (
                          <>
                            <MessageSquarePlus className="w-3.5 h-3.5" />
                            <span>Submit Review</span>
                          </>
                        )}
                      </Button>
                    </form>
                  ) : (
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 py-2">
                      <p className="text-xs text-slate-500 dark:text-slate-400 text-center sm:text-left">
                        Sign in with your account to leave a rating and review for this product.
                      </p>
                      <SignInButton mode="modal">
                        <Button size="sm" variant="outline" className="text-xs h-8 flex-shrink-0">
                          Sign In to Review
                        </Button>
                      </SignInButton>
                    </div>
                  )}
                </div>

                {/* Existing Reviews List */}
                <div className="space-y-3">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    All Reviews
                  </h4>

                  {isLoadingReviews ? (
                    <div className="flex items-center justify-center py-8 text-slate-400 gap-2 text-xs">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Loading reviews...</span>
                    </div>
                  ) : reviews.length === 0 ? (
                    <div className="text-center py-6 border border-dashed border-slate-200 dark:border-zinc-800 rounded-xl">
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        No reviews yet for this product. Be the first to share your thoughts!
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                      {reviews.map((rev) => (
                        <div
                          key={rev.id}
                          className="p-3.5 rounded-lg border border-slate-100 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/50 space-y-1.5 shadow-sm"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <div className="w-6 h-6 rounded-full bg-slate-100 dark:bg-zinc-800 flex items-center justify-center overflow-hidden border border-slate-200 dark:border-zinc-700">
                                {rev.userAvatar ? (
                                  <img
                                    src={rev.userAvatar}
                                    alt={rev.userName}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <User className="w-3.5 h-3.5 text-slate-400" />
                                )}
                              </div>
                              <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                                {rev.userName || 'Verified Buyer'}
                              </span>
                            </div>

                            <span className="text-[11px] text-slate-400">
                              {formatDateTime(rev.createdAt)}
                            </span>
                          </div>

                          <div className="flex items-center gap-0.5">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                className={cn(
                                  'w-3 h-3',
                                  i < rev.rating
                                    ? 'text-amber-400 fill-amber-400'
                                    : 'text-slate-200 dark:text-zinc-700'
                                )}
                              />
                            ))}
                          </div>

                          {rev.comment && (
                            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                              {rev.comment}
                            </p>
                          )}

                          {rev.adminReply && (
                            <div className="mt-2 pl-2.5 border-l-2 border-amber-400 bg-amber-50/60 dark:bg-amber-950/20 rounded-r-lg p-2.5">
                              <p className="text-[11px] font-semibold text-amber-700 dark:text-amber-400 mb-0.5">Response from Luminary</p>
                              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{rev.adminReply}</p>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
