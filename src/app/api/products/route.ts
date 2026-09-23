import { NextResponse } from 'next/server';
import { getProducts } from '@/app/actions/ecommerce';

export async function GET() {
  const data = await getProducts();
  return NextResponse.json(data);
}
