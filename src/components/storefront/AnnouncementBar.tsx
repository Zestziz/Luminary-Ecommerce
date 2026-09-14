'use client';

import React, { useState } from 'react';
import { X } from 'lucide-react';
import type { Coupon } from '@/app/actions/coupons';

interface AnnouncementBarProps {
  coupon: Coupon | null;
}

export function AnnouncementBar({ coupon }: AnnouncementBarProps) {
  const [dismissed, setDismissed] = useState(false);

  // Return null if no coupon, coupon is inactive, or has been dismissed
  if (!coupon || !coupon.isActive || dismissed) {
    return null;
  }

  const discountDisplay =
    coupon.discountType === 'percentage'
      ? `${coupon.discountValue}% off`
      : `৳${coupon.discountValue} off`;

  const displayMessage = coupon.announcementMessage || `Use code <${coupon.code}> for ${discountDisplay} your order!`;

  const parts = displayMessage.split(`<${coupon.code}>`);
  const hasCodeInMessage = parts.length > 1;

  return (
    <div className="relative bg-slate-900 dark:bg-zinc-800 text-white text-center py-2 px-10 text-xs font-medium tracking-wide">
      {hasCodeInMessage ? (
        <>
          {parts[0]}
          <span className="font-bold text-amber-300 mx-1">{coupon.code}</span>
          {parts[1]}
        </>
      ) : (
        <>
          {displayMessage}&nbsp;
          <span className="font-bold text-amber-300">{coupon.code}</span>
        </>
      )}
      <button
        onClick={() => setDismissed(true)}
        aria-label="Dismiss announcement"
        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
