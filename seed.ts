import { db } from './src/db';
import { products, orders, orderItems } from './src/db/schema';
import { PRODUCTS, MOCK_ORDERS } from './src/data/mockData';
import * as dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

async function seed() {
  console.log('Seeding database...');

  if (!process.env.DATABASE_URL) {
    console.error('DATABASE_URL is not defined in .env.local');
    process.exit(1);
  }

  try {
    // 1. Clear existing data
    console.log('Clearing existing data...');
    await db.delete(orderItems);
    await db.delete(orders);
    await db.delete(products);

    // 2. Insert Products
    console.log('Inserting products...');
    for (const p of PRODUCTS) {
      await db.insert(products).values({
        id: p.id,
        name: p.name,
        sku: p.sku,
        category: p.category,
        price: p.price.toString(),
        originalPrice: p.originalPrice ? p.originalPrice.toString() : null,
        rating: p.rating.toString(),
        reviewCount: p.reviewCount,
        stock: p.stock,
        description: p.description,
        images: p.images,
        tags: p.tags,
        isFeatured: p.isFeatured,
      });
    }

    // 3. Insert Orders
    console.log('Inserting mock orders...');
    for (const o of MOCK_ORDERS) {
      await db.insert(orders).values({
        id: o.id,
        orderNumber: o.orderNumber,
        customerName: o.customer.name,
        customerEmail: o.customer.email,
        totalAmount: o.totalAmount.toString(),
        status: o.status,
        paymentStatus: o.paymentStatus,
        shippingAddress: o.shippingAddress,
      });

      for (const item of o.items) {
        await db.insert(orderItems).values({
          id: `item_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          orderId: o.id,
          productId: item.product.id,
          quantity: item.quantity,
          priceAtTime: item.product.price.toString(),
        });
      }
    }

    console.log('Seeding complete! ✨');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

seed();
