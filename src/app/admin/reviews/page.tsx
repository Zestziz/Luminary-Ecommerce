import React from 'react';
import { getAllReviews } from '@/app/actions/reviews';
import { getProducts } from '@/app/actions/ecommerce';
import { ReviewTable } from '@/components/admin/ReviewTable';

export default async function AdminReviewsPage() {
  const [reviews, products] = await Promise.all([
    getAllReviews(),
    getProducts(),
  ]);

  const productMap = new Map(products.map((p) => [p.id, p]));

  const enrichedReviews = reviews.map((r) => ({
    ...r,
    product: productMap.get(r.productId),
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Review Moderation
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Manage and moderate user-submitted reviews across all products.
        </p>
      </div>

      <ReviewTable initialReviews={enrichedReviews} />
    </div>
  );
}
