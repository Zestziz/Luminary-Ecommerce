import { NextResponse } from 'next/server';
import { getActiveCoupon } from '@/app/actions/coupons';

export async function GET() {
  try {
    const active = await getActiveCoupon();

    if (!active) {
      return NextResponse.json(null);
    }

    return NextResponse.json({
      code: active.code,
      discount: active.discountValue,
      discountType: active.discountType,
      description: active.announcementMessage || `Save ${active.discountValue}${active.discountType === 'percentage' ? '%' : '৳'} off your order`,
    });
  } catch (error: any) {
    console.error('Error in /api/coupons/active:', error);
    return NextResponse.json(null, { status: 500 });
  }
}
