import { NextResponse } from 'next/server';
import { updateProduct, deleteProduct, getProductById } from '@/app/actions/ecommerce';
import { auth } from '@clerk/nextjs/server';

async function verifyAdmin() {
  const { sessionClaims } = await auth();
  const role = (sessionClaims?.metadata as any)?.role ||
               (sessionClaims?.publicMetadata as any)?.role ||
               (sessionClaims as any)?.role;
  return role === 'admin';
}

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const product = await getProductById(resolvedParams.id);
  if (!product) return NextResponse.json({ error: 'Product not found' }, { status: 404 });
  return NextResponse.json(product);
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await verifyAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });

  try {
    const resolvedParams = await params;
    const body = await req.json();

    const updates: any = {};
    if (body.name || body.title) updates.name = body.name || body.title;
    if (body.sku) updates.sku = body.sku;
    if (body.category) updates.category = body.category;
    if (body.price !== undefined) updates.price = Number(body.price);
    if (body.originalPrice !== undefined) updates.originalPrice = Number(body.originalPrice);
    if (body.stock !== undefined) updates.stock = Number(body.stock);
    if (body.description !== undefined) updates.description = body.description;
    if (body.images) updates.images = Array.isArray(body.images) ? body.images : [body.images];
    else if (body.image) updates.images = [body.image];
    if (body.tags) updates.tags = body.tags;
    if (body.isFeatured !== undefined) updates.isFeatured = body.isFeatured;

    const result = await updateProduct(resolvedParams.id, updates);
    return NextResponse.json(result);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await verifyAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });

  try {
    const resolvedParams = await params;
    const result = await deleteProduct(resolvedParams.id);
    return NextResponse.json(result);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
