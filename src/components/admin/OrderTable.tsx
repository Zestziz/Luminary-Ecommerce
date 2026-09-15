'use client';

import React, { useState } from 'react';
import { useStore } from '@/context/StoreContext';
import { Order, OrderStatus } from '@/types/ecommerce';
import { formatCurrency, formatDateTime } from '@/utils/formatters';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { Search, ChevronDown, MapPin, Phone, FileText } from 'lucide-react';
import { cn } from '@/utils/cn';

export function OrderTable() {
  const { orders, updateOrderStatus } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.customer.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const statuses: OrderStatus[] = [
    'Pending',
    'Confirmed',
    'Processing',
    'Shipped',
    'Out for Delivery',
    'Delivered',
    'Cancelled',
  ];

  return (
    <Card>
      <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <CardTitle>Orders ({filteredOrders.length})</CardTitle>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
          <Input
            placeholder="Search orders..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            leftIcon={<Search className="w-4 h-4" />}
            containerClassName="w-full sm:w-64"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-10 px-3 rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm flex-shrink-0"
          >
            <option value="all">All Statuses</option>
            {statuses.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-100 dark:border-zinc-800 text-slate-400">
                <th className="py-3 px-4">Order ID</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Total</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4"></th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((order) => (
                <React.Fragment key={order.id}>
                  <tr className="border-b border-slate-50 dark:border-zinc-800/50 hover:bg-slate-50/50 dark:hover:bg-zinc-800/50">
                    <td className="py-3 px-4 font-medium font-mono">{order.orderNumber}</td>
                    <td className="py-3 px-4">{order.customer.name}</td>
                    <td className="py-3 px-4 text-slate-500">{formatDateTime(order.createdAt)}</td>
                    <td className="py-3 px-4 font-medium">{formatCurrency(order.totalAmount)}</td>
                    <td className="py-3 px-4">
                      {order.status === 'Cancelled' ? (
                        <div className="flex items-center gap-2">
                          <Badge variant="danger">Cancelled</Badge>
                          <button
                            title="Override status"
                            onClick={() => {
                              const newStatus = window.prompt(
                                `Order is Cancelled. Enter new status (${statuses.filter(s => s !== 'Cancelled').join(', ')}):`
                              );
                              if (newStatus && statuses.includes(newStatus as OrderStatus)) {
                                updateOrderStatus(order.id, newStatus as OrderStatus);
                              }
                            }}
                            className="text-[11px] text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 underline"
                          >
                            Edit
                          </button>
                        </div>
                      ) : (
                        <select
                          value={order.status}
                          onChange={(e) => updateOrderStatus(order.id, e.target.value as OrderStatus)}
                          className="bg-slate-100 dark:bg-zinc-800 rounded-md px-2 py-1 text-xs font-medium focus:outline-none cursor-pointer border border-slate-200 dark:border-zinc-700"
                        >
                          {statuses.map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      )}
                    </td>
                    <td className="py-3 px-4">
                        <button onClick={() => setExpandedRow(expandedRow === order.id ? null : order.id)}>
                            <ChevronDown className={cn("w-4 h-4 transition-transform", expandedRow === order.id ? "rotate-180" : "")} />
                        </button>
                    </td>
                  </tr>

                  {expandedRow === order.id && (
                    <tr className="bg-slate-50/20 dark:bg-zinc-800/20">
                      <td colSpan={6} className="py-3 px-6 text-xs text-slate-600 dark:text-slate-400">
                        <div className="grid grid-cols-2 gap-4">
                           <div className="space-y-1">
                                <div className="flex items-center gap-2"><MapPin className="w-3.5 h-3.5" /> <strong className="text-slate-900 dark:text-white">Address:</strong> {order.shippingAddress}, {order.city} {order.postalCode}</div>
                                <div className="flex items-center gap-2"><Phone className="w-3.5 h-3.5" /> <strong className="text-slate-900 dark:text-white">Phone:</strong> {order.customer.phone}</div>
                           </div>
                           {order.notes && (
                            <div className="flex items-start gap-2"><FileText className="w-3.5 h-3.5 mt-0.5" /> <div><strong className="text-slate-900 dark:text-white">Notes: </strong>{order.notes}</div></div>
                           )}
                           <div className="col-span-2 mt-2 pt-2 border-t border-slate-200 dark:border-zinc-700">
                             <strong>Items: </strong> {order.items.map(i => `${i.product.name} (x${i.quantity})`).join(', ')}
                           </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
