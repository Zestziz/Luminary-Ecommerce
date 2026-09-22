import { NextResponse } from 'next/server';
import { auth, currentUser } from '@clerk/nextjs/server';
import { getUserOrders, submitCheckout } from '@/app/actions/ecommerce';

export async function GET(req: Request) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json(
        { success: false, message: 'Authentication required to view orders.' },
        { status: 401 }
      );
    }

    const user = await currentUser();
    const email = user?.emailAddresses?.[0]?.emailAddress;

    const orders = await getUserOrders(userId, email);

    return NextResponse.json(orders);
  } catch (error: any) {
    console.error('Error in GET /api/orders:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to retrieve orders.' },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    const user = await currentUser();
    const body = await req.json().catch(() => ({}));

    const customerName = body.customerName || user?.fullName || 'Valued Client';
    const customerEmail = body.customerEmail || user?.emailAddresses?.[0]?.emailAddress || 'client@luminary.com';
    const customerPhone = body.customerPhone || '';
    const shippingAddress = body.shippingAddress || '';
    const city = body.city || 'Dhaka';
    const postalCode = body.postalCode;
    const notes = body.notes;
    const couponCode = body.couponCode;
    const items = body.items || [];
    const totalAmount = Number(body.totalAmount) || 0;

    if (!shippingAddress) {
      return NextResponse.json(
        { success: false, message: 'Delivery address is required.' },
        { status: 400 }
      );
    }

    if (!items || items.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Cart items cannot be empty.' },
        { status: 400 }
      );
    }

    const result = await submitCheckout({
      userId: userId || undefined,
      customerName,
      customerEmail,
      customerPhone,
      shippingAddress,
      city,
      postalCode,
      notes,
      couponCode,
      items,
      totalAmount,
    });

    if (!result.success) {
      return NextResponse.json(
        { success: false, message: result.error || 'Failed to place order.' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      orderId: result.orderId,
      orderNumber: result.orderNumber,
      message: 'Order created successfully.',
    });
  } catch (error: any) {
    console.error('Error in POST /api/orders:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Internal server error placing order.' },
      { status: 500 }
    );
  }
}
