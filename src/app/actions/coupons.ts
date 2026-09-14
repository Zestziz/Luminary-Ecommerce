'use server';

import { revalidatePath } from 'next/cache';
import { cache } from 'react';
import { db } from '@/db';
import { coupons } from '@/db/schema';
import { eq, desc } from 'drizzle-orm';

const isDbConfigured = () => !!process.env.DATABASE_URL;

export interface Coupon {
  id: string;
  code: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  announcementMessage: string | null;
  isActive: boolean;
  createdAt: string;
}

export const getCoupons = cache(async function getCoupons(): Promise<Coupon[]> {
  try {
    if (!isDbConfigured()) return [];
    const raw = await db.query.coupons.findMany({
      orderBy: desc(coupons.createdAt),
    });
    return raw.map((c: any) => ({
      id: c.id,
      code: c.code,
      discountType: c.discountType,
      discountValue: c.discountValue,
      announcementMessage: c.announcementMessage,
      isActive: c.isActive,
      createdAt: c.createdAt instanceof Date ? c.createdAt.toISOString() : String(c.createdAt),
    }));
  } catch (error) {
    console.error('Error fetching coupons:', error);
    return [];
  }
});

export const getActiveCoupon = cache(async function getActiveCoupon(): Promise<Coupon | null> {
  try {
    if (!isDbConfigured()) return null;
    const [active] = await db
      .select()
      .from(coupons)
      .where(eq(coupons.isActive, true))
      .orderBy(desc(coupons.createdAt))
      .limit(1);

    if (!active) return null;

    return {
      ...active,
      isActive: active.isActive ?? true,
      discountType: active.discountType as 'percentage' | 'fixed',
      createdAt: active.createdAt.toISOString(),
    };
  } catch (error) {
    console.error('Error fetching active coupon:', error);
    return null;
  }
});

export const validateCouponCode = cache(async function validateCouponCode(code: string): Promise<{ success: boolean; data?: Coupon; error?: string }> {
  try {
    if (!isDbConfigured()) return { success: false, error: 'Database not configured' };
    
    const [coupon] = await db
      .select()
      .from(coupons)
      .where(eq(coupons.code, code.trim()))
      .limit(1);

    if (!coupon) {
      return { success: false, error: 'Invalid coupon code' };
    }

    if (!coupon.isActive) {
      return { success: false, error: 'This coupon is no longer active' };
    }

    return {
      success: true,
      data: {
        ...coupon,
        isActive: coupon.isActive ?? true,
        discountType: coupon.discountType as 'percentage' | 'fixed',
        createdAt: coupon.createdAt.toISOString(),
      }
    };
  } catch (error) {
    console.error('Error validating coupon:', error);
    return { success: false, error: 'Failed to validate coupon' };
  }
});

export async function createCoupon(data: Omit<Coupon, 'id' | 'createdAt'>) {
  try {
    if (!isDbConfigured()) throw new Error('Database not configured');

    const id = `coup_${Date.now()}`;
    
    // Check if code already exists
    const [existing] = await db
      .select()
      .from(coupons)
      .where(eq(coupons.code, data.code))
      .limit(1);

    if (existing) {
      return { success: false, error: 'A coupon with this code already exists' };
    }

    await db.insert(coupons).values({
      id,
      code: data.code,
      discountType: data.discountType,
      discountValue: data.discountValue,
      announcementMessage: data.announcementMessage,
      isActive: data.isActive,
    });

    revalidatePath('/', 'layout');
    revalidatePath('/admin/coupons');
    return { success: true, id };
  } catch (error) {
    console.error('Error creating coupon:', error);
    return { success: false, error: (error as Error).message };
  }
}

export async function updateCoupon(id: string, updates: Partial<Omit<Coupon, 'id' | 'createdAt'>>) {
  try {
    if (!isDbConfigured()) throw new Error('Database not configured');

    // If changing code, make sure it doesn't conflict
    if (updates.code) {
      const [existing] = await db
        .select()
        .from(coupons)
        .where(eq(coupons.code, updates.code))
        .limit(1);

      if (existing && existing.id !== id) {
        return { success: false, error: 'Another coupon with this code already exists' };
      }
    }

    await db.update(coupons).set(updates).where(eq(coupons.id, id));

    revalidatePath('/', 'layout');
    revalidatePath('/admin/coupons');
    return { success: true };
  } catch (error) {
    console.error('Error updating coupon:', error);
    return { success: false, error: (error as Error).message };
  }
}

export async function deleteCoupon(id: string) {
  try {
    if (!isDbConfigured()) throw new Error('Database not configured');

    await db.delete(coupons).where(eq(coupons.id, id));

    revalidatePath('/', 'layout');
    revalidatePath('/admin/coupons');
    return { success: true };
  } catch (error) {
    console.error('Error deleting coupon:', error);
    return { success: false, error: (error as Error).message };
  }
}
