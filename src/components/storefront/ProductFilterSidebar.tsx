'use client';
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SlidersHorizontal, X, ChevronDown, ChevronUp } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { Button } from '../ui/Button';
import { cn } from '../../utils/cn';

// Extracted as a stable top-level component so it never remounts on parent re-renders.
function SidebarContent() {
  const { filters, setFilters, resetFilters, categories, isLoading } = useStore();
  const [expandedSections, setExpandedSections] = useState({
    categories: true,
    price: true,
    rating: true,
  });

  // Local price state so thumb movement is never blocked by a context re-render.
  const [localMax, setLocalMax] = useState(filters.priceRange[1]);

  // Keep local value in sync when the filter is reset externally.
  useEffect(() => {
    setLocalMax(filters.priceRange[1]);
  }, [filters.priceRange[1]]);

  const commitPrice = () => {
    setFilters((p) => ({ ...p, priceRange: [p.priceRange[0], localMax] }));
  };

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  const hasActiveFilters =
    filters.selectedCategory !== 'all' ||
    filters.minRating > 0 ||
    filters.inStockOnly ||
    filters.priceRange[0] > 0 ||
    filters.priceRange[1] < 1000;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4" />
          Filters
        </h3>
        {hasActiveFilters && (
          <button
            onClick={resetFilters}
            className="text-xs text-accent-600 dark:text-accent-400 hover:underline font-medium"
          >
            Clear all
          </button>
        )}
      </div>

      {/* Categories */}
      <div>
        <button
          onClick={() => toggleSection('categories')}
          className="flex items-center justify-between w-full mb-3"
        >
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Category
          </span>
          {expandedSections.categories ? (
            <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          )}
        </button>
        <AnimatePresence>
          {expandedSections.categories && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="space-y-1">
                <button
                  onClick={() => setFilters((p) => ({ ...p, selectedCategory: 'all' }))}
                  className={cn(
                    'flex items-center justify-between w-full px-2.5 py-1.5 rounded-lg text-sm transition-colors',
                    filters.selectedCategory === 'all'
                      ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                      : 'text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-zinc-800'
                  )}
                >
                  <span>All Categories</span>
                </button>
                {categories === null ? (
                  <div className="space-y-1.5 pt-1">
                    <div className="h-7 bg-slate-100 dark:bg-zinc-800 rounded-lg animate-pulse" />
                    <div className="h-7 bg-slate-100 dark:bg-zinc-800 rounded-lg animate-pulse" />
                    <div className="h-7 bg-slate-100 dark:bg-zinc-800 rounded-lg animate-pulse" />
                    <div className="h-7 bg-slate-100 dark:bg-zinc-800 rounded-lg animate-pulse" />
                  </div>
                ) : (
                  categories.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => setFilters((p) => ({ ...p, selectedCategory: cat.name }))}
                      className={cn(
                        'flex items-center justify-between w-full px-2.5 py-1.5 rounded-lg text-sm transition-colors',
                        filters.selectedCategory.toLowerCase() === cat.name.toLowerCase()
                          ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                          : 'text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-zinc-800'
                      )}
                    >
                      <span>{cat.name}</span>
                      <span className="text-xs opacity-60">{cat.productCount ?? 0}</span>
                    </button>
                  ))
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Price Range */}
      <div>
        <button
          onClick={() => toggleSection('price')}
          className="flex items-center justify-between w-full mb-3"
        >
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Price Range
          </span>
          {expandedSections.price ? (
            <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          )}
        </button>
        <AnimatePresence>
          {expandedSections.price && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden space-y-3"
            >
              <div className="space-y-2 pt-1">
                <input
                  type="range"
                  min={0}
                  max={100000}
                  step={100}
                  // Bound to local state — no context writes during drag.
                  value={localMax}
                  onChange={(e) => setLocalMax(Number(e.target.value))}
                  // Commit to global context only when the drag ends.
                  onMouseUp={commitPrice}
                  onTouchEnd={commitPrice}
                  className="w-full h-1.5 accent-slate-900 dark:accent-slate-100"
                />
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>৳{filters.priceRange[0]}</span>
                  {/* Show local value so the label tracks the thumb in real-time. */}
                  <span>৳{localMax}</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Rating */}
      <div>
        <button
          onClick={() => toggleSection('rating')}
          className="flex items-center justify-between w-full mb-3"
        >
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Min. Rating
          </span>
          {expandedSections.rating ? (
            <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          )}
        </button>
        <AnimatePresence>
          {expandedSections.rating && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="space-y-1 pt-1">
                {[4, 3, 2, 0].map((rating) => (
                  <button
                    key={rating}
                    onClick={() =>
                      setFilters((p) => ({ ...p, minRating: rating }))
                    }
                    className={cn(
                      'flex items-center gap-2 w-full px-2.5 py-1.5 rounded-lg text-sm transition-colors',
                      filters.minRating === rating
                        ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                        : 'text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-zinc-800'
                    )}
                  >
                    <span>{rating > 0 ? `${rating}★ & up` : 'All Ratings'}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* In Stock Only */}
      <div className="flex items-center justify-between py-2 border-t border-slate-100 dark:border-zinc-800">
        <span className="text-sm text-slate-700 dark:text-slate-300">In Stock Only</span>
        <button
          onClick={() => setFilters((p) => ({ ...p, inStockOnly: !p.inStockOnly }))}
          className={cn(
            'relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none',
            filters.inStockOnly
              ? 'bg-slate-900 dark:bg-slate-100'
              : 'bg-slate-200 dark:bg-zinc-700'
          )}
        >
          <span
            className={cn(
              'pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out dark:bg-zinc-900',
              filters.inStockOnly ? 'translate-x-4' : 'translate-x-0'
            )}
          />
        </button>
      </div>
    </div>
  );
}

export function ProductFilterSidebar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { filters } = useStore();

  const hasActiveFilters =
    filters.selectedCategory !== 'all' ||
    filters.minRating > 0 ||
    filters.inStockOnly ||
    filters.priceRange[0] > 0 ||
    filters.priceRange[1] < 1000;

  return (
    <>
      {/* Mobile trigger */}
      <div className="lg:hidden">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setMobileOpen(true)}
          className="gap-2"
        >
          <SlidersHorizontal className="w-4 h-4" />
          Filters
          {hasActiveFilters && (
            <span className="h-4 w-4 flex items-center justify-center rounded-full bg-slate-900 text-white text-[9px] dark:bg-slate-100 dark:text-slate-900">
              !
            </span>
          )}
        </Button>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileOpen(false)}
                className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm dark:bg-black/60"
              />
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ type: 'spring', stiffness: 350, damping: 40 }}
                className="fixed left-0 top-0 bottom-0 z-50 w-72 overflow-y-auto bg-white dark:bg-zinc-900 p-6 shadow-2xl"
              >
                <div className="flex items-center justify-between mb-6">
                  <h2 className="font-semibold text-slate-900 dark:text-slate-100">Filters</h2>
                  <button
                    onClick={() => setMobileOpen(false)}
                    className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800"
                  >
                    <X className="w-5 h-5 text-slate-500" />
                  </button>
                </div>
                <SidebarContent />
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>

      {/* Desktop Sidebar */}
      <div className="hidden lg:block w-52 flex-shrink-0">
        <div className="sticky top-24">
          <SidebarContent />
        </div>
      </div>
    </>
  );
}
