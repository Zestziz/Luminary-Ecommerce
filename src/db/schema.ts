import { pgTable, text, timestamp, integer, decimal, boolean, index, uniqueIndex } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Categories Table
export const categories = pgTable('categories', {
  id: text('id').primaryKey(),
  name: text('name').notNull().unique(),
  slug: text('slug').notNull().unique(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Products Table
export const products = pgTable('products', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  sku: text('sku').notNull().unique(),
  category: text('category'), // Deprecated/fallback during migration
  categoryId: text('category_id').references(() => categories.id, { onDelete: 'set null' }),
  price: decimal('price', { precision: 10, scale: 2 }).notNull(),
  originalPrice: decimal('original_price', { precision: 10, scale: 2 }),
  rating: decimal('rating', { precision: 3, scale: 1 }).default('0.0'),
  reviewCount: integer('review_count').default(0),
  stock: integer('stock').notNull().default(0),
  description: text('description'),
  images: text('images').array(),
  tags: text('tags').array(),
  isFeatured: boolean('is_featured').default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => {
  return {
    categoryIdIdx: index('products_category_id_idx').on(table.categoryId),
    createdAtIdx: index('products_created_at_idx').on(table.createdAt),
    isFeaturedIdx: index('products_is_featured_idx').on(table.isFeatured),
  };
});

// Coupons Table
export const coupons = pgTable('coupons', {
  id: text('id').primaryKey(),
  code: text('code').notNull().unique(),
  discountType: text('discount_type').notNull(), // 'percentage' | 'fixed'
  discountValue: integer('discount_value').notNull(), // percent or amount
  announcementMessage: text('announcement_message'),
  isActive: boolean('is_active').default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Reviews Table
export const reviews = pgTable('reviews', {
  id: text('id').primaryKey(),
  productId: text('product_id').notNull().references(() => products.id, { onDelete: 'cascade' }),
  userId: text('user_id').notNull(),
  userName: text('user_name').notNull(),
  userAvatar: text('user_avatar'),
  rating: integer('rating').notNull(),
  comment: text('comment').notNull(),
  adminReply: text('admin_reply'),
  adminRepliedAt: timestamp('admin_replied_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => {
  return {
    productIdIdx: index('reviews_product_id_idx').on(table.productId),
    userIdIdx: index('reviews_user_id_idx').on(table.userId),
    uniqueUserProductReview: uniqueIndex('reviews_unique_user_product_idx').on(table.productId, table.userId),
  };
});

// Orders Table
// ... (I'll keep the rest of the file exactly as it was, but I need to make sure I'm replacing just the start and adding reviews)

// Orders Table
export const orders = pgTable('orders', {
  id: text('id').primaryKey(),
  userId: text('user_id'),
  orderNumber: text('order_number').notNull().unique(),
  customerName: text('customer_name').notNull(),
  customerEmail: text('customer_email').notNull(),
  customerPhone: text('customer_phone'),
  totalAmount: decimal('total_amount', { precision: 10, scale: 2 }).notNull(),
  status: text('status').notNull().default('Pending'),
  paymentStatus: text('payment_status').notNull().default('Pending'),
  shippingAddress: text('shipping_address').notNull(),
  city: text('city'),
  postalCode: text('postal_code'),
  notes: text('notes'),
  couponCode: text('coupon_code'),
  paymentMethod: text('payment_method').notNull().default('Cash on Delivery'),
  isCustomerHidden: boolean('is_customer_hidden').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => {
  return {
    userIdIdx: index('orders_user_id_idx').on(table.userId),
    customerEmailIdx: index('orders_customer_email_idx').on(table.customerEmail),
    createdAtIdx: index('orders_created_at_idx').on(table.createdAt),
    statusIdx: index('orders_status_idx').on(table.status),
  };
});

// Order Items Table
export const orderItems = pgTable('order_items', {
  id: text('id').primaryKey(),
  orderId: text('order_id').notNull().references(() => orders.id, { onDelete: 'cascade' }),
  productId: text('product_id').notNull().references(() => products.id, { onDelete: 'cascade' }),
  quantity: integer('quantity').notNull(),
  priceAtTime: decimal('price_at_time', { precision: 10, scale: 2 }).notNull(),
}, (table) => {
  return {
    orderIdIdx: index('order_items_order_id_idx').on(table.orderId),
    productIdIdx: index('order_items_product_id_idx').on(table.productId),
  };
});

// Users Table (for optional sync with Clerk or metadata)
export const users = pgTable('users', {
  id: text('id').primaryKey(), // Clerk User ID
  email: text('email').notNull().unique(),
  role: text('role').notNull().default('customer'), // 'admin' | 'customer'
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Drizzle Relations
export const categoriesRelations = relations(categories, ({ many }) => ({
  products: many(products),
}));

export const ordersRelations = relations(orders, ({ many }) => ({
  items: many(orderItems),
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, {
    fields: [orderItems.orderId],
    references: [orders.id],
  }),
  product: one(products, {
    fields: [orderItems.productId],
    references: [products.id],
  }),
}));

export const productsRelations = relations(products, ({ one, many }) => ({
  category: one(categories, {
    fields: [products.categoryId],
    references: [categories.id],
  }),
  orderItems: many(orderItems),
  reviews: many(reviews),
}));

export const reviewsRelations = relations(reviews, ({ one }) => ({
  product: one(products, {
    fields: [reviews.productId],
    references: [products.id],
  }),
}));
