import React from 'react';

export default function ProductLoading() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-zinc-950 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Product Hero Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 bg-white dark:bg-zinc-900 p-6 sm:p-8 rounded-2xl border border-slate-200/80 dark:border-zinc-800/80 shadow-sm animate-pulse">
          {/* Image Skeleton */}
          <div className="space-y-4">
            <div className="aspect-square rounded-xl bg-slate-200 dark:bg-zinc-800" />
          </div>

          {/* Details Skeleton */}
          <div className="flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="h-5 w-20 bg-slate-200 dark:bg-zinc-800 rounded" />
                <div className="h-5 w-24 bg-slate-200 dark:bg-zinc-800 rounded" />
              </div>

              <div className="h-8 w-3/4 bg-slate-200 dark:bg-zinc-800 rounded" />

              <div className="flex items-center gap-2">
                <div className="h-4 w-24 bg-slate-200 dark:bg-zinc-800 rounded" />
              </div>

              <div className="h-8 w-32 bg-slate-200 dark:bg-zinc-800 rounded" />

              <div className="space-y-2 pt-2">
                <div className="h-4 w-full bg-slate-200 dark:bg-zinc-800 rounded" />
                <div className="h-4 w-5/6 bg-slate-200 dark:bg-zinc-800 rounded" />
                <div className="h-4 w-4/6 bg-slate-200 dark:bg-zinc-800 rounded" />
              </div>
            </div>

            {/* Actions Skeleton */}
            <div className="space-y-4 pt-6 border-t border-slate-100 dark:border-zinc-800">
              <div className="h-12 w-full bg-slate-200 dark:bg-zinc-800 rounded-xl" />
              <div className="grid grid-cols-3 gap-2 pt-4">
                <div className="h-10 bg-slate-200 dark:bg-zinc-800 rounded-lg" />
                <div className="h-10 bg-slate-200 dark:bg-zinc-800 rounded-lg" />
                <div className="h-10 bg-slate-200 dark:bg-zinc-800 rounded-lg" />
              </div>
            </div>
          </div>
        </div>

        {/* Reviews Section Skeleton */}
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200/80 dark:border-zinc-800/80 p-6 sm:p-8 space-y-6 animate-pulse">
          <div className="h-6 w-48 bg-slate-200 dark:bg-zinc-800 rounded" />
          <div className="space-y-4">
            <div className="h-24 bg-slate-100 dark:bg-zinc-800/60 rounded-xl" />
            <div className="h-24 bg-slate-100 dark:bg-zinc-800/60 rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  );
}
