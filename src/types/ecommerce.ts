export type ViewMode = 'storefront' | 'admin';
export type AdminTab = 'overview' | 'orders' | 'inventory' | 'analytics' | 'settings';
export type Theme = 'light' | 'dark' | 'system';

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon?: string;
  productCount: number;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewCount: number;
  stock: number;
  description: string;
  images: string[];
  tags: string[];
  isFeatured: boolean;
  createdAt: string;
  reviews?: Review[];
}

export interface Review {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  userAvatar?: string | null;
  rating: number;
  comment: string;
  adminReply?: string | null;
  adminRepliedAt?: string | null;
  createdAt: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedVariant?: string;
}

export interface OrderCustomer {
  name: string;
  email: string;
  avatar?: string;
  phone?: string;
}

export type OrderStatus = 'Confirmed' | 'Processing' | 'Shipped' | 'Out for Delivery' | 'Delivered' | 'Cancelled' | 'Pending';
export type PaymentStatus = 'Paid' | 'Pending' | 'Refunded';

export interface Order {
  id: string;
  userId?: string;
  orderNumber: string;
  customer: OrderCustomer;
  items: CartItem[];
  totalAmount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  shippingAddress: string;
  city?: string;
  postalCode?: string;
  notes?: string;
  couponCode?: string;
  paymentMethod?: string;
  isCustomerHidden?: boolean;
  createdAt: string;
}

export interface SalesDataPoint {
  date: string;
  revenue: number;
  orders: number;
  averageOrderValue: number;
}

export interface StatMetric {
  title: string;
  value: string | number;
  change: number;
  trend: 'up' | 'down' | 'neutral';
  period: string;
  iconName?: string;
}

export interface FilterState {
  searchQuery: string;
  selectedCategory: string;
  priceRange: [number, number];
  minRating: number;
  inStockOnly: boolean;
  sortBy: 'featured' | 'price-asc' | 'price-desc' | 'rating' | 'newest';
}
