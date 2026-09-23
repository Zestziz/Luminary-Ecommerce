import { NextResponse } from 'next/server';
import { getAllReviews, getProductReviews } from '@/app/actions/reviews';
import { auth, currentUser } from '@clerk/nextjs/server';
import { db } from '@/db';
import { reviews, products } from '@/db/schema';
import { eq } from 'drizzle-orm';

const isDbConfigured = () => !!process.env.DATABASE_URL;

async function verifyAdmin() {
  const { sessionClaims } = await auth();
  const role = (sessionClaims?.metadata as any)?.role ||
               (sessionClaims?.publicMetadata as any)?.role ||
               (sessionClaims as any)?.role;
  return role === 'admin';
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const productId = searchParams.get('productId');

  if (productId) {
    // Anyone can get product reviews
    const reviews = await getProductReviews(productId);
    return NextResponse.json(reviews);
  }

  // Without productId, it's fetching all reviews (needs admin)
  if (!(await verifyAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });

  const all_reviews = await getAllReviews();
  return NextResponse.json(all_reviews);
}

export async function POST(req: Request) {
  try {
    const { userId: authUserId, sessionClaims } = await auth();
    const body = await req.json().catch(() => ({}));
    const { productId, rating, comment, userId: bodyUserId, userName: bodyUserName, userAvatar: bodyUserAvatar } = body;

    const userId = authUserId || bodyUserId;
    if (!userId) {
      return NextResponse.json({ error: 'Please sign in to submit a review.' }, { status: 401 });
    }

    if (!productId || typeof rating !== 'number' || rating < 1 || rating > 5 || !comment) {
      return NextResponse.json({ error: 'Invalid review payload. Product ID, rating (1-5), and comment are required.' }, { status: 400 });
    }

    let userDisplayName = bodyUserName || 'Verified Buyer';
    let userAvatar: string | null = bodyUserAvatar || null;

    if (userDisplayName === 'Verified Buyer') {
      try {
        const user = await currentUser();
        if (user) {
          if (user.firstName || user.lastName) {
            userDisplayName = `${user.firstName || ''} ${user.lastName || ''}`.trim();
          } else if (user.username) {
            userDisplayName = user.username;
          } else if (user.emailAddresses?.[0]?.emailAddress) {
            userDisplayName = user.emailAddresses[0].emailAddress.split('@')[0];
          }
          if (!userAvatar) userAvatar = user.imageUrl || null;
        }
      } catch {
        // Fallback
      }
    }

    if (userDisplayName === 'Verified Buyer' && sessionClaims) {
      if (sessionClaims.firstName || sessionClaims.lastName) {
        userDisplayName = `${sessionClaims.firstName || ''} ${sessionClaims.lastName || ''}`.trim();
      } else if (sessionClaims.fullName) {
        userDisplayName = sessionClaims.fullName as string;
      }
    }

    const id = `rev_${Date.now()}`;
    if (isDbConfigured()) {
      await db.insert(reviews).values({
        id,
        productId,
        userId,
        userName: userDisplayName,
        userAvatar,
        rating,
        comment,
      });

      // Update aggregate rating & review count for the product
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

    return NextResponse.json({
      success: true,
      review: {
        id,
        productId,
        userId,
        userName: userDisplayName,
        userAvatar,
        rating,
        comment,
        adminReply: null,
        adminRepliedAt: null,
        createdAt: new Date().toISOString(),
      },
    }, { status: 201 });
  } catch (error: any) {
    console.error('Error in POST /api/reviews:', error);
    return NextResponse.json({ error: error.message || 'Failed to submit review' }, { status: 500 });
  }
}
