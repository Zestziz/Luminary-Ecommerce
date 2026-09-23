import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { db } from '@/db';
import { orders } from '@/db/schema';
import { eq, and } from 'drizzle-orm';
import { MOCK_ORDERS } from '@/data/mockData';
import { deleteCustomerOrderHistory } from '@/app/actions/orders';
import { updateOrderStatus } from '@/app/actions/ecommerce';

const isDbConfigured = () => !!process.env.DATABASE_URL;

async function verifyAdmin() {
  const { sessionClaims } = await auth();
  const role = (sessionClaims?.metadata as any)?.role ||
               (sessionClaims?.publicMetadata as any)?.role ||
               (sessionClaims as any)?.role;
  return role === 'admin';
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json(
        { success: false, message: 'Authentication required.' },
        { status: 401 }
      );
    }

    const result = await deleteCustomerOrderHistory([id]);
    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 500 });
    }

    return NextResponse.json({ success: true, message: `Order ${id} removed from history.` });
  } catch (error: any) {
    console.error(`Error in DELETE /api/orders/${id}:`, error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete order from history.' },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json(
        { success: false, message: 'Authentication required.' },
        { status: 401 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const newStatus = body.status;

    if (!newStatus) {
      return NextResponse.json({ success: false, message: 'Status is required.' }, { status: 400 });
    }

    const isAdmin = await verifyAdmin();

    if (isAdmin) {
      const result = await updateOrderStatus(id, newStatus);
      if (!result.success) {
        return NextResponse.json({ success: false, error: result.error }, { status: 500 });
      }
      return NextResponse.json({ success: true, message: `Order status updated to ${newStatus}.` });
    }

    if (!isDbConfigured()) {
      return NextResponse.json({ success: true, message: 'Mock order cancelled.' });
    }

    // Regular users: Only allow cancelling if order is Pending or Confirmed
    if (newStatus !== 'Cancelled') {
      return NextResponse.json({ success: false, message: 'Unauthorized status change.' }, { status: 403 });
    }

    const [order] = await db
      .select({ status: orders.status })
      .from(orders)
      .where(and(eq(orders.id, id), eq(orders.userId, userId)))
      .limit(1);

    if (!order) {
      return NextResponse.json({ success: false, message: 'Order not found.' }, { status: 404 });
    }

    if (order.status !== 'Pending' && order.status !== 'Confirmed') {
      return NextResponse.json(
        { success: false, message: 'Only Pending or Confirmed orders can be cancelled.' },
        { status: 400 }
      );
    }

    await db.update(orders)
      .set({ status: 'Cancelled' })
      .where(and(eq(orders.id, id), eq(orders.userId, userId)));

    return NextResponse.json({ success: true, message: 'Order marked as Cancelled.' });
  } catch (error: any) {
    console.error(`Error in PATCH /api/orders/${id}:`, error);
    return NextResponse.json({ success: false, error: 'Failed to update order status.' }, { status: 500 });
  }
}

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ success: false, message: 'Authentication required.' }, { status: 401 });
    }

    if (!isDbConfigured()) {
      const mockOrder = MOCK_ORDERS.find(o => o.id === id);
      return NextResponse.json(mockOrder || null);
    }

    const order = await db.query.orders.findFirst({
      where: and(eq(orders.id, id), eq(orders.userId, userId)),
      with: {
        items: {
          with: {
            product: true,
          },
        },
      },
    });

    if (!order) {
      return NextResponse.json({ success: false, message: 'Order not found.' }, { status: 404 });
    }

    const parsedTotal = parseFloat(order.totalAmount || '0') || 0;
    const computedSubtotal = (order.items || []).reduce((acc, item) => acc + (parseFloat(item.priceAtTime || '0') * item.quantity), 0);
    const grandTotal = parsedTotal > 0 ? parsedTotal : computedSubtotal;

    const mappedOrder = {
      id: order.id,
      orderNumber: order.orderNumber,
      status: order.status,
      paymentStatus: order.paymentStatus,
      paymentMethod: order.paymentMethod,
      totalAmount: grandTotal,
      total_amount: grandTotal,
      total: grandTotal,
      grandTotal: grandTotal,
      subtotal: computedSubtotal,
      createdAt: order.createdAt.toISOString(),
      shippingAddress: {
        fullName: order.customerName,
        phone: order.customerPhone,
        address: order.shippingAddress,
        city: order.city,
        postalCode: order.postalCode,
        notes: order.notes,
      },
      customer: {
        name: order.customerName,
        email: order.customerEmail,
        phone: order.customerPhone,
      },
      items: (order.items || []).map((item) => ({
        productId: item.productId,
        title: item.product?.name || 'Luxury Item',
        price: parseFloat(item.priceAtTime || '0') || 0,
        quantity: item.quantity,
        image: item.product?.images?.[0] || 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&q=80',
      })),
    };

    return NextResponse.json({ success: true, order: mappedOrder });
  } catch (error: any) {
    console.error(`Error in GET /api/orders/${id}:`, error);
    return NextResponse.json({ success: false, error: 'Failed to retrieve order.' }, { status: 500 });
  }
}
