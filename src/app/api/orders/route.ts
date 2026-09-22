import { NextResponse } from 'next/server';
import { auth, currentUser } from '@clerk/nextjs/server';
import { db } from '@/db';
import { orders, orderItems, products } from '@/db/schema';
import { desc, eq, and, or, inArray } from 'drizzle-orm';
import { MOCK_ORDERS } from '@/data/mockData';
import { clearAllCustomerOrderHistory, deleteCustomerOrderHistory } from '@/app/actions/orders';

const isDbConfigured = () => !!process.env.DATABASE_URL;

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

    if (!isDbConfigured()) {
      return NextResponse.json(MOCK_ORDERS);
    }

    const userConditions = [eq(orders.userId, userId)];
    if (email) userConditions.push(eq(orders.customerEmail, email));

    const rawOrders = await db.query.orders.findMany({
      with: {
        items: {
          with: {
            product: true,
          },
        },
      },
      where: and(or(...userConditions), eq(orders.isCustomerHidden, false)),
      orderBy: desc(orders.createdAt),
    });

    const mappedOrders = rawOrders.map((o) => {
      const parsedTotal = parseFloat(o.totalAmount || '0') || 0;
      const computedSubtotal = (o.items || []).reduce(
        (acc, item) => acc + (parseFloat(item.priceAtTime || '0') * (item.quantity || 1)),
        0
      );
      const grandTotal = parsedTotal > 0 ? parsedTotal : computedSubtotal;

      return {
        id: o.id,
        orderNumber: o.orderNumber,
        status: o.status,
        paymentStatus: o.paymentStatus,
        paymentMethod: o.paymentMethod,
        totalAmount: grandTotal,
        total_amount: grandTotal,
        total: grandTotal,
        grandTotal: grandTotal,
        subtotal: computedSubtotal,
        createdAt: o.createdAt.toISOString(),
        shippingAddress: {
          fullName: o.customerName,
          phone: o.customerPhone,
          address: o.shippingAddress,
          city: o.city,
          postalCode: o.postalCode,
          notes: o.notes,
        },
        customer: {
          name: o.customerName,
          email: o.customerEmail,
          phone: o.customerPhone,
        },
        items: (o.items || []).map((item) => ({
          productId: item.productId,
          title: item.product?.name || 'Luxury Item',
          price: parseFloat(item.priceAtTime || '0') || 0,
          quantity: item.quantity,
          image: item.product?.images?.[0] || 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&q=80',
        })),
      };
    });

    return NextResponse.json({ success: true, orders: mappedOrders });
  } catch (error: any) {
    console.error('Error in GET /api/orders:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to retrieve orders.' },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    const user = await currentUser();
    const body = await req.json().catch(() => ({}));

    // Support payload fields from both Mobile and Web clients
    const totalAmount = Number(body.totalAmount ?? body.total ?? body.grandTotal ?? body.amount ?? 0);
    const shippingAddr = body.shippingAddress;
    const customerName = (typeof shippingAddr === 'object' ? shippingAddr?.fullName : null) || body.customerName || user?.fullName || 'Valued Client';
    const customerEmail = body.customerEmail || user?.emailAddresses?.[0]?.emailAddress || 'client@luminary.com';
    const customerPhone = (typeof shippingAddr === 'object' ? shippingAddr?.phone : null) || body.customerPhone || '';
    const addressStr = (typeof shippingAddr === 'object' ? shippingAddr?.address : shippingAddr) || body.address || '';
    const city = (typeof shippingAddr === 'object' ? shippingAddr?.city : null) || body.city || (body.deliveryArea === 'inside' ? 'Dhaka' : 'Bangladesh');
    const postalCode = (typeof shippingAddr === 'object' ? shippingAddr?.postalCode : null) || body.postalCode || null;
    const notes = (typeof shippingAddr === 'object' ? shippingAddr?.notes : null) || body.notes || null;
    const couponCode = body.couponCode || null;
    const paymentMethod = body.paymentMethod || 'Cash on Delivery';
    const rawItems = body.items || [];

    if (!addressStr) {
      return NextResponse.json(
        { success: false, error: 'Delivery address is required.' },
        { status: 400 }
      );
    }

    if (!rawItems || rawItems.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Cart items cannot be empty.' },
        { status: 400 }
      );
    }

    const processedItems = rawItems.map((item: any) => ({
      productId: String(item.productId || item.id || `p_${Date.now()}`),
      name: item.title || item.name || 'Luxury Item',
      price: Number(item.price) || 0,
      quantity: Number(item.quantity) || 1,
      image: item.image || item.imageUrl || undefined,
    }));

    const computedItemsTotal = processedItems.reduce((sum: number, it: any) => sum + (it.price * it.quantity), 0);
    const finalTotal = totalAmount > 0 ? totalAmount : computedItemsTotal;

    const orderId = `ord_${Date.now()}`;
    const orderNumber = `#${Math.floor(1000 + Math.random() * 9000)}`;

    if (isDbConfigured()) {
      // 1. Ensure products exist so foreign keys do not fail
      for (const item of processedItems) {
        await db.insert(products).values({
          id: item.productId,
          name: item.name,
          sku: `SKU-${item.productId}-${Date.now().toString(36)}`,
          price: item.price.toString(),
          images: item.image ? [item.image] : [],
        }).onConflictDoUpdate({
          target: products.id,
          set: {
            name: item.name,
            price: item.price.toString(),
            ...(item.image ? { images: [item.image] } : {}),
          },
        });
      }

      // 2. Insert order
      await db.insert(orders).values({
        id: orderId,
        userId: userId || null,
        orderNumber,
        customerName,
        customerEmail,
        customerPhone,
        totalAmount: finalTotal.toString(),
        status: 'Pending',
        paymentStatus: 'Pending',
        shippingAddress: addressStr,
        city,
        postalCode,
        notes,
        couponCode,
        paymentMethod: paymentMethod === 'cod' ? 'Cash on Delivery' : paymentMethod,
      });

      // 3. Insert order items
      const itemInserts = processedItems.map((item: any) =>
        db.insert(orderItems).values({
          id: `item_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
          orderId,
          productId: item.productId,
          quantity: item.quantity,
          priceAtTime: item.price.toString(),
        })
      );
      await Promise.all(itemInserts);
    }

    return NextResponse.json({
      success: true,
      orderId,
      orderNumber,
      totalAmount: finalTotal,
      message: 'Order created successfully.',
    });
  } catch (error: any) {
    console.error('Error in POST /api/orders:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error placing order.' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json(
        { success: false, message: 'Authentication required.' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(req.url);
    const clearAll = searchParams.get('all') === 'true';
    const orderId = searchParams.get('id');
    const orderIdsParam = searchParams.get('ids');

    if (clearAll) {
      const result = await clearAllCustomerOrderHistory();
      if (!result.success) {
        return NextResponse.json({ success: false, error: result.error }, { status: 500 });
      }
      return NextResponse.json({ success: true, message: 'All orders cleared from history.' });
    }

    const targetIds = orderIdsParam ? orderIdsParam.split(',').map((s) => s.trim()).filter(Boolean) : (orderId ? [orderId] : []);

    if (targetIds.length === 0) {
      return NextResponse.json(
        { success: false, message: 'No order IDs provided.' },
        { status: 400 }
      );
    }

    const result = await deleteCustomerOrderHistory(targetIds);
    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 500 });
    }

    return NextResponse.json({ success: true, message: 'Order(s) removed from history.' });
  } catch (error: any) {
    console.error('Error in DELETE /api/orders:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to delete order history.' },
      { status: 500 }
    );
  }
}

