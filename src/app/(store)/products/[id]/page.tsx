import React, { Suspense } from 'react';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getProductById } from '@/app/actions/ecommerce';
import { getProductReviews } from '@/app/actions/reviews';
import { ProductReviewSection } from '@/components/storefront/ProductReviewSection';
import { Star, ShieldCheck, Truck, RefreshCw, ChevronRight } from 'lucide-react';
import { formatCurrency } from '@/utils/formatters';
import { Badge } from '@/components/ui/Badge';
import { AddToCartButton } from '@/components/storefront/AddToCartButton';

async function ProductReviews({ productId }: { productId: string }) {
  const reviews = await getProductReviews(productId);
  return <ProductReviewSection productId={productId} initialReviews={reviews} />;
}

function ReviewsSkeleton() {
  return (
    <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200/80 dark:border-zinc-800/80 p-6 sm:p-8 space-y-6 animate-pulse">
      <div className="h-6 w-48 bg-slate-200 dark:bg-zinc-800 rounded" />
      <div className="space-y-4">
        <div className="h-24 bg-slate-100 dark:bg-zinc-800/60 rounded-xl" />
        <div className="h-24 bg-slate-100 dark:bg-zinc-800/60 rounded-xl" />
      </div>
    </div>
  );
}

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const product = await getProductById(resolvedParams.id);

  if (!product) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-zinc-950 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Breadcrumb Navigation */}
        <nav className="flex items-center gap-2 text-xs text-slate-500">
          <Link href="/" prefetch={true} className="hover:text-slate-900 dark:hover:text-white transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-slate-400">{product.category}</span>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-slate-900 dark:text-white font-medium truncate max-w-[240px]">
            {product.name}
          </span>
        </nav>

        {/* Product Hero Frame (Instant Static / Cached Shell) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 bg-white dark:bg-zinc-900 p-6 sm:p-8 rounded-2xl border border-slate-200/80 dark:border-zinc-800/80 shadow-sm">
          {/* Images */}
          <div className="space-y-4">
            <div className="aspect-square rounded-xl overflow-hidden bg-slate-100 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700">
              <img
                src={product.images[0]}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Details */}
          <div className="flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Badge variant="outline">{product.category}</Badge>
                {product.isFeatured && <Badge variant="purple">Featured</Badge>}
              </div>

              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                {product.name}
              </h1>

              <div className="flex items-center gap-2">
                <div className="flex items-center text-amber-400">
                  <Star className="w-4 h-4 fill-current" />
                  <span className="ml-1 text-sm font-bold text-slate-900 dark:text-white">
                    {product.rating}
                  </span>
                </div>
                <span className="text-sm text-slate-400">•</span>
                <span className="text-sm text-slate-500 dark:text-slate-400">
                  {product.reviewCount} {product.reviewCount === 1 ? 'review' : 'reviews'}
                </span>
              </div>

              <div className="text-2xl font-bold text-slate-900 dark:text-white">
                {formatCurrency(product.price)}
                {product.originalPrice && (
                  <span className="ml-2 text-base font-normal text-slate-400 line-through">
                    {formatCurrency(product.originalPrice)}
                  </span>
                )}
              </div>

              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                {product.description}
              </p>
            </div>

            {/* Actions */}
            <div className="space-y-4 pt-6 border-t border-slate-100 dark:border-zinc-800">
              <AddToCartButton product={product} />

              <div className="grid grid-cols-3 gap-2 pt-4 text-center text-xs text-slate-500">
                <div className="flex flex-col items-center gap-1">
                  <Truck className="w-4 h-4 text-slate-400" />
                  <span>Free Shipping</span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <ShieldCheck className="w-4 h-4 text-slate-400" />
                  <span>2 Year Warranty</span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <RefreshCw className="w-4 h-4 text-slate-400" />
                  <span>30-Day Returns</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic Reviews Section Streamed with Suspense */}
        <Suspense fallback={<ReviewsSkeleton />}>
          <ProductReviews productId={product.id} />
        </Suspense>
      </div>
    </div>
  );
}
