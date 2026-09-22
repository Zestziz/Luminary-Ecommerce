import { NextResponse } from 'next/server';
import { db } from '@/db';
import { coupons } from '@/db/schema';
import { eq, sql } from 'drizzle-orm';

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const rawCode = body.code || body.couponCode || '';
    const subtotal = Number(body.subtotal) || Number(body.amount) || 0;

    if (!rawCode || typeof rawCode !== 'string') {
      return NextResponse.json(
        { success: false, message: 'Please provide a valid coupon code.' },
        { status: 400 }
      );
    }

    const code = rawCode.trim();

    if (!process.env.DATABASE_URL) {
      // Mock fallback if DB is not configured
      if (code.toUpperCase() === 'APPDEMO' || code.toUpperCase() === 'WELCOME10') {
        const discountValue = 10;
        const discountAmount = Math.round((subtotal * discountValue) / 100);
        return NextResponse.json({
          success: true,
          coupon: {
            id: 'mock_appdemo',
            code: code.toUpperCase(),
            discountType: 'percentage',
            discountValue,
            discountAmount,
            description: 'Exclusive 10% privilege discount',
          },
        });
      }
      return NextResponse.json(
        { success: false, message: 'Invalid or expired promotional code.' },
        { status: 404 }
      );
    }

    // Case-insensitive database query
    const [coupon] = await db
      .select()
      .from(coupons)
      .where(sql`LOWER(${coupons.code}) = LOWER(${code})`)
      .limit(1);

    if (!coupon) {
      return NextResponse.json(
        { success: false, message: 'Invalid promotional code.' },
        { status: 404 }
      );
    }

    if (!coupon.isActive) {
      return NextResponse.json(
        { success: false, message: 'This promotional code is no longer active.' },
        { status: 400 }
      );
    }

    let discountAmount = 0;
    if (coupon.discountType === 'percentage') {
      discountAmount = Math.round((subtotal * coupon.discountValue) / 100);
    } else {
      discountAmount = Math.min(subtotal > 0 ? subtotal : coupon.discountValue, coupon.discountValue);
    }

    return NextResponse.json({
      success: true,
      coupon: {
        id: coupon.id,
        code: coupon.code,
        discountType: coupon.discountType as 'percentage' | 'fixed',
        discountValue: coupon.discountValue,
        discountAmount,
        description: coupon.announcementMessage || `${coupon.discountValue}${coupon.discountType === 'percentage' ? '%' : '৳'} privilege discount`,
      },
    });
  } catch (error: any) {
    console.error('Error in /api/coupons/validate:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Internal server error validating coupon.' },
      { status: 500 }
    );
  }
}
