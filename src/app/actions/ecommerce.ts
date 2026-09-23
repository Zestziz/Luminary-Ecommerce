'use server';

import { revalidatePath } from 'next/cache';
import { cache } from 'react';
import { db } from '@/db';
import { products, orders, orderItems, reviews } from '@/db/schema';
import { eq, sql, desc, or, and } from 'drizzle-orm';
import { auth } from '@clerk/nextjs/server';
import { PRODUCTS as MOCK_PRODUCTS, MOCK_ORDERS } from '@/data/mockData';
import { Product, Order, OrderStatus } from '@/types/ecommerce';

const isDbConfigured = () => !!process.env.DATABASE_URL;

// ==========================================
// PRODUCTS ACTIONS
// ==========================================

export const getProducts = cache(async function getProducts(): Promise<Product[]> {
  try {
    if (!isDbConfigured()) {
      return MOCK_PRODUCTS;
    }

    const allProducts = await db
      .select({
        id: products.id,
        name: products.name,
        sku: products.sku,
        category: products.category,
        price: products.price,
        originalPrice: products.originalPrice,
        rating: products.rating,
        reviewCount: products.reviewCount,
        stock: products.stock,
        description: products.description,
        images: products.images,
        tags: products.tags,
        isFeatured: products.isFeatured,
        createdAt: products.createdAt,
      })
      .from(products)
      .orderBy(desc(products.createdAt));

    return allProducts.map((p) => ({
      id: p.id,
      name: p.name,
      sku: p.sku,
      category: p.category || 'Uncategorized',
      price: parseFloat(p.price),
      originalPrice: p.originalPrice ? parseFloat(p.originalPrice) : undefined,
      rating: parseFloat(p.rating || '0'),
      reviewCount: p.reviewCount || 0,
      stock: p.stock,
      description: p.description || '',
      images: p.images || [],
      tags: p.tags || [],
      isFeatured: p.isFeatured || false,
      createdAt: p.createdAt.toISOString(),
    }));
  } catch (error) {
    console.error('Error fetching products from database, falling back:', error);
    return MOCK_PRODUCTS;
  }
});

export const getProductById = cache(async function getProductById(id: string): Promise<Product | null> {
  try {
    if (!isDbConfigured()) {
      return MOCK_PRODUCTS.find((p) => p.id === id) || null;
    }

    const [p] = await db
      .select({
        id: products.id,
        name: products.name,
        sku: products.sku,
        category: products.category,
        price: products.price,
        originalPrice: products.originalPrice,
        rating: products.rating,
        reviewCount: products.reviewCount,
        stock: products.stock,
        description: products.description,
        images: products.images,
        tags: products.tags,
        isFeatured: products.isFeatured,
        createdAt: products.createdAt,
      })
      .from(products)
      .where(eq(products.id, id))
      .limit(1);

    if (!p) return null;

    return {
      id: p.id,
      name: p.name,
      sku: p.sku,
      category: p.category || 'Uncategorized',
      price: parseFloat(p.price),
      originalPrice: p.originalPrice ? parseFloat(p.originalPrice) : undefined,
      rating: parseFloat(p.rating || '0'),
      reviewCount: p.reviewCount || 0,
      stock: p.stock,
      description: p.description || '',
      images: p.images || [],
      tags: p.tags || [],
      isFeatured: p.isFeatured || false,
      createdAt: p.createdAt.toISOString(),
    };
  } catch (error) {
    console.error(`Error fetching product ${id}:`, error);
    return MOCK_PRODUCTS.find((p) => p.id === id) || null;
  }
});

export async function addProduct(productData: Omit<Product, 'id' | 'createdAt'>) {
  try {
    const id = `p_${Date.now()}`;
    if (isDbConfigured()) {
      await db.insert(products).values({
        id,
        name: productData.name,
        sku: productData.sku,
        category: productData.category,
        price: productData.price.toString(),
        originalPrice: productData.originalPrice?.toString(),
        rating: (productData.rating || 0).toString(),
        reviewCount: productData.reviewCount || 0,
        stock: productData.stock,
        description: productData.description,
        images: productData.images,
        tags: productData.tags,
        isFeatured: productData.isFeatured || false,
      });
    }

    revalidatePath('/');
    revalidatePath('/admin/inventory');
    return { success: true, id };
  } catch (error) {
    console.error('Error adding product:', error);
    return { success: false, error: (error as Error).message };
  }
}

export async function updateProduct(id: string, updates: Partial<Product>) {
  try {
    if (isDbConfigured()) {
      const updatePayload: Record<string, any> = {};
      if (updates.name !== undefined) updatePayload.name = updates.name;
      if (updates.sku !== undefined) updatePayload.sku = updates.sku;
      if (updates.category !== undefined) updatePayload.category = updates.category;
      if (updates.price !== undefined) updatePayload.price = updates.price.toString();
      if (updates.originalPrice !== undefined) updatePayload.originalPrice = updates.originalPrice.toString();
      if (updates.stock !== undefined) updatePayload.stock = updates.stock;
      if (updates.description !== undefined) updatePayload.description = updates.description;
      if (updates.images !== undefined) updatePayload.images = updates.images;
      if (updates.tags !== undefined) updatePayload.tags = updates.tags;
      if (updates.isFeatured !== undefined) updatePayload.isFeatured = updates.isFeatured;

      await db.update(products).set(updatePayload).where(eq(products.id, id));
    }

    revalidatePath('/');
    revalidatePath('/admin/inventory');
    return { success: true };
  } catch (error) {
    console.error('Error updating product:', error);
    return { success: false, error: (error as Error).message };
  }
}

export async function deleteProduct(id: string) {
  try {
    if (isDbConfigured()) {
      // Ensure any linked reviews or order items are safely handled before deleting product
      await db.delete(reviews).where(eq(reviews.productId, id));
      await db.delete(orderItems).where(eq(orderItems.productId, id));
      await db.delete(products).where(eq(products.id, id));
    }

    revalidatePath('/');
    revalidatePath('/admin/inventory');
    revalidatePath('/admin');
    return { success: true };
  } catch (error) {
    console.error('Error deleting product:', error);
    return { success: false, error: (error as Error).message };
  }
}

export async function updateStock(id: string, delta: number) {
  try {
    if (isDbConfigured()) {
      await db
        .update(products)
        .set({
          stock: sql`GREATEST(0, ${products.stock} + ${delta})`,
        })
        .where(eq(products.id, id));
    }

    revalidatePath('/');
    revalidatePath('/admin/inventory');
    return { success: true };
  } catch (error) {
    console.error('Error updating stock:', error);
    return { success: false, error: (error as Error).message };
  }
}

// ==========================================
// ORDERS ACTIONS
// ==========================================

function mapRawOrder(o: any): Order {
  return {
    id: o.id,
    userId: o.userId || undefined,
    orderNumber: o.orderNumber,
    customer: {
      name: o.customerName,
      email: o.customerEmail,
      phone: o.customerPhone || undefined,
    },
    items: (o.items || []).map((item: any) => {
      const prod = item.product || {};
      const unitPrice = parseFloat(item.priceAtTime || prod.price || '0') || 0;
      const images = Array.isArray(prod.images) ? prod.images : ['https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&q=80'];
      const primaryImage = images[0] || 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&q=80';
      const title = prod.name || 'Luxury Item';

      return {
        productId: item.productId || prod.id,
        title,
        price: unitPrice,
        image: primaryImage,
        quantity: item.quantity,
        product: {
          id: prod.id,
          name: title,
          sku: prod.sku,
          category: prod.category || 'Uncategorized',
          price: unitPrice,
          rating: parseFloat(prod.rating || '0'),
          reviewCount: prod.reviewCount || 0,
          stock: prod.stock,
          description: prod.description || '',
          images,
          tags: prod.tags || [],
          isFeatured: prod.isFeatured || false,
          createdAt: prod.createdAt ? (typeof prod.createdAt === 'string' ? prod.createdAt : prod.createdAt.toISOString?.() || new Date().toISOString()) : new Date().toISOString(),
        },
      };
    }),
    totalAmount: parseFloat(o.totalAmount),
    status: o.status as OrderStatus,
    paymentStatus: o.paymentStatus as any,
    shippingAddress: o.shippingAddress,
    city: o.city || undefined,
    postalCode: o.postalCode || undefined,
    notes: o.notes || undefined,
    couponCode: o.couponCode || undefined,
    paymentMethod: o.paymentMethod || 'Cash on Delivery',
    isCustomerHidden: o.isCustomerHidden || false,
    createdAt: o.createdAt.toISOString(),
  };
}

export const getOrders = cache(async function getOrders(): Promise<Order[]> {
  try {
    if (!isDbConfigured()) {
      return MOCK_ORDERS;
    }

    const rawOrders = await db.query.orders.findMany({
      with: {
        items: {
          with: {
            product: true,
          },
        },
      },
      orderBy: desc(orders.createdAt),
    });

    return rawOrders.map(mapRawOrder);
  } catch (error) {
    console.error('Error fetching orders:', error);
    return MOCK_ORDERS;
  }
});

export const getUserOrders = cache(async function getUserOrders(userId: string, email?: string): Promise<Order[]> {
  try {
    if (!isDbConfigured()) {
      return [];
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

    return rawOrders.map(mapRawOrder);
  } catch (error) {
    console.error('Error fetching user orders:', error);
    return [];
  }
});

export async function updateOrderStatus(orderId: string, status: OrderStatus) {
  try {
    if (isDbConfigured()) {
      await db.update(orders).set({ status }).where(eq(orders.id, orderId));
    }

    revalidatePath('/admin/orders');
    revalidatePath('/admin');
    revalidatePath('/orders');
    return { success: true };
  } catch (error) {
    console.error('Error updating order status:', error);
    return { success: false, error: (error as Error).message };
  }
}

export interface CheckoutData {
  userId?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  city: string;
  postalCode?: string;
  notes?: string;
  couponCode?: string;
  items: Array<{ productId: string; name: string; price: number; quantity: number; image?: string }>;
  totalAmount: number;
}

export async function createOrder(orderData: Partial<Order>) {
  try {
    const orderId = `ord_${Date.now()}`;
    const orderNumber = `#${Math.floor(1000 + Math.random() * 9000)}`;
    const totalAmount = orderData.totalAmount || 0;

    if (isDbConfigured()) {
      await db.insert(orders).values({
        id: orderId,
        userId: orderData.userId,
        orderNumber,
        customerName: orderData.customer?.name || 'Guest Customer',
        customerEmail: orderData.customer?.email || 'guest@example.com',
        customerPhone: orderData.customer?.phone,
        totalAmount: totalAmount.toString(),
        status: 'Pending',
        paymentStatus: 'Pending',
        shippingAddress: orderData.shippingAddress || '',
        city: orderData.city,
        postalCode: orderData.postalCode,
        notes: orderData.notes,
        couponCode: orderData.couponCode,
        paymentMethod: orderData.paymentMethod || 'Cash on Delivery',
      });

      if (orderData.items && orderData.items.length > 0) {
        const itemInserts = orderData.items.map((item) =>
          db.insert(orderItems).values({
            id: `item_${Date.now()}_${Math.random()}`,
            orderId,
            productId: item.product.id,
            quantity: item.quantity,
            priceAtTime: item.product.price.toString(),
          })
        );
        const stockUpdates = orderData.items.map((item) =>
          updateStock(item.product.id, -item.quantity)
        );
        await Promise.all([...itemInserts, ...stockUpdates]);
      }
    }

    revalidatePath('/');
    revalidatePath('/orders');
    revalidatePath('/admin/orders');
    revalidatePath('/admin/inventory');
    return { success: true, orderId, orderNumber };
  } catch (error) {
    console.error('Error creating order:', error);
    return { success: false, error: (error as Error).message };
  }
}

export async function submitCheckout(data: CheckoutData) {
  try {
    const orderId = `ord_${Date.now()}`;
    const orderNumber = `#${Math.floor(1000 + Math.random() * 9000)}`;

    if (isDbConfigured()) {
      // Upsert products to satisfy foreign keys
      for (const item of data.items) {
        await db.insert(products).values({
          id: item.productId,
          name: item.name || `Product ${item.productId}`,
          sku: `SKU-${item.productId}-${Date.now()}`,
          price: item.price.toString(),
        }).onConflictDoNothing();
      }

      await db.insert(orders).values({
        id: orderId,
        userId: data.userId,
        orderNumber,
        customerName: data.customerName,
        customerEmail: data.customerEmail,
        customerPhone: data.customerPhone,
        totalAmount: data.totalAmount.toString(),
        status: 'Pending',
        paymentStatus: 'Pending',
        shippingAddress: data.shippingAddress,
        city: data.city,
        postalCode: data.postalCode || null,
        notes: data.notes || null,
        couponCode: data.couponCode || null,
        paymentMethod: 'Cash on Delivery',
      });

      const itemInserts = data.items.map((item) =>
        db.insert(orderItems).values({
          id: `item_${Date.now()}_${Math.random()}`,
          orderId,
          productId: item.productId,
          quantity: item.quantity,
          priceAtTime: item.price.toString(),
        })
      );
      const stockUpdates = data.items.map((item) =>
        updateStock(item.productId, -item.quantity)
      );
      await Promise.all([...itemInserts, ...stockUpdates]);
    }

    revalidatePath('/');
    revalidatePath('/orders');
    revalidatePath('/admin/orders');
    revalidatePath('/admin/inventory');
    return { success: true, orderId, orderNumber };
  } catch (error) {
    console.error('Error during checkout:', error);
    return { success: false, error: (error as Error).message };
  }
}

export async function cancelOrder(orderId: string) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return { success: false, error: 'Unauthorized. Please sign in.' };
    }

    if (!isDbConfigured()) {
      return { success: false, error: 'Database not configured.' };
    }

    const order = await db.query.orders.findFirst({
      where: eq(orders.id, orderId),
      with: {
        items: true,
      },
    });

    if (!order) {
      return { success: false, error: 'Order not found.' };
    }

    if (order.userId !== userId) {
      return { success: false, error: 'Forbidden. You do not own this order.' };
    }

    const cancellableStatuses: OrderStatus[] = ['Pending', 'Confirmed'];
    if (!cancellableStatuses.includes(order.status as OrderStatus)) {
      return {
        success: false,
        error: `Order cannot be cancelled because it is already ${order.status.toLowerCase()}.`,
      };
    }

    // Update order status
    await db.update(orders).set({ status: 'Cancelled' }).where(eq(orders.id, orderId));

    // Restock items
    if (order.items && order.items.length > 0) {
      const restockPromises = order.items.map((item) =>
        updateStock(item.productId, item.quantity)
      );
      await Promise.all(restockPromises);
    }

    revalidatePath('/orders');
    revalidatePath('/admin/orders');
    revalidatePath('/admin/inventory');
    revalidatePath('/');

    return { success: true };
  } catch (error) {
    console.error('Error cancelling order:', error);
    return { success: false, error: (error as Error).message || 'Failed to cancel order.' };
  }
}

