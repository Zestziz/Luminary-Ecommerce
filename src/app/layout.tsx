import React from 'react';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { ClerkProvider } from '@clerk/nextjs';
import { StoreProvider } from '../context/StoreContext';
import { MiniCart } from '../components/storefront/MiniCart';
import { WishlistDrawer } from '../components/storefront/WishlistDrawer';
import { ProductQuickViewModal } from '../components/storefront/ProductQuickViewModal';
import { getProducts, getOrders } from '../app/actions/ecommerce';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Luminary - Premium E-Commerce',
  description: 'Designed for the way you live.',
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [initialProducts, initialOrders] = await Promise.all([
    getProducts(),
    getOrders(),
  ]);

  return (
    <ClerkProvider>
      <html lang="en" suppressHydrationWarning>
        <head />
        <body className={inter.className}>
          <StoreProvider initialProducts={initialProducts} initialOrders={initialOrders}>
            {children}
            <MiniCart />
            <WishlistDrawer />
            <ProductQuickViewModal />
          </StoreProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
