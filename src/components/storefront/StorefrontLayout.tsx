'use client';
import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ShieldCheck, RefreshCw, Truck } from 'lucide-react';
import { Header } from './Header';
import { ProductCatalog } from './ProductCatalog';
import { ProductFilterSidebar } from './ProductFilterSidebar';
import { Button } from '../ui/Button';
import { useStore } from '../../context/StoreContext';

const GUARANTEES = [
  { icon: <Truck className="w-5 h-5" />, title: 'Free Shipping', desc: 'On orders over ৳100' },
  { icon: <RefreshCw className="w-5 h-5" />, title: 'Easy Returns', desc: '30-day return policy' },
  { icon: <ShieldCheck className="w-5 h-5" />, title: 'Secure Checkout', desc: '256-bit SSL encryption' },
];

export function StorefrontLayout() {
  const { setFilters } = useStore();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-zinc-950">
      {/* Announcement Banner */}
      <div className="bg-slate-900 dark:bg-zinc-800 text-white text-center py-2 px-4 text-xs font-medium tracking-wide">
        Free express shipping on orders over ৳100 · Use code <span className="font-bold text-amber-300">LUMINARY10</span> for 10% off
      </div>

      <Header />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-slate-200/80 dark:border-zinc-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-20 flex flex-col items-start gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-2xl"
          >
            <span className="inline-block mb-3 text-xs font-semibold uppercase tracking-widest text-accent-500 bg-accent-50 dark:bg-accent-900/20 dark:text-accent-400 px-3 py-1 rounded-full border border-accent-200 dark:border-accent-800/40">
              New Season Collection
            </span>
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight">
              Designed for the way <em className="not-italic text-accent-500">you</em> live.
            </h1>
            <p className="mt-3 sm:mt-4 text-base sm:text-lg text-slate-500 dark:text-slate-400 leading-relaxed">
              Curated products at the intersection of everyday function and refined aesthetic. Quality without compromise.
            </p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.4 }}
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto"
          >
            <Button
              size="lg"
              className="gap-2 justify-center"
              onClick={() => document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' })}
            >
              Shop Now
              <ArrowRight className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="lg"
              className="justify-center"
              onClick={() => setFilters((p) => ({ ...p, selectedCategory: 'Electronics' }))}
            >
              View Electronics
            </Button>
          </motion.div>

          {/* Guarantees row */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full pt-4 border-t border-slate-200/60 dark:border-zinc-800/60 sm:border-0"
          >
            {GUARANTEES.map((g) => (
              <div key={g.title} className="flex items-center gap-3 text-slate-500 dark:text-slate-400 bg-white/50 dark:bg-zinc-900/50 p-3 sm:p-0 rounded-lg sm:rounded-none border sm:border-0 border-slate-200/60 dark:border-zinc-800/60">
                <div className="text-accent-500 p-2 sm:p-0 bg-accent-50 sm:bg-transparent dark:bg-accent-950/40 sm:dark:bg-transparent rounded-lg">{g.icon}</div>
                <div>
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">{g.title}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-500">{g.desc}</p>
                </div>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Decorative gradient */}
        <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-accent-50/30 to-transparent dark:from-accent-900/10 pointer-events-none" />
      </section>

      {/* Catalog */}
      <main id="catalog" className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 items-start">
          <ProductFilterSidebar />
          <ProductCatalog />
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900 mt-auto">
        <div className="max-w-7xl mx-auto px-6 py-10 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-500 dark:text-slate-500">
          <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-slate-100">
            <div className="w-5 h-5 rounded-md bg-slate-900 dark:bg-slate-100 flex items-center justify-center">
              <span className="text-white dark:text-slate-900 text-[10px] font-bold">L</span>
            </div>
            Luminary
          </div>
          <p>© {new Date().getFullYear()} Luminary Commerce. Crafted with care.</p>
          <nav className="flex gap-4">
            <a href="#" className="hover:text-slate-900 dark:hover:text-slate-200 transition-colors">Privacy</a>
            <a href="#" className="hover:text-slate-900 dark:hover:text-slate-200 transition-colors">Terms</a>
            <a href="#" className="hover:text-slate-900 dark:hover:text-slate-200 transition-colors">Support</a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
