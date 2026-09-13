'use client';
import React, { Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { CheckCircle2, Package, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useUser } from '@clerk/nextjs';

function SuccessContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { isSignedIn } = useUser();

  const orderId = searchParams.get('orderId') || '';
  const orderNumber = searchParams.get('orderNumber') || orderId;

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-16">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="max-w-md w-full bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-2xl p-8 text-center shadow-xl space-y-6"
      >
        <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/60 flex items-center justify-center mx-auto text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="w-10 h-10" />
        </div>

        <div>
          <span className="text-xs uppercase tracking-widest font-bold text-amber-600 dark:text-amber-400">
            Order Placed (Pending)
          </span>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
            Thank you for your order!
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
            We’ve received your order and are preparing it for shipment. You will pay via Cash on Delivery when it arrives.
          </p>
        </div>

        {orderNumber && (
          <div className="bg-slate-50 dark:bg-zinc-800/60 border border-slate-200/60 dark:border-zinc-700/60 rounded-xl p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">Order Reference</p>
            <p className="text-base font-bold text-slate-900 dark:text-white tracking-wider font-mono mt-0.5">
              {orderNumber}
            </p>
          </div>
        )}

        <div className="flex flex-col gap-3">
          {isSignedIn ? (
            <Button
              className="w-full justify-center gap-2"
              onClick={() => router.push('/orders')}
            >
              <Package className="w-4 h-4" />
              View My Orders
            </Button>
          ) : null}
          <Button
            variant="outline"
            className="w-full justify-center gap-2"
            onClick={() => router.push('/')}
          >
            Continue Shopping
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </motion.div>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-zinc-950">
      <Suspense fallback={<div className="p-8 text-center">Loading confirmation...</div>}>
        <SuccessContent />
      </Suspense>
    </div>
  );
}
