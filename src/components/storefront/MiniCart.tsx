'use client';
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Minus, ShoppingBag, Tag, ChevronRight, Check } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useStore } from '../../context/StoreContext';
import { formatCurrency } from '../../utils/formatters';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

const FREE_SHIPPING_THRESHOLD = 100;

export function MiniCart() {
  const router = useRouter();
  const { cart, isCartOpen, setIsCartOpen, removeFromCart, updateQuantity, appliedCoupon, applyCoupon, removeCoupon } = useStore();
  const [promo, setPromo] = useState('');
  const [promoError, setPromoError] = useState('');
  const [applyingPromo, setApplyingPromo] = useState(false);

  const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  let discountAmount = 0;
  if (appliedCoupon) {
    if (appliedCoupon.discountType === 'percentage') {
      discountAmount = (subtotal * appliedCoupon.discountValue) / 100;
    } else {
      discountAmount = appliedCoupon.discountValue;
    }
    discountAmount = Math.min(discountAmount, subtotal);
  }

  const discountedSubtotal = Math.max(0, subtotal - discountAmount);
  const shipping = discountedSubtotal >= FREE_SHIPPING_THRESHOLD ? 0 : 7.99;
  const total = discountedSubtotal + shipping;
  const shippingProgress = Math.min((discountedSubtotal / FREE_SHIPPING_THRESHOLD) * 100, 100);

  const handleApplyPromo = async () => {
    if (!promo.trim()) return;
    setApplyingPromo(true);
    setPromoError('');
    const res = await applyCoupon(promo.trim().toUpperCase());
    if (!res.success) {
      setPromoError(res.error || 'Invalid promo code');
    } else {
      setPromo('');
    }
    setApplyingPromo(false);
  };

  const handleCheckout = () => {
    setIsCartOpen(false);
    router.push('/checkout');
  };

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsCartOpen(false)}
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
                <ShoppingBag className="w-5 h-5 text-slate-700 dark:text-slate-300" />
                <h2 className="font-semibold text-slate-900 dark:text-slate-100">
                  Your Cart
                  {cart.length > 0 && (
                    <span className="ml-2 text-sm font-normal text-slate-500">
                      ({cart.reduce((s, i) => s + i.quantity, 0)} items)
                    </span>
                  )}
                </h2>
              </div>
              <button
                onClick={() => setIsCartOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-zinc-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {cart.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center gap-3 text-center px-8">
                <ShoppingBag className="w-12 h-12 text-slate-200 dark:text-zinc-700" />
                <div>
                  <p className="font-medium text-slate-700 dark:text-slate-300">Your cart is empty</p>
                  <p className="text-sm text-slate-400 mt-1">Add some products to get started.</p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsCartOpen(false)}
                  className="mt-2"
                >
                  Continue Shopping
                </Button>
              </div>
            ) : (
              <>
                {/* Free shipping progress */}
                <div className="px-5 py-3 bg-slate-50 dark:bg-zinc-800/50 border-b border-slate-100 dark:border-zinc-800 flex-shrink-0">
                  {subtotal >= FREE_SHIPPING_THRESHOLD ? (
                    <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" />
                      You qualify for free shipping!
                    </p>
                  ) : (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Add <strong>{formatCurrency(FREE_SHIPPING_THRESHOLD - subtotal)}</strong> more for free shipping
                    </p>
                  )}
                  <div className="mt-1.5 h-1 rounded-full bg-slate-200 dark:bg-zinc-700 overflow-hidden">
                    <motion.div
                      animate={{ width: `${shippingProgress}%` }}
                      transition={{ duration: 0.4 }}
                      className="h-full bg-emerald-500 rounded-full"
                    />
                  </div>
                </div>

                {/* Items */}
                <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
                  <AnimatePresence initial={false}>
                    {cart.map((item) => (
                      <motion.div
                        key={item.product.id}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20, height: 0, marginBottom: 0 }}
                        layout
                        className="flex gap-3"
                      >
                        <img
                          src={item.product.images[0]}
                          alt={item.product.name}
                          className="w-16 h-16 rounded-lg object-cover flex-shrink-0 border border-slate-100 dark:border-zinc-800"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-slate-900 dark:text-slate-100 leading-snug line-clamp-1">
                            {item.product.name}
                          </p>
                          <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                            {formatCurrency(item.product.price)}
                          </p>

                          <div className="flex items-center justify-between mt-2">
                            <div className="flex items-center gap-1 border border-slate-200 dark:border-zinc-700 rounded-lg overflow-hidden">
                              <button
                                onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                                className="p-1 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors text-slate-500"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="w-7 text-center text-sm font-medium text-slate-900 dark:text-slate-100">
                                {item.quantity}
                              </span>
                              <button
                                onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                                className="p-1 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors text-slate-500"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>

                            <div className="flex items-center gap-2">
                              <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                                {formatCurrency(item.product.price * item.quantity)}
                              </span>
                              <button
                                onClick={() => removeFromCart(item.product.id)}
                                className="p-1 rounded text-slate-300 hover:text-red-400 dark:text-zinc-600 dark:hover:text-red-400 transition-colors"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>

                {/* Footer */}
                <div className="flex-shrink-0 border-t border-slate-100 dark:border-zinc-800 px-5 py-4 space-y-4">
                  {/* Promo code */}
                  {appliedCoupon ? (
                    <div className="flex items-center justify-between p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/40 text-emerald-800 dark:text-emerald-300 text-xs">
                      <div className="flex items-center gap-2">
                        <Tag className="w-3.5 h-3.5" />
                        <span className="font-semibold">{appliedCoupon.code}</span>
                        <span>
                          ({appliedCoupon.discountType === 'percentage' ? `${appliedCoupon.discountValue}%` : `৳${appliedCoupon.discountValue}`} off)
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={removeCoupon}
                        className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <Input
                        value={promo}
                        onChange={(e) => {
                          setPromo(e.target.value);
                          setPromoError('');
                        }}
                        placeholder="Promo code"
                        leftIcon={<Tag className="w-3.5 h-3.5" />}
                        error={promoError}
                        className="text-sm h-9"
                      />
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={handleApplyPromo}
                        disabled={applyingPromo}
                        className="flex-shrink-0"
                      >
                        Apply
                      </Button>
                    </div>
                  )}

                  {/* Totals */}
                  <div className="space-y-1.5 text-sm">
                    <div className="flex justify-between text-slate-600 dark:text-slate-400">
                      <span>Subtotal</span>
                      <span>{formatCurrency(subtotal)}</span>
                    </div>
                    {discountAmount > 0 && (
                      <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                        <span>Discount ({appliedCoupon?.code})</span>
                        <span>-{formatCurrency(discountAmount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-slate-600 dark:text-slate-400">
                      <span>Shipping</span>
                      <span>{shipping === 0 ? 'Free' : formatCurrency(shipping)}</span>
                    </div>
                    <div className="flex justify-between font-semibold text-slate-900 dark:text-slate-100 pt-2 border-t border-slate-100 dark:border-zinc-800">
                      <span>Total</span>
                      <span>{formatCurrency(total)}</span>
                    </div>
                  </div>

                  <Button
                    className="w-full gap-2"
                    onClick={handleCheckout}
                  >
                    Checkout
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
