'use server';

import { revalidatePath } from 'next/cache';
import { cache } from 'react';
import { db } from '@/db';
import { reviews, products } from '@/db/schema';
import { eq, desc } from 'drizzle-orm';
import { auth } from '@clerk/nextjs/server';
import { Review } from '@/types/ecommerce';

const isDbConfigured = () => !!process.env.DATABASE_URL;

export const getAllReviews = cache(async function getAllReviews(): Promise<Review[]> {
  try {
    if (!isDbConfigured()) return [];
    const raw = await db.query.reviews.findMany({
      orderBy: desc(reviews.createdAt),
    });
    return raw.map((r) => ({
      id: r.id,
      productId: r.productId,
      userId: r.userId,
      userName: r.userName,
      userAvatar: r.userAvatar,
      rating: r.rating,
      comment: r.comment,
      createdAt: r.createdAt instanceof Date ? r.createdAt.toISOString() : String(r.createdAt),
    }));
  } catch (error) {
    console.error('Error fetching all reviews:', error);
    return [];
  }
});

export const getProductReviews = cache(async function getProductReviews(productId: string): Promise<Review[]> {
  try {
    if (!isDbConfigured()) return [];
    const raw = await db.query.reviews.findMany({
      where: eq(reviews.productId, productId),
      orderBy: desc(reviews.createdAt),
    });
    return raw.map((r) => ({
      id: r.id,
      productId: r.productId,
      userId: r.userId,
      userName: r.userName,
      userAvatar: r.userAvatar,
      rating: r.rating,
      comment: r.comment,
      createdAt: r.createdAt instanceof Date ? r.createdAt.toISOString() : String(r.createdAt),
    }));
  } catch (error) {
    console.error('Error fetching product reviews:', error);
    return [];
  }
});

export async function submitReview(data: {
  productId: string;
  rating: number;
  comment: string;
}) {
  const { userId, sessionClaims } = await auth();

  if (!userId) {
    return { success: false, error: 'Please sign in to submit a review.' };
  }

  try {
    if (data.rating < 1 || data.rating > 5) {
      return { success: false, error: 'Rating must be between 1 and 5.' };
    }

    const id = `rev_${Date.now()}`;
    let userDisplayName = 'Customer';
    if (sessionClaims?.firstName || sessionClaims?.lastName) {
      userDisplayName = `${sessionClaims.firstName || ''} ${sessionClaims.lastName || ''}`.trim();
    } else if (sessionClaims?.fullName) {
      userDisplayName = sessionClaims.fullName as string;
    }

    if (isDbConfigured()) {
      await db.insert(reviews).values({
        id,
        productId: data.productId,
        userId,
        userName: userDisplayName,
        rating: data.rating,
        comment: data.comment,
      });

      // Update aggregate rating & review count for the product
      const productReviews = await db.query.reviews.findMany({
        where: eq(reviews.productId, data.productId),
      });
      const count = productReviews.length;
      const avg = count > 0
        ? (productReviews.reduce((sum, r) => sum + r.rating, 0) / count).toFixed(1)
        : '0.0';

      await db
        .update(products)
        .set({
          rating: avg,
          reviewCount: count,
        })
        .where(eq(products.id, data.productId));
    }

    revalidatePath('/');
    revalidatePath(`/products/${data.productId}`);
    revalidatePath('/admin/reviews');
    revalidatePath('/admin/inventory');
    return {
      success: true,
      review: {
        id,
        productId: data.productId,
        userId,
        userName: userDisplayName,
        rating: data.rating,
        comment: data.comment,
        createdAt: new Date().toISOString(),
      },
    };
  } catch (error) {
    console.error('Error submitting review:', error);
    return { success: false, error: (error as Error).message || 'Failed to submit review' };
  }
}

export async function deleteReview(reviewId: string, productId: string) {
  const { userId } = await auth();

  if (!userId) return { success: false, error: 'Unauthorized' };

  try {
    if (isDbConfigured()) {
      await db.delete(reviews).where(eq(reviews.id, reviewId));

      // Re-calculate aggregate rating & review count
      const productReviews = await db.query.reviews.findMany({
        where: eq(reviews.productId, productId),
      });
      const count = productReviews.length;
      const avg = count > 0
        ? (productReviews.reduce((sum, r) => sum + r.rating, 0) / count).toFixed(1)
        : '0.0';

      await db
        .update(products)
        .set({
          rating: avg,
          reviewCount: count,
        })
        .where(eq(products.id, productId));
    }

    revalidatePath('/');
    revalidatePath(`/products/${productId}`);
    revalidatePath('/admin/reviews');
    revalidatePath('/admin/inventory');
    return { success: true };
  } catch (error) {
    console.error('Error deleting review:', error);
    return { success: false, error: 'Failed to delete review' };
  }
}
