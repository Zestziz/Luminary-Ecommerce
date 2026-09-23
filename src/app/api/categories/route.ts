import { NextResponse } from 'next/server';
import { getCategories, createCategory, deleteCategory } from '@/app/actions/categories';
import { auth } from '@clerk/nextjs/server';

async function verifyAdmin() {
  const { sessionClaims } = await auth();
  const role = (sessionClaims?.metadata as any)?.role ||
               (sessionClaims?.publicMetadata as any)?.role ||
               (sessionClaims as any)?.role;
  return role === 'admin';
}

export async function GET() {
  const categories = await getCategories();
  return NextResponse.json(categories);
}

export async function POST(req: Request) {
  if (!(await verifyAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  const body = await req.json();
  const result = await createCategory(body);
  return NextResponse.json(result);
}

export async function DELETE(req: Request) {
  if (!(await verifyAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  const body = await req.json();
  const result = await deleteCategory(body.id);
  return NextResponse.json(result);
}
