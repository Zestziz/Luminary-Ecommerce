'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  Product,
  Order,
  CartItem,
  FilterState,
  ViewMode,
  AdminTab,
  Theme,
  OrderStatus,
} from '../types/ecommerce';
import {
  getProducts as getProductsAction,
  addProduct as addProductAction,
  updateProduct as updateProductAction,
  deleteProduct as deleteProductAction,
  updateStock as updateStockAction,
  getOrders as getOrdersAction,
  updateOrderStatus as updateOrderStatusAction,
  createOrder as createOrderAction,
} from '@/app/actions/ecommerce';
import { validateCouponCode } from '@/app/actions/coupons';
import { getCategories } from '@/app/actions/categories';

interface StoreContextType {
  // Navigation & Theme
  view: ViewMode;
  setView: (view: ViewMode) => void;
  adminTab: AdminTab;
  setAdminTab: (tab: AdminTab) => void;
  theme: Theme;
  setTheme: (theme: Theme) => void;

  categories: any[] | null;
  refreshCategories: () => Promise<void>;

  // Catalog
  products: Product[];
  addProduct: (product: Omit<Product, 'id' | 'createdAt'>) => Promise<void>;
  updateProduct: (id: string, updates: Partial<Product>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  updateStock: (id: string, delta: number) => Promise<void>;
  refreshProducts: () => Promise<void>;

  // Filters
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  resetFilters: () => void;

  // Cart
  cart: CartItem[];
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  isCartOpen: boolean;
  setIsCartOpen: (isOpen: boolean) => void;
  isWishlistOpen: boolean;
  setIsWishlistOpen: (isOpen: boolean) => void;

  // Wishlist
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;

  // Coupons
  appliedCoupon: { code: string; discountType: 'percentage' | 'fixed'; discountValue: number } | null;
  applyCoupon: (code: string) => Promise<{ success: boolean; error?: string }>;
  removeCoupon: () => void;

  // Orders
  orders: Order[];
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  createOrder: (orderData: Partial<Order>) => Promise<void>;
  refreshOrders: () => Promise<void>;

  // Quick View
  quickViewProduct: Product | null;
  setQuickViewProduct: (product: Product | null) => void;

  // Loading State
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
}

const initialFilters: FilterState = {
  searchQuery: '',
  selectedCategory: 'all',
  priceRange: [0, 100000],
  minRating: 0,
  inStockOnly: false,
  sortBy: 'featured',
};

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const StoreProvider: React.FC<{
  children: React.ReactNode;
  initialProducts?: Product[];
  initialOrders?: Order[];
}> = ({ children, initialProducts, initialOrders }) => {
  const [view, setView] = useState<ViewMode>('storefront');
  const [adminTab, setAdminTab] = useState<AdminTab>('overview');
  const [theme, setTheme] = useState<Theme>('light');

  const [products, setProducts] = useState<Product[]>(initialProducts || []);
  const [filters, setFilters] = useState<FilterState>(initialFilters);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discountType: 'percentage' | 'fixed'; discountValue: number } | null>(null);
  const [orders, setOrders] = useState<Order[]>(initialOrders || []);
  const [categories, setCategories] = useState<any[] | null>(null);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(!initialProducts);

  // Load saved theme and cart from localStorage on mount
  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem('theme') as Theme;
      if (savedTheme) setTheme(savedTheme);

      const savedCart = localStorage.getItem('luminary_cart');
      if (savedCart) setCart(JSON.parse(savedCart));

      const savedWishlist = localStorage.getItem('luminary_wishlist');
      if (savedWishlist) setWishlist(JSON.parse(savedWishlist));
    } catch (e) {
      console.error('Failed to load local storage state:', e);
    }
  }, []);

  // Save cart and wishlist to localStorage on update
  useEffect(() => {
    try {
      localStorage.setItem('luminary_cart', JSON.stringify(cart));
    } catch (e) {
      console.error('Failed to save cart:', e);
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem('luminary_wishlist', JSON.stringify(wishlist));
    } catch (e) {
      console.error('Failed to save wishlist:', e);
    }
  }, [wishlist]);

  // Sync Theme with DOM
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Fetch initial data if not provided via props
  const refreshProducts = async () => {
    try {
      setIsLoading(true);
      const fetched = await getProductsAction();
      if (fetched && fetched.length > 0) {
        setProducts(fetched);
      }
    } catch (e) {
      console.error('Failed to refresh products:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const refreshOrders = async () => {
    try {
      const fetched = await getOrdersAction();
      if (fetched) {
        setOrders(fetched);
      }
    } catch (e) {
      console.error('Failed to refresh orders:', e);
    }
  };

  const refreshCategories = async () => {
    try {
      const fetched = await getCategories();
      setCategories(fetched || []);
    } catch (e) {
      console.error('Failed to refresh categories:', e);
      setCategories([]);
    }
  };

  useEffect(() => {
    if (initialProducts) {
      setProducts(initialProducts);
      setIsLoading(false);
    } else {
      refreshProducts();
    }

    if (initialOrders) {
      setOrders(initialOrders);
    } else {
      refreshOrders();
    }
    refreshCategories();
  }, [initialProducts, initialOrders]);

  // Product Operations (Optimistic + Server Action)
  const addProduct = async (productData: Omit<Product, 'id' | 'createdAt'>) => {
    const tempId = `p_${Date.now()}`;
    const newProduct: Product = {
      ...productData,
      id: tempId,
      createdAt: new Date().toISOString(),
    };
    setProducts((prev) => [newProduct, ...prev]);

    await addProductAction(productData);
    await refreshProducts();
    await refreshCategories();
  };

  const updateProduct = async (id: string, updates: Partial<Product>) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updates } : p))
    );

    await updateProductAction(id, updates);
    await refreshProducts();
    await refreshCategories();
  };

  const deleteProduct = async (id: string) => {
    const previousProducts = products;
    setProducts((prev) => prev.filter((p) => p.id !== id));

    try {
      const result = await deleteProductAction(id);
      if (result && !result.success) {
        throw new Error(result.error || 'Failed to delete product');
      }
      await refreshProducts();
      await refreshCategories();
    } catch (err) {
      setProducts(previousProducts);
      throw err;
    }
  };

  const updateStock = async (id: string, delta: number) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id === id) {
          const newStock = Math.max(0, p.stock + delta);
          return { ...p, stock: newStock };
        }
        return p;
      })
    );

    await updateStockAction(id, delta);
    await refreshProducts();
  };

  // Filter Operations
  const resetFilters = () => {
    setFilters(initialFilters);
  };

  // Cart Operations
  const addToCart = (product: Product, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { product, quantity }];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  // Wishlist Operations
  const toggleWishlist = (productId: string) => {
    setWishlist((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const isWishlisted = (productId: string) => wishlist.includes(productId);

  // Coupon Operations
  const applyCoupon = async (code: string) => {
    try {
      const res = await validateCouponCode(code);
      if (res.success && res.data) {
        setAppliedCoupon({
          code: res.data.code,
          discountType: res.data.discountType,
          discountValue: res.data.discountValue,
        });
        return { success: true };
      }
      return { success: false, error: res.error || 'Invalid coupon' };
    } catch (e) {
      return { success: false, error: (e as Error).message };
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
  };

  // Order Operations
  const updateOrderStatus = async (orderId: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId ? { ...order, status } : order
      )
    );

    await updateOrderStatusAction(orderId, status);
    await refreshOrders();
  };

  const createOrder = async (orderData: Partial<Order>) => {
    const newOrder: Order = {
      id: `ord_${Date.now()}`,
      orderNumber: `#${Math.floor(1000 + Math.random() * 9000)}`,
      customer: orderData.customer || {
        name: 'Guest Customer',
        email: 'guest@example.com',
      },
      items: orderData.items || [...cart],
      totalAmount:
        orderData.totalAmount ||
        cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
      status: 'Pending',
      paymentStatus: 'Paid',
      shippingAddress: orderData.shippingAddress || '123 Main Street, Suite 100',
      createdAt: new Date().toISOString(),
    };

    setOrders((prev) => [newOrder, ...prev]);

    // Update stock locally
    newOrder.items.forEach((item) => {
      updateStock(item.product.id, -item.quantity);
    });

    clearCart();

    await createOrderAction(newOrder);
    await refreshOrders();
  };

  return (
    <StoreContext.Provider
      value={{
        view,
        setView,
        adminTab,
        setAdminTab,
        theme,
        setTheme,
        categories,
        refreshCategories,
        products,
        addProduct,
        updateProduct,
        deleteProduct,
        updateStock,
        refreshProducts,
        filters,
        setFilters,
        resetFilters,
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        isCartOpen,
        setIsCartOpen,
        isWishlistOpen,
        setIsWishlistOpen,
        wishlist,
        toggleWishlist,
        isWishlisted,
        appliedCoupon,
        applyCoupon,
        removeCoupon,
        orders,
        updateOrderStatus,
        createOrder,
        refreshOrders,
        quickViewProduct,
        setQuickViewProduct,
        isLoading,
        setIsLoading,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
};
