import React from 'react';

export default function OrdersLoading() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-zinc-950 pb-16">
      {/* Top Header */}
      <div className="border-b border-slate-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900 px-4 sm:px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-slate-200 dark:bg-zinc-800 animate-pulse" />
            <div className="space-y-1">
              <div className="h-5 w-28 bg-slate-200 dark:bg-zinc-800 rounded animate-pulse" />
              <div className="h-3 w-48 bg-slate-200 dark:bg-zinc-800 rounded animate-pulse" />
            </div>
          </div>
          <div className="h-8 w-24 bg-slate-200 dark:bg-zinc-800 rounded-lg animate-pulse" />
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {[1, 2].map((i) => (
          <div
            key={i}
            className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-2xl overflow-hidden shadow-sm animate-pulse"
          >
            {/* Order Header Skeleton */}
            <div className="p-5 sm:p-6 bg-slate-50/50 dark:bg-zinc-800/30 border-b border-slate-100 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                <div className="space-y-1">
                  <div className="h-3 w-12 bg-slate-200 dark:bg-zinc-800 rounded" />
                  <div className="h-4 w-20 bg-slate-200 dark:bg-zinc-800 rounded" />
                </div>
                <div className="space-y-1">
                  <div className="h-3 w-16 bg-slate-200 dark:bg-zinc-800 rounded" />
                  <div className="h-4 w-24 bg-slate-200 dark:bg-zinc-800 rounded" />
                </div>
                <div className="space-y-1">
                  <div className="h-3 w-16 bg-slate-200 dark:bg-zinc-800 rounded" />
                  <div className="h-4 w-20 bg-slate-200 dark:bg-zinc-800 rounded" />
                </div>
              </div>
              <div className="h-6 w-20 bg-slate-200 dark:bg-zinc-800 rounded-full" />
            </div>

            {/* Stepper Skeleton */}
            <div className="p-5 sm:p-6 border-b border-slate-100 dark:border-zinc-800">
              <div className="h-8 bg-slate-100 dark:bg-zinc-800/60 rounded-xl" />
            </div>

            {/* Items Skeleton */}
            <div className="p-5 sm:p-6 space-y-4">
              <div className="h-3 w-28 bg-slate-200 dark:bg-zinc-800 rounded" />
              <div className="space-y-3">
                <div className="flex items-center gap-4 py-2">
                  <div className="w-14 h-14 rounded-lg bg-slate-200 dark:bg-zinc-800 flex-shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-40 bg-slate-200 dark:bg-zinc-800 rounded" />
                    <div className="h-3 w-24 bg-slate-200 dark:bg-zinc-800 rounded" />
                  </div>
                  <div className="h-4 w-16 bg-slate-200 dark:bg-zinc-800 rounded" />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
