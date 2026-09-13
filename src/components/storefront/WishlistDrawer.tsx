'use client';
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatCurrency } from '../../utils/formatters';
import { Button } from '../ui/Button';

export function WishlistDrawer() {
  const {
    isWishlistOpen,
    setIsWishlistOpen,
    wishlist,
    products,
    toggleWishlist,
    addToCart,
    setIsCartOpen,
  } = useStore();

  const wishlisted = products.filter((p) => wishlist.includes(p.id));

  const handleAddToCart = (productId: string) => {
    const product = products.find((p) => p.id === productId);
    if (!product) return;
    addToCart(product);
    toggleWishlist(productId);
    setIsWishlistOpen(false);
    setIsCartOpen(true);
  };

  return (
    <AnimatePresence>
      {isWishlistOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsWishlistOpen(false)}
            className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm dark:bg-black/60"
          />

          {/* Drawer */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 350, damping: 42 }}
            className="fixed right-0 top-0 bottom-0 z-50 flex flex-col w-full max-w-sm bg-white dark:bg-zinc-900 shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 pt-5 pb-4 border-b border-slate-100 dark:border-zinc-800 flex-shrink-0">
              <div className="flex items-center gap-2">
                <Heart className="w-5 h-5 text-red-400" fill="currentColor" />
                <h2 className="font-semibold text-slate-900 dark:text-slate-100">
                  Wishlist
                  {wishlisted.length > 0 && (
                    <span className="ml-2 text-sm font-normal text-slate-500">
                      ({wishlisted.length} {wishlisted.length === 1 ? 'item' : 'items'})
                    </span>
                  )}
                </h2>
              </div>
              <button
                onClick={() => setIsWishlistOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-zinc-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {wishlisted.length === 0 ? (
              /* Empty state */
              <div className="flex-1 flex flex-col items-center justify-center gap-4 text-center px-8">
                <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-zinc-800 flex items-center justify-center">
                  <Heart className="w-7 h-7 text-slate-300 dark:text-zinc-600" />
                </div>
                <div>
                  <p className="font-medium text-slate-700 dark:text-slate-300">Your wishlist is empty</p>
                  <p className="text-sm text-slate-400 mt-1">
                    Save items you love and come back later.
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsWishlistOpen(false)}
                  className="mt-1"
                >
                  Browse Products
                </Button>
              </div>
            ) : (
              /* Item list */
              <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
                <AnimatePresence initial={false}>
                  {wishlisted.map((product) => (
                    <motion.div
                      key={product.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20, height: 0, marginBottom: 0 }}
                      layout
                      className="flex gap-3 p-3 rounded-xl border border-slate-100 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-800/40"
                    >
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        className="w-16 h-16 rounded-lg object-cover flex-shrink-0 border border-slate-100 dark:border-zinc-700"
                      />
                      <div className="flex-1 min-w-0 flex flex-col gap-1">
                        <p className="text-xs text-slate-400 dark:text-slate-500">{product.category}</p>
                        <p className="text-sm font-medium text-slate-900 dark:text-slate-100 leading-snug line-clamp-1">
                          {product.name}
                        </p>
                        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {formatCurrency(product.price)}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <Button
                            size="sm"
                            disabled={product.stock === 0}
                            onClick={() => handleAddToCart(product.id)}
                            className="h-7 px-2.5 text-xs gap-1.5 flex-1"
                          >
                            <ShoppingBag className="w-3 h-3" />
                            {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                          </Button>
                          <button
                            onClick={() => toggleWishlist(product.id)}
                            className="h-7 w-7 flex items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/30 dark:hover:text-red-400 transition-colors"
                            aria-label="Remove from wishlist"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
