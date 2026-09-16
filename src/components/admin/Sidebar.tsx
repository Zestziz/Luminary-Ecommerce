'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  FolderTree,
  BarChart3,
  MessageSquare,
  TicketPercent,
  Settings,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { cn } from '../../utils/cn';

const NAV_ITEMS = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/orders', label: 'Orders', icon: ShoppingBag },
  { href: '/admin/inventory', label: 'Inventory', icon: Package },
  { href: '/admin/categories', label: 'Categories', icon: FolderTree },
  { href: '/admin/reviews', label: 'Reviews', icon: MessageSquare },
  { href: '/admin/coupons', label: 'Coupons', icon: TicketPercent },
  { href: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
];

export function Sidebar({
  collapsed,
  setCollapsed,
  onNavSelect,
}: {
  collapsed: boolean;
  setCollapsed: (c: boolean) => void;
  onNavSelect: () => void;
}) {
  const pathname = usePathname();
  const { orders } = useStore();
  const pendingOrders = orders.filter((o) => o.status === 'Pending').length;

  return (
    <div
      className={cn(
        'flex flex-col border-r border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 transition-all duration-300 h-full',
        collapsed ? 'w-20' : 'w-64'
      )}
    >
      {/* Brand Header */}
      <div className="h-16 flex items-center gap-3 px-6 border-b border-slate-100 dark:border-zinc-800 flex-shrink-0">
        <div className="w-8 h-8 rounded-lg bg-slate-900 dark:bg-slate-100 flex items-center justify-center flex-shrink-0 text-white dark:text-slate-900 font-bold">
          L
        </div>
        {!collapsed && (
          <span className="font-bold text-slate-900 dark:text-white truncate">
            Luminary Admin
          </span>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 py-6 px-3 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              prefetch={true}
              onClick={onNavSelect}
              className={cn(
                'relative w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                isActive
                  ? 'bg-slate-100 text-slate-900 dark:bg-zinc-800 dark:text-white'
                  : 'text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-zinc-800/50'
              )}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              {!collapsed && <span>{item.label}</span>}
              {!collapsed && item.href === '/admin/orders' && pendingOrders > 0 && (
                <span className="ml-auto w-5 h-5 flex items-center justify-center rounded-full bg-amber-100 text-amber-700 text-xs font-bold dark:bg-amber-950 dark:text-amber-400">
                  {pendingOrders}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer (hidden on mobile sidebar) */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="hidden md:flex m-3 p-2 rounded-lg border border-slate-200 dark:border-zinc-800 text-slate-500 hover:bg-slate-50 dark:hover:bg-zinc-800 transition-colors"
      >
        {collapsed ? (
          <ChevronRight className="w-5 h-5" />
        ) : (
          <ChevronLeft className="w-5 h-5 ml-auto" />
        )}
      </button>
    </div>
  );
}
