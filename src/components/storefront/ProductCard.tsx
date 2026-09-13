'use client';
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Star, ShoppingBag, Eye, Package } from 'lucide-react';
import { Product } from '../../types/ecommerce';
import { useStore } from '../../context/StoreContext';
import { formatCurrency } from '../../utils/formatters';
import { cn } from '../../utils/cn';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

interface ProductCardProps {
  product: Product;
  index?: number;
}

export function ProductCard({ product, index = 0 }: ProductCardProps) {
  const { addToCart, toggleWishlist, isWishlisted, setQuickViewProduct } = useStore();
  const [hovered, setHovered] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const wishlisted = isWishlisted(product.id);
  const discount = product.originalPrice
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : null;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (product.stock === 0) return;
    addToCart(product);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1200);
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleWishlist(product.id);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="group relative flex flex-col rounded-xl border border-slate-200/80 bg-white overflow-hidden cursor-pointer dark:border-zinc-800/80 dark:bg-zinc-900 shadow-card hover:shadow-card-hover transition-shadow duration-300"
      onClick={() => setQuickViewProduct(product)}
    >
      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden bg-slate-50 dark:bg-zinc-800">
        <motion.img
          src={product.images[0]}
          alt={product.name}
          animate={{ scale: hovered ? 1.06 : 1 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          className="w-full h-full object-cover"
        />

        {/* Badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {discount && <Badge variant="destructive">-{discount}%</Badge>}
          {product.stock === 0 && <Badge variant="default">Sold Out</Badge>}
          {product.stock > 0 && product.stock <= 8 && (
            <Badge variant="warning">Low Stock</Badge>
          )}
          {product.isFeatured && <Badge variant="purple">Featured</Badge>}
        </div>

        {/* Wishlist */}
        <motion.button
          whileTap={{ scale: 0.85 }}
          onClick={handleWishlist}
          className={cn(
            'absolute top-2 right-2 h-8 w-8 flex items-center justify-center rounded-full bg-white/90 dark:bg-zinc-900/90 shadow-sm backdrop-blur-sm transition-colors z-10',
            wishlisted ? 'text-red-500' : 'text-slate-400 hover:text-red-400'
          )}
        >
          <Heart
            className="w-4 h-4 transition-all"
            fill={wishlisted ? 'currentColor' : 'none'}
          />
        </motion.button>

        {/* Desktop Hover Actions (hidden on touch) */}
        <div className="hidden lg:block">
          <AnimatePresence>
            {hovered && (
              <motion.div
                initial={{ y: 8, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 8, opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="absolute bottom-2 inset-x-2 flex gap-1.5 z-10"
                onClick={(e) => e.stopPropagation()}
              >
                <Button
                  onClick={handleAddToCart}
                  disabled={product.stock === 0}
                  size="sm"
                  className={cn('flex-1 text-xs shadow-md transition-all', addedFeedback && 'bg-emerald-600 hover:bg-emerald-600 dark:bg-emerald-600')}
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  {addedFeedback ? 'Added!' : product.stock === 0 ? 'Sold Out' : 'Quick Add'}
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    setQuickViewProduct(product);
                  }}
                  className="w-8 px-0 shadow-md"
                >
                  <Eye className="w-3.5 h-3.5" />
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Details */}
      <div className="p-3 sm:p-4 flex flex-col gap-1.5 sm:gap-2 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[10px] sm:text-xs text-slate-400 dark:text-slate-500 mb-0.5">{product.category}</p>
            <h3 className="text-sm font-medium text-slate-900 dark:text-slate-100 leading-snug line-clamp-2">
              {product.name}
            </h3>
          </div>
        </div>

        {/* Rating */}
        <div className="flex items-center gap-1">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star
              key={i}
              className={cn(
                'w-2.5 h-2.5 sm:w-3 sm:h-3',
                i < Math.floor(product.rating)
                  ? 'text-amber-400'
                  : 'text-slate-200 dark:text-zinc-700'
              )}
              fill={i < Math.floor(product.rating) ? 'currentColor' : 'none'}
            />
          ))}
          <span className="text-[10px] sm:text-xs text-slate-400 dark:text-slate-500 ml-0.5">
            ({product.reviewCount.toLocaleString()})
          </span>
        </div>

        {/* Price & Mobile Add to Cart */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mt-auto pt-2">
          <div className="flex items-center gap-2">
            <span className="text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100">
              {formatCurrency(product.price)}
            </span>
            {product.originalPrice && (
              <span className="text-[10px] sm:text-xs text-slate-400 line-through">
                {formatCurrency(product.originalPrice)}
              </span>
            )}
          </div>

          <div className="lg:hidden mt-1 sm:mt-0" onClick={(e) => e.stopPropagation()}>
            <Button
              onClick={handleAddToCart}
              disabled={product.stock === 0}
              size="sm"
              className={cn('w-full text-xs h-8 px-2 sm:px-3', addedFeedback && 'bg-emerald-600 hover:bg-emerald-600 dark:bg-emerald-600')}
            >
              <ShoppingBag className="w-3.5 h-3.5 mr-1.5" />
              {addedFeedback ? 'Added!' : product.stock === 0 ? 'Sold Out' : 'Add to Cart'}
            </Button>
          </div>
        </div>

        {/* Stock */}
        {product.stock === 0 ? (
          <div className="flex items-center gap-1 text-[10px] sm:text-xs text-slate-400 mt-1">
            <Package className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            Out of stock
          </div>
        ) : product.stock <= 8 ? (
          <p className="text-[10px] sm:text-xs text-amber-600 dark:text-amber-400 mt-1">
            Only {product.stock} left
          </p>
        ) : null}
      </div>
    </motion.div>
  );
}
