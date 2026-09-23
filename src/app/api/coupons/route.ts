import { NextResponse } from 'next/server';
import { getCoupons, createCoupon, updateCoupon } from '@/app/actions/coupons';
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
  const data = await getCoupons();
  return NextResponse.json(data);
}

export async function POST(req: Request) {
  if (!(await verifyAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  const body = await req.json();
  const result = await createCoupon(body);
  return NextResponse.json(result);
}

export async function PATCH(req: Request) {
  if (!(await verifyAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  const body = await req.json();
  const { id, ...updates } = body;
  if (!id) return NextResponse.json({ error: 'Missing coupon id' }, { status: 400 });
  const result = await updateCoupon(id, updates);
  return NextResponse.json(result);
}
