import { NextResponse } from 'next/server';
import { updateCoupon, deleteCoupon } from '@/app/actions/coupons';
import { auth } from '@clerk/nextjs/server';

async function verifyAdmin() {
  const { sessionClaims } = await auth();
  const role = (sessionClaims?.metadata as any)?.role ||
               (sessionClaims?.publicMetadata as any)?.role ||
               (sessionClaims as any)?.role;
  return role === 'admin';
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await verifyAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  const { id } = await params;
  const body = await req.json();
  const result = await updateCoupon(id, body);
  return NextResponse.json(result);
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await verifyAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  const { id } = await params;
  const result = await deleteCoupon(id);
  return NextResponse.json(result);
}
