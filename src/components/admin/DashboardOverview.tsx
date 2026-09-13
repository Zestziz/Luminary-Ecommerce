'use client';
import React, { useState } from 'react';
import { DollarSign, ShoppingCart, TrendingUp, AlertTriangle } from 'lucide-react';
import { StatCard } from './StatCard';
import { SalesTrendChart } from './SalesTrendChart';
import { useStore } from '../../context/StoreContext';
import { formatCurrency } from '../../utils/formatters';

export function DashboardOverview() {
  const { orders, products } = useStore();
  const [timeframe, setTimeframe] = useState<'7d' | '30d' | '12m'>('30d');

  const totalRevenue = orders.reduce((sum, o) => sum + o.totalAmount, 0);
  const lowStockCount = products.filter((p) => p.stock <= 8).length;

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard
          title="Total Revenue"
          value={formatCurrency(totalRevenue)}
          change={12.5}
          trend="up"
          icon={DollarSign}
        />
        <StatCard
          title="Total Orders"
          value={orders.length}
          change={8.2}
          trend="up"
          icon={ShoppingCart}
        />
        <StatCard
          title="Conversion Rate"
          value="3.2%"
          change={-0.4}
          trend="down"
          icon={TrendingUp}
        />
        <StatCard
          title="Low Stock Alert"
          value={lowStockCount}
          change={0}
          trend="neutral"
          icon={AlertTriangle}
        />
      </div>

      {/* Chart */}
      <div className="space-y-2">
        <div className="flex justify-end gap-2">
          {(['7d', '30d', '12m'] as const).map((tf) => (
            <button
              key={tf}
              onClick={() => setTimeframe(tf)}
              className={`px-3 py-1 rounded text-xs font-semibold ${timeframe === tf ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900' : 'bg-slate-100 dark:bg-zinc-800'}`}
            >
              {tf.toUpperCase()}
            </button>
          ))}
        </div>
        <SalesTrendChart timeframe={timeframe} />
      </div>
    </div>
  );
}
