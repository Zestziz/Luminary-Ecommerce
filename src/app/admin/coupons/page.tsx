import React, { Suspense } from 'react';
import { getCoupons } from '@/app/actions/coupons';
import { CouponTable } from '@/components/admin/CouponTable';
import CouponsLoadingSkeleton from './loading';

export const revalidate = 0;

async function CouponsContent() {
  const coupons = await getCoupons();
  return <CouponTable initialCoupons={coupons} />;
}

export default function AdminCouponsPage() {
  return (
    <Suspense fallback={<CouponsLoadingSkeleton />}>
      <CouponsContent />
    </Suspense>
  );
}
