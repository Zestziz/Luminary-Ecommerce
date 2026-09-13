import { Product, Category, Order, SalesDataPoint } from '../types/ecommerce';

export const CATEGORIES: Category[] = [
  { id: 'c1', name: 'Electronics', slug: 'electronics', productCount: 45 },
  { id: 'c2', name: 'Apparel', slug: 'apparel', productCount: 120 },
  { id: 'c3', name: 'Home & Living', slug: 'home-and-living', productCount: 85 },
  { id: 'c4', name: 'Footwear', slug: 'footwear', productCount: 30 },
  { id: 'c5', name: 'Accessories', slug: 'accessories', productCount: 65 },
];

export const PRODUCTS: Product[] = [
  {
    id: 'p1',
    name: 'Sony WH-1000XM5 Wireless Headphones',
    sku: 'AUDIO-SON-XM5',
    category: 'Electronics',
    price: 348.00,
    originalPrice: 399.99,
    rating: 4.8,
    reviewCount: 1245,
    stock: 45,
    description: 'Industry leading noise cancellation with two processors control 8 microphones for unprecedented noise cancellation.',
    images: ['https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?q=80&w=800&auto=format&fit=crop'],
    tags: ['audio', 'wireless', 'noise-cancelling'],
    isFeatured: true,
    createdAt: '2025-10-15T10:00:00Z',
  },
  {
    id: 'p2',
    name: 'Minimalist Desk Lamp',
    sku: 'HOME-LMP-01',
    category: 'Home & Living',
    price: 89.99,
    rating: 4.5,
    reviewCount: 320,
    stock: 12,
    description: 'Sleek, modern desk lamp with adjustable color temperature and smart home integration.',
    images: ['https://images.unsplash.com/photo-1507473885765-e6ed057f782c?q=80&w=800&auto=format&fit=crop'],
    tags: ['lighting', 'modern', 'desk'],
    isFeatured: false,
    createdAt: '2025-11-02T14:30:00Z',
  },
  {
    id: 'p3',
    name: 'Premium Leather Smartwatch Band',
    sku: 'ACC-WB-LTH',
    category: 'Accessories',
    price: 49.00,
    originalPrice: 65.00,
    rating: 4.2,
    reviewCount: 89,
    stock: 5,
    description: 'Genuine full-grain leather replacement band compatible with major smartwatch brands.',
    images: ['https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?q=80&w=800&auto=format&fit=crop'],
    tags: ['leather', 'watch', 'wearable'],
    isFeatured: true,
    createdAt: '2026-01-20T09:15:00Z',
  },
  {
    id: 'p4',
    name: 'Ergonomic Office Chair',
    sku: 'HOME-CHR-ERG',
    category: 'Home & Living',
    price: 450.00,
    rating: 4.9,
    reviewCount: 512,
    stock: 0,
    description: 'Fully adjustable ergonomic chair designed for extreme comfort during long working hours.',
    images: ['https://images.unsplash.com/photo-1505843490538-5133c6c7d0e1?q=80&w=800&auto=format&fit=crop'],
    tags: ['furniture', 'office', 'ergonomic'],
    isFeatured: false,
    createdAt: '2025-08-11T16:45:00Z',
  },
  {
    id: 'p5',
    name: 'Essential Cotton Crewneck',
    sku: 'APP-TSH-WHT',
    category: 'Apparel',
    price: 28.00,
    rating: 4.6,
    reviewCount: 2200,
    stock: 156,
    description: 'Everyday crewneck t-shirt made from organic, breathable cotton.',
    images: ['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=800&auto=format&fit=crop'],
    tags: ['clothing', 'basics', 'cotton'],
    isFeatured: true,
    createdAt: '2026-02-14T08:00:00Z',
  },
  {
    id: 'p6',
    name: 'Mechanical Keyboard Pro',
    sku: 'ELEC-KBD-PRO',
    category: 'Electronics',
    price: 159.99,
    originalPrice: 189.99,
    rating: 4.7,
    reviewCount: 430,
    stock: 8,
    description: 'Premium mechanical keyboard with hot-swappable switches and RGB backlighting.',
    images: ['https://images.unsplash.com/photo-1595225476474-87563907a212?q=80&w=800&auto=format&fit=crop'],
    tags: ['keyboard', 'gaming', 'tech'],
    isFeatured: false,
    createdAt: '2026-03-01T11:20:00Z',
  }
];

export const MOCK_ORDERS: Order[] = [
  {
    id: 'ord_1001',
    orderNumber: '#1001',
    customer: { name: 'Alex Johnson', email: 'alex.j@example.com' },
    items: [{ product: PRODUCTS[0], quantity: 1 }],
    totalAmount: 348.00,
    status: 'Delivered',
    paymentStatus: 'Paid',
    shippingAddress: '123 Main St, Tech City, TC 94000',
    createdAt: '2026-09-08T14:20:00Z',
  },
  {
    id: 'ord_1002',
    orderNumber: '#1002',
    customer: { name: 'Sarah Williams', email: 'sarah.w@example.com' },
    items: [
      { product: PRODUCTS[1], quantity: 2 },
      { product: PRODUCTS[2], quantity: 1 }
    ],
    totalAmount: 228.98,
    status: 'Processing',
    paymentStatus: 'Paid',
    shippingAddress: '456 Oak View Ln, Riverbrook, RB 82010',
    createdAt: '2026-09-10T09:45:00Z',
  },
  {
    id: 'ord_1003',
    orderNumber: '#1003',
    customer: { name: 'Michael Chen', email: 'm.chen@example.com' },
    items: [{ product: PRODUCTS[3], quantity: 1 }],
    totalAmount: 450.00,
    status: 'Pending',
    paymentStatus: 'Pending',
    shippingAddress: '789 Pine Blvd, Apt 4B, Hillstone, HS 10234',
    createdAt: '2026-09-11T08:15:00Z',
  }
];

export const MOCK_SALES_DATA: SalesDataPoint[] = Array.from({ length: 30 }).map((_, i) => {
  const date = new Date();
  date.setDate(date.getDate() - (29 - i));
  const baseRevenue = Math.floor(Math.random() * 3000) + 1000;
  // Make recent days have slightly higher revenue for an upward trend
  const trendMultiplier = 1 + (i / 30) * 0.5;
  const revenue = Math.floor(baseRevenue * trendMultiplier);
  const orders = Math.floor(revenue / 85);

  return {
    date: date.toISOString().split('T')[0],
    revenue,
    orders,
    averageOrderValue: Math.floor(revenue / orders)
  };
});
