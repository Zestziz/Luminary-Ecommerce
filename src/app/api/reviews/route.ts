import { NextResponse } from 'next/server';
import { getAllReviews } from '@/app/actions/reviews';
import { auth } from '@clerk/nextjs/server';

async function verifyAdmin() {
  const { sessionClaims } = await auth();
  const role = (sessionClaims?.metadata as any)?.role ||
               (sessionClaims?.publicMetadata as any)?.role ||
               (sessionClaims as any)?.role;
  return role === 'admin';
}

export async function GET() {
  if (!(await verifyAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  const reviews = await getAllReviews();
  return NextResponse.json(reviews);
}
