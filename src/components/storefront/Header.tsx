'use client';
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  ShoppingBag,
  Heart,
  Sun,
  Moon,
  LayoutDashboard,
  X,
  User,
  Package,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { Button } from '../ui/Button';
import { cn } from '../../utils/cn';
import Link from 'next/link';
import {
  SignInButton,
  Show,
  UserButton,
  useUser,
} from '@clerk/nextjs';

export function Header() {
  const { user, isSignedIn } = useUser();
  const isAdmin = isSignedIn && user?.publicMetadata?.role === 'admin';

  const {
    cart,
    wishlist,
    theme,
    setTheme,
    setIsCartOpen,
    isCartOpen,
    isWishlistOpen,
    setIsWishlistOpen,
    filters,
    setFilters,
    orders,
    categories,
    isLoading,
  } = useStore();
  const [searchActive, setSearchActive] = useState(false);
  const [cartBounce, setCartBounce] = useState(false);
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const pendingOrders = orders.filter((o) => o.status === 'Pending').length;

  const triggerCartOpen = () => {
    setIsCartOpen(!isCartOpen);
    if (!isCartOpen && totalItems > 0) {
      setCartBounce(true);
      setTimeout(() => setCartBounce(false), 600);
    }
  };

  const handleSearch = (q: string) => {
    setFilters((prev) => ({ ...prev, searchQuery: q }));
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 bg-white/90 backdrop-blur-xl dark:border-zinc-800/80 dark:bg-zinc-950/90">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-2 sm:gap-4">
          {/* Brand */}
          <Link href="/" prefetch={true} className="flex-shrink-0 flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-slate-900 dark:bg-slate-100 flex items-center justify-center">
              <ShoppingBag className="w-4 h-4 text-white dark:text-slate-900" />
            </div>
            <span className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
              Luminary
            </span>
          </Link>

          {/* Category Nav (Desktop) */}
          <nav className="hidden lg:flex items-center gap-1">
            <button
              onClick={() => setFilters((p) => ({ ...p, selectedCategory: 'all' }))}
              className={cn(
                'px-3 py-1.5 text-sm font-medium rounded-md transition-colors',
                filters.selectedCategory === 'all'
                  ? 'bg-slate-100 text-slate-900 dark:bg-zinc-800 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              )}
            >
              All
            </button>
            {categories === null ? (
              <div className="flex items-center gap-1.5 ml-1">
                <div className="w-16 h-7 bg-slate-100 dark:bg-zinc-800 rounded-md animate-pulse" />
                <div className="w-16 h-7 bg-slate-100 dark:bg-zinc-800 rounded-md animate-pulse" />
                <div className="w-20 h-7 bg-slate-100 dark:bg-zinc-800 rounded-md animate-pulse" />
              </div>
            ) : (
              categories.slice(0, 4).map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setFilters((p) => ({ ...p, selectedCategory: cat.name }))}
                  className={cn(
                    'px-3 py-1.5 text-sm font-medium rounded-md transition-colors',
                    filters.selectedCategory.toLowerCase() === cat.name.toLowerCase()
                      ? 'bg-slate-100 text-slate-900 dark:bg-zinc-800 dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  )}
                >
                  {cat.name}
                </button>
              ))
            )}
          </nav>

          {/* Search + Actions */}
          <div className="flex items-center gap-1 sm:gap-2">
            {/* Search bar (Desktop) */}
            <div className="hidden sm:flex items-center">
              <AnimatePresence>
                {searchActive ? (
                  <motion.div
                    initial={{ width: 0, opacity: 0 }}
                    animate={{ width: 240, opacity: 1 }}
                    exit={{ width: 0, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                    className="relative overflow-hidden"
                  >
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                    <input
                      autoFocus
                      value={filters.searchQuery}
                      onChange={(e) => handleSearch(e.target.value)}
                      placeholder="Search products…"
                      className="h-9 w-60 rounded-lg border border-slate-200 bg-slate-50 pl-8 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-slate-100"
                    />
                    {filters.searchQuery ? (
                      <button
                        onClick={() => handleSearch('')}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <button
                        onClick={() => setSearchActive(false)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </motion.div>
                ) : (
                  <button
                    onClick={() => setSearchActive(true)}
                    aria-label="Search products"
                    className="h-9 w-9 flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-zinc-800 dark:hover:text-white transition-colors"
                  >
                    <Search className="w-4.5 h-4.5" />
                  </button>
                )}
              </AnimatePresence>
            </div>

            {/* Search toggle (Mobile only) */}
            <button
              onClick={() => setSearchActive(!searchActive)}
              aria-label="Search"
              className="sm:hidden h-9 w-9 flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-zinc-800 dark:hover:text-white transition-colors"
            >
              {searchActive ? <X className="w-4.5 h-4.5" /> : <Search className="w-4.5 h-4.5" />}
            </button>

            {/* Theme toggle */}
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              aria-label="Toggle theme"
              className="h-9 w-9 flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-zinc-800 dark:hover:text-white transition-colors"
            >
              {theme === 'dark' ? (
                <Sun className="w-4.5 h-4.5" />
              ) : (
                <Moon className="w-4.5 h-4.5" />
              )}
            </button>

            {/* Wishlist */}
            <button
              onClick={() => setIsWishlistOpen(!isWishlistOpen)}
              aria-label="Toggle wishlist"
              className="h-9 w-9 relative flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-zinc-800 dark:hover:text-white transition-colors"
            >
              <Heart className="w-4.5 h-4.5" />
              {wishlist.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 h-4 w-4 flex items-center justify-center rounded-full bg-slate-900 text-white text-[9px] font-bold dark:bg-slate-100 dark:text-slate-900">
                  {wishlist.length}
                </span>
              )}
            </button>

            {/* Cart */}
            <button
              onClick={triggerCartOpen}
              aria-label="Open cart"
              className="h-9 w-9 relative flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-zinc-800 dark:hover:text-white transition-colors"
            >
              <ShoppingBag className="w-4.5 h-4.5" />
              <AnimatePresence>
                {totalItems > 0 && (
                  <motion.span
                    key={totalItems}
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: cartBounce ? [1, 1.4, 1] : 1, opacity: 1 }}
                    exit={{ scale: 0.5, opacity: 0 }}
                    transition={
                      cartBounce
                        ? { duration: 0.4, ease: 'easeInOut' }
                        : { type: 'spring', stiffness: 400, damping: 20 }
                    }
                    className="absolute -top-0.5 -right-0.5 h-4 w-4 flex items-center justify-center rounded-full bg-accent-500 text-white text-[9px] font-bold"
                  >
                    {totalItems}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>

            {/* My Orders Button (Desktop) */}
            {isSignedIn && (
              <Link href="/orders" prefetch={true} passHref>
                <Button variant="ghost" size="sm" className="hidden sm:flex gap-1.5 text-xs">
                  <Package className="w-3.5 h-3.5" />
                  My Orders
                </Button>
              </Link>
            )}

            {/* Admin Switcher (Desktop) */}
            {isAdmin && (
              <Link href="/admin" prefetch={true} passHref>
                <Button
                  variant="outline"
                  size="sm"
                  className="hidden sm:flex gap-1.5 text-xs"
                >
                  <LayoutDashboard className="w-3.5 h-3.5" />
                  Admin
                  {pendingOrders > 0 && (
                    <span className="h-4 px-1 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200 text-[10px] font-bold">
                      {pendingOrders}
                    </span>
                  )}
                </Button>
              </Link>
            )}

            {/* Clerk User Management / Sign In Action Bar Button */}
            <div className="flex items-center ml-1 sm:ml-2">
              <Show when="signed-out">
                <SignInButton mode="modal">
                  <Button variant="ghost" size="sm" className="hidden sm:inline-flex text-xs h-9">
                    Sign In
                  </Button>
                </SignInButton>
                <SignInButton mode="modal">
                  <button
                    className="sm:hidden h-9 w-9 flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-zinc-800 dark:hover:text-white transition-colors"
                    aria-label="Sign In"
                  >
                    <User className="w-4.5 h-4.5" />
                  </button>
                </SignInButton>
              </Show>
              <Show when="signed-in">
                <UserButton>
                  <UserButton.MenuItems>
                    <UserButton.Link
                      label="My Orders"
                      labelIcon={<Package className="w-4 h-4" />}
                      href="/orders"
                    />
                  </UserButton.MenuItems>
                </UserButton>
              </Show>
            </div>

            {/* Mobile Admin Icon Button */}
            {isAdmin && (
              <Link href="/admin" prefetch={true} passHref>
                <button
                  aria-label="Admin panel"
                  className="sm:hidden h-9 w-9 relative flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-zinc-800 dark:hover:text-white transition-colors"
                >
                  <LayoutDashboard className="w-4.5 h-4.5" />
                  {pendingOrders > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-amber-500 ring-2 ring-white dark:ring-zinc-950" />
                  )}
                </button>
              </Link>
            )}
          </div>
        </div>

        {/* Mobile Search Overlay Bar */}
        <AnimatePresence>
          {searchActive && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="sm:hidden pb-3 overflow-hidden"
            >
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                <input
                  autoFocus
                  value={filters.searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                  placeholder="Search products, brands, tags…"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-9 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-slate-100"
                />
                {filters.searchQuery && (
                  <button
                    onClick={() => handleSearch('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}

