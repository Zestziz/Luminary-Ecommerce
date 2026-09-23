import { NextResponse } from 'next/server';
import { getProducts, addProduct } from '@/app/actions/ecommerce';
import { auth } from '@clerk/nextjs/server';

async function verifyAdmin() {
  const { sessionClaims } = await auth();
  const role = (sessionClaims?.metadata as any)?.role ||
               (sessionClaims?.publicMetadata as any)?.role ||
               (sessionClaims as any)?.role;
  return role === 'admin';
}

export async function GET() {
  const data = await getProducts();
  return NextResponse.json(data);
}

export async function POST(req: Request) {
  if (!(await verifyAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });

  try {
    const body = await req.json();
    const result = await addProduct({
      name: body.name || body.title,
      sku: body.sku || `SKU-${Date.now()}`,
      category: body.category || 'Uncategorized',
      price: Number(body.price),
      originalPrice: body.originalPrice ? Number(body.originalPrice) : undefined,
      rating: body.rating ? Number(body.rating) : 5,
      reviewCount: body.reviewCount ? Number(body.reviewCount) : 0,
      stock: Number(body.stock || 0),
      description: body.description || '',
      images: Array.isArray(body.images) ? body.images : (body.image ? [body.image] : []),
      tags: body.tags || [],
      isFeatured: body.isFeatured || false,
    });
    return NextResponse.json(result);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
