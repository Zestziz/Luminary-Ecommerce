import { NextResponse } from 'next/server';
import { getAllReviews, getProductReviews } from '@/app/actions/reviews';
import { auth } from '@clerk/nextjs/server';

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

  const reviews = await getAllReviews();
  return NextResponse.json(reviews);
}
