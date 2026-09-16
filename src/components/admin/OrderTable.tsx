'use client';

import React, { useState } from 'react';
import { useStore } from '@/context/StoreContext';
import { Order, OrderStatus } from '@/types/ecommerce';
import { formatCurrency, formatDateTime } from '@/utils/formatters';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Search, ChevronDown, MapPin, Phone, FileText, Trash2 } from 'lucide-react';
import { cn } from '@/utils/cn';
import { deleteAdminOrders, clearAllAdminOrders } from '@/app/actions/orders';

export function OrderTable() {
  const { orders, updateOrderStatus, refreshOrders } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  // Bulk Selection State
  const [selectedOrderIds, setSelectedOrderIds] = useState<Set<string>>(new Set());
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [isClearModalOpen, setIsClearModalOpen] = useState(false);
  const [isClearing, setIsClearing] = useState(false);

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.customer.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const allSelected = filteredOrders.length > 0 && selectedOrderIds.size === filteredOrders.length;
  const isIndeterminate = selectedOrderIds.size > 0 && selectedOrderIds.size < filteredOrders.length;

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedOrderIds(new Set());
    } else {
      setSelectedOrderIds(new Set(filteredOrders.map(o => o.id)));
    }
  };

  const toggleSelectOrder = (id: string) => {
    const newSelected = new Set(selectedOrderIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedOrderIds(newSelected);
  };

  const handleDeleteSelected = async () => {
    setIsDeleting(true);
    const res = await deleteAdminOrders(Array.from(selectedOrderIds));
    setIsDeleting(false);
    if (res.success) {
      setIsDeleteModalOpen(false);
      setSelectedOrderIds(new Set());
      await refreshOrders();
    } else {
      alert(res.error);
    }
  };

  const handleClearHistory = async () => {
    setIsClearing(true);
    const res = await clearAllAdminOrders();
    setIsClearing(false);
    if (res.success) {
      setIsClearModalOpen(false);
      setSelectedOrderIds(new Set());
      await refreshOrders();
    } else {
      alert(res.error);
    }
  };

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
        <div className="flex flex-col gap-2">
          <CardTitle>Orders ({filteredOrders.length})</CardTitle>
          {selectedOrderIds.size > 0 && (
            <div className="flex items-center gap-2">
              <Badge variant="info">{selectedOrderIds.size} selected</Badge>
              <Button variant="destructive" size="sm" onClick={() => setIsDeleteModalOpen(true)} className="gap-2">
                <Trash2 className="w-3.5 h-3.5" />
                Delete Selected
              </Button>
            </div>
          )}
        </div>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
          <Button variant="outline" size="sm" onClick={() => setIsClearModalOpen(true)} className="gap-2">
            Clear History
          </Button>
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
                <th className="py-3 px-4">
                   <input
                     type="checkbox"
                     checked={allSelected}
                     ref={el => { if (el) el.indeterminate = isIndeterminate }}
                     onChange={toggleSelectAll}
                     className="rounded border-slate-300 text-slate-900 focus:ring-slate-900"
                   />
                </th>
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
                    <td className="py-3 px-4">
                      <input
                        type="checkbox"
                        checked={selectedOrderIds.has(order.id)}
                        onChange={() => toggleSelectOrder(order.id)}
                        className="rounded border-slate-300 text-slate-900 focus:ring-slate-900"
                      />
                    </td>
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
                      <td colSpan={7} className="py-3 px-6 text-xs text-slate-600 dark:text-slate-400">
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
      {/* Modals */}
      <Modal
          isOpen={isDeleteModalOpen}
          onClose={() => setIsDeleteModalOpen(false)}
          title="Delete Selected Orders"
          description={`Are you sure you want to permanently delete the ${selectedOrderIds.size} selected orders from the database? This action cannot be undone.`}
        >
          <div className="flex justify-end gap-3 mt-6">
            <Button variant="ghost" onClick={() => setIsDeleteModalOpen(false)} disabled={isDeleting}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeleteSelected} isLoading={isDeleting}>
              Yes, Delete
            </Button>
          </div>
        </Modal>

        <Modal
          isOpen={isClearModalOpen}
          onClose={() => setIsClearModalOpen(false)}
          title="Clear Order History"
          description="Are you sure you want to permanently delete all completed or cancelled orders from the database?"
        >
          <div className="flex justify-end gap-3 mt-6">
            <Button variant="ghost" onClick={() => setIsClearModalOpen(false)} disabled={isClearing}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleClearHistory} isLoading={isClearing}>
              Yes, Clear All
            </Button>
          </div>
        </Modal>
    </Card>
  );
}
