'use server';

import { revalidatePath } from 'next/cache';
import { db } from '@/db';
import { orders, orderItems } from '@/db/schema';
import { eq, inArray, and, or } from 'drizzle-orm';
import { auth } from '@clerk/nextjs/server';

const isDbConfigured = () => !!process.env.DATABASE_URL;

/**
 * Customer Action: Soft-deletes (hides) selected orders from customer's history.
 */
export async function deleteCustomerOrderHistory(orderIds: string[]) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return { success: false, error: 'Unauthorized. Please sign in.' };
    }

    if (!orderIds || orderIds.length === 0) {
      return { success: false, error: 'No orders specified.' };
    }

    if (isDbConfigured()) {
      await db
        .update(orders)
        .set({ isCustomerHidden: true })
        .where(
          and(
            eq(orders.userId, userId),
            inArray(orders.id, orderIds)
          )
        );
    }

    revalidatePath('/orders');
    return { success: true };
  } catch (error) {
    console.error('Error hiding customer orders:', error);
    return { success: false, error: (error as Error).message || 'Failed to hide orders.' };
  }
}

/**
 * Customer Action: Soft-deletes (hides) all orders from customer's history.
 */
export async function clearAllCustomerOrderHistory() {
  try {
    const { userId } = await auth();
    if (!userId) {
      return { success: false, error: 'Unauthorized. Please sign in.' };
    }

    if (isDbConfigured()) {
      await db
        .update(orders)
        .set({ isCustomerHidden: true })
        .where(eq(orders.userId, userId));
    }

    revalidatePath('/orders');
    return { success: true };
  } catch (error) {
    console.error('Error clearing customer order history:', error);
    return { success: false, error: (error as Error).message || 'Failed to clear order history.' };
  }
}

/**
 * Helper to verify Admin authorization
 */
async function verifyAdmin() {
  const { userId, sessionClaims } = await auth();
  if (!userId) {
    return false;
  }
  const role =
    (sessionClaims?.metadata as any)?.role ||
    (sessionClaims?.publicMetadata as any)?.role ||
    (sessionClaims as any)?.role;
  return role === 'admin';
}

/**
 * Admin Action: Hard-deletes selected orders from the database.
 */
export async function deleteAdminOrders(orderIds: string[]) {
  try {
    const isAdmin = await verifyAdmin();
    if (!isAdmin) {
      return { success: false, error: 'Forbidden: Admin access required.' };
    }

    if (!orderIds || orderIds.length === 0) {
      return { success: false, error: 'No orders specified.' };
    }

    if (isDbConfigured()) {
      // Cascading delete is configured in DB schema, but we also ensure orderItems are cleaned up safely
      await db.delete(orderItems).where(inArray(orderItems.orderId, orderIds));
      await db.delete(orders).where(inArray(orders.id, orderIds));
    }

    revalidatePath('/admin/orders');
    revalidatePath('/admin');
    return { success: true };
  } catch (error) {
    console.error('Error deleting admin orders:', error);
    return { success: false, error: (error as Error).message || 'Failed to delete orders.' };
  }
}

/**
 * Admin Action: Hard-deletes all completed or cancelled orders (or all orders).
 */
export async function clearAllAdminOrders() {
  try {
    const isAdmin = await verifyAdmin();
    if (!isAdmin) {
      return { success: false, error: 'Forbidden: Admin access required.' };
    }

    if (isDbConfigured()) {
      // Clear all orders or historical ones (Delivered, Cancelled)
      const targetOrders = await db.query.orders.findMany({
        where: or(
          eq(orders.status, 'Delivered'),
          eq(orders.status, 'Cancelled')
        ),
      });

      const orderIds = targetOrders.map((o) => o.id);
      if (orderIds.length > 0) {
        await db.delete(orderItems).where(inArray(orderItems.orderId, orderIds));
        await db.delete(orders).where(inArray(orders.id, orderIds));
      } else {
        // If none are completed/cancelled, optionally purge all orders
        await db.delete(orderItems);
        await db.delete(orders);
      }
    }

    revalidatePath('/admin/orders');
    revalidatePath('/admin');
    return { success: true };
  } catch (error) {
    console.error('Error clearing all admin orders:', error);
    return { success: false, error: (error as Error).message || 'Failed to clear all orders.' };
  }
}
