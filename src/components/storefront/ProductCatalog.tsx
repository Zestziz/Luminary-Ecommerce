'use client';
import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Grid3X3, Grid2X2, List, ChevronDown, Package } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { ProductCard } from './ProductCard';
import { Button } from '../ui/Button';
import { cn } from '../../utils/cn';
import { useState } from 'react';

const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Top Rated' },
  { value: 'newest', label: 'Newest' },
] as const;

type GridView = '3' | '4' | 'list';

function ProductCardSkeleton() {
  return (
    <div className="flex flex-col rounded-xl border border-slate-200/80 bg-white overflow-hidden dark:border-zinc-800/80 dark:bg-zinc-900 shadow-card animate-pulse">
      <div className="aspect-[4/3] bg-slate-200 dark:bg-zinc-800" />
      <div className="p-3 sm:p-4 flex flex-col gap-3">
        <div className="h-3 w-1/3 rounded bg-slate-200 dark:bg-zinc-700" />
        <div className="h-4 w-3/4 rounded bg-slate-200 dark:bg-zinc-700" />
        <div className="h-3 w-1/4 rounded bg-slate-200 dark:bg-zinc-700" />
        <div className="h-8 w-full rounded-lg bg-slate-200 dark:bg-zinc-700 mt-2" />
      </div>
    </div>
  );
}

export function ProductCatalog() {
  const { products, filters, setFilters, isLoading } = useStore();
  const [gridView, setGridView] = useState<GridView>('3');
  const [sortOpen, setSortOpen] = useState(false);

  const filtered = useMemo(() => {
    let result = [...products];

    if (filters.searchQuery) {
      const q = filters.searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.tags.some((t) => t.includes(q))
      );
    }

    if (filters.selectedCategory !== 'all') {
      result = result.filter((p) => p.category?.toLowerCase() === filters.selectedCategory.toLowerCase());
    }

    if (filters.inStockOnly) {
      result = result.filter((p) => p.stock > 0);
    }

    if (filters.minRating > 0) {
      result = result.filter((p) => p.rating >= filters.minRating);
    }

    result = result.filter(
      (p) => p.price >= filters.priceRange[0] && p.price <= filters.priceRange[1]
    );

    switch (filters.sortBy) {
      case 'price-asc':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        result.sort((a, b) => b.rating - a.rating);
        break;
      case 'newest':
        result.sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        break;
      default:
        result.sort((a, b) => (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0));
    }

    return result;
  }, [products, filters]);

  const activeSortLabel =
    SORT_OPTIONS.find((o) => o.value === filters.sortBy)?.label ?? 'Featured';

  return (
    <div className="flex-1 min-w-0">
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-4 mb-5">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          <span className="font-semibold text-slate-900 dark:text-slate-100">{filtered.length}</span> products
        </p>

        <div className="flex items-center gap-2">
          {/* Grid view toggle */}
          <div className="hidden sm:flex items-center gap-0.5 border border-slate-200 dark:border-zinc-800 rounded-lg p-0.5">
            {([['4', <Grid3X3 className="w-3.5 h-3.5" />], ['3', <Grid2X2 className="w-3.5 h-3.5" />], ['list', <List className="w-3.5 h-3.5" />]] as [GridView, React.ReactNode][]).map(([view, icon]) => (
              <button
                key={view}
                onClick={() => setGridView(view)}
                className={cn(
                  'h-7 w-7 flex items-center justify-center rounded-md transition-colors',
                  gridView === view
                    ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                    : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'
                )}
              >
                {icon}
              </button>
            ))}
          </div>

          {/* Sort dropdown */}
          <div className="relative">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSortOpen(!sortOpen)}
              className="gap-2 text-xs"
            >
              {activeSortLabel}
              <ChevronDown className={cn('w-3.5 h-3.5 transition-transform', sortOpen && 'rotate-180')} />
            </Button>
            <AnimatePresence>
              {sortOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  className="absolute right-0 mt-1 w-44 rounded-lg border border-slate-200 bg-white shadow-card-lg z-20 dark:border-zinc-800 dark:bg-zinc-900 overflow-hidden"
                >
                  {SORT_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => {
                        setFilters((p) => ({ ...p, sortBy: opt.value }));
                        setSortOpen(false);
                      }}
                      className={cn(
                        'block w-full text-left px-3 py-2 text-sm transition-colors',
                        filters.sortBy === opt.value
                          ? 'bg-slate-50 font-medium text-slate-900 dark:bg-zinc-800 dark:text-white'
                          : 'text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-zinc-800'
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Grid */}
      {isLoading ? (
        <div
          className={cn(
            'grid gap-4',
            gridView === '4' && 'grid-cols-1 min-[480px]:grid-cols-2 lg:grid-cols-4',
            gridView === '3' && 'grid-cols-1 min-[480px]:grid-cols-2 lg:grid-cols-3',
            gridView === 'list' && 'grid-cols-1'
          )}
        >
          {Array.from({ length: gridView === '4' ? 8 : 6 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center py-24 text-center gap-4"
        >
          <Package className="w-10 h-10 text-slate-300 dark:text-zinc-700" />
          <div>
            <p className="text-base font-medium text-slate-700 dark:text-slate-300">No products found</p>
            <p className="text-sm text-slate-400 mt-1">Try adjusting your search or filters.</p>
          </div>
        </motion.div>
      ) : (
        <motion.div
          layout
          className={cn(
            'grid gap-4',
            gridView === '4' && 'grid-cols-1 min-[480px]:grid-cols-2 lg:grid-cols-4',
            gridView === '3' && 'grid-cols-1 min-[480px]:grid-cols-2 lg:grid-cols-3',
            gridView === 'list' && 'grid-cols-1'
          )}
        >
          <AnimatePresence mode="popLayout">
            {filtered.map((product, i) => (
              <motion.div key={product.id} layout>
                <ProductCard product={product} index={i} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}
