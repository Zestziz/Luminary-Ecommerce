import { NextResponse } from 'next/server';
import { deleteCategory } from '@/app/actions/categories';
import { auth } from '@clerk/nextjs/server';

async function verifyAdmin() {
  const { sessionClaims } = await auth();
  const role = (sessionClaims?.metadata as any)?.role ||
               (sessionClaims?.publicMetadata as any)?.role ||
               (sessionClaims as any)?.role;
  return role === 'admin';
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await verifyAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });

  const resolvedParams = await params;
  if (!resolvedParams.id) return NextResponse.json({ error: 'Missing ID' }, { status: 400 });

  const result = await deleteCategory(resolvedParams.id);
  return NextResponse.json(result);
}
