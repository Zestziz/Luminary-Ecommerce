'use client';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  Package,
  Clock,
  Truck,
  CheckCircle2,
  CheckCircle,
  PackageOpen,
  AlertCircle,
  ArrowLeft,
  ShieldAlert,
  MapPin,
  Phone,
  FileText,
  Trash2
} from 'lucide-react';
import { useUser, SignInButton } from '@clerk/nextjs';
import { getUserOrders, cancelOrder } from '@/app/actions/ecommerce';
import { deleteCustomerOrderHistory, clearAllCustomerOrderHistory } from '@/app/actions/orders';
import { Order, OrderStatus } from '@/types/ecommerce';
import { formatCurrency, formatDateTime } from '@/utils/formatters';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { cn } from '@/utils/cn';

const STEPS: { status: OrderStatus; label: string; icon: any }[] = [
  { status: 'Pending', label: 'Pending', icon: Clock },
  { status: 'Confirmed', label: 'Confirmed', icon: CheckCircle },
  { status: 'Processing', label: 'Processing', icon: PackageOpen },
  { status: 'Shipped', label: 'Shipped', icon: Truck },
  { status: 'Out for Delivery', label: 'Out for Delivery', icon: Package },
  { status: 'Delivered', label: 'Delivered', icon: CheckCircle2 },
];

function getStepIndex(status: OrderStatus) {
  switch (status) {
    case 'Pending':
      return 0;
    case 'Confirmed':
      return 1;
    case 'Processing':
      return 2;
    case 'Shipped':
      return 3;
    case 'Out for Delivery':
      return 4;
    case 'Delivered':
      return 5;
    default:
      return -1;
  }
}

function getStatusBadgeVariant(status: OrderStatus): 'warning' | 'info' | 'purple' | 'success' | 'danger' | 'default' {
  switch (status) {
    case 'Pending':
      return 'warning';
    case 'Confirmed':
      return 'info';
    case 'Processing':
      return 'info';
    case 'Shipped':
      return 'purple';
    case 'Out for Delivery':
      return 'purple';
    case 'Delivered':
      return 'success';
    case 'Cancelled':
      return 'danger';
    default:
      return 'default';
  }
}

function CancelOrderButton({ order, onCancelSuccess }: { order: Order; onCancelSuccess: () => void }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);

  const handleCancel = async () => {
    setIsCancelling(true);
    const res = await cancelOrder(order.id);
    setIsCancelling(false);
    if (res.success) {
      setIsModalOpen(false);
      onCancelSuccess();
    } else {
      alert(res.error);
    }
  };

  if (order.status === 'Cancelled') return null;

  if (order.status === 'Processing') {
    return (
      <Button variant="outline" size="sm" disabled className="text-slate-400 cursor-not-allowed">
        No longer cancellable
      </Button>
    );
  }

  if (order.status === 'Pending' || order.status === 'Confirmed') {
    return (
      <>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setIsModalOpen(true)}
          className="text-red-500 hover:text-red-600 hover:bg-red-50 border-red-200 dark:border-red-900/30"
        >
          Cancel Order
        </Button>
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title="Cancel Order"
          description={`Are you sure you want to cancel order ${order.orderNumber}? This action cannot be undone.`}
        >
          <div className="flex justify-end gap-3 mt-6">
            <Button variant="ghost" onClick={() => setIsModalOpen(false)} disabled={isCancelling}>
              Keep Order
            </Button>
            <Button variant="destructive" onClick={handleCancel} isLoading={isCancelling}>
              Yes, Cancel Order
            </Button>
          </div>
        </Modal>
      </>
    );
  }

  return null;
}

function StatusStepper({ status }: { status: OrderStatus }) {
  const currentIndex = getStepIndex(status);
  const isCancelled = status === 'Cancelled';

  if (isCancelled) {
    return (
      <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-lg text-red-600 dark:text-red-400 text-sm">
        <AlertCircle className="w-4 h-4 flex-shrink-0" />
        <span className="font-medium">This order has been cancelled.</span>
      </div>
    );
  }

  return (
    <div className="w-full py-2">
      <div className="relative flex items-center justify-between">
        <div className="absolute left-0 top-1/2 -translate-y-1/2 h-1 w-full bg-slate-200 dark:bg-zinc-800 -z-0" />
        <div
          className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-slate-900 dark:bg-slate-100 transition-all duration-500 -z-0"
          style={{ width: `${(Math.max(0, currentIndex) / (STEPS.length - 1)) * 100}%` }}
        />

        {STEPS.map((step, idx) => {
          const isDone = idx <= currentIndex;
          const isCurrent = idx === currentIndex;
          const Icon = step.icon;

          return (
            <div key={step.status} className="flex flex-col items-center gap-1 relative z-10">
              <div
                className={cn(
                  'w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all duration-300',
                  isDone
                    ? 'bg-slate-900 text-white border-slate-900 dark:bg-slate-100 dark:text-slate-900 dark:border-slate-100'
                    : 'bg-white text-slate-400 border-slate-300 dark:bg-zinc-900 dark:border-zinc-700',
                  isCurrent && 'ring-4 ring-slate-900/20 dark:ring-slate-100/20'
                )}
              >
                <Icon className="w-4 h-4" />
              </div>
              <span
                className={cn(
                  'text-[11px] font-medium hidden sm:inline-block text-center whitespace-nowrap',
                  isDone
                    ? 'text-slate-900 dark:text-slate-100'
                    : 'text-slate-400 dark:text-zinc-600'
                )}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function OrdersPage() {
  const router = useRouter();
  const { user, isLoaded, isSignedIn } = useUser();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  // Bulk Selection & Deletion State
  const [selectedOrderIds, setSelectedOrderIds] = useState<Set<string>>(new Set());
  const [isBulkDeleteModalOpen, setIsBulkDeleteModalOpen] = useState(false);
  const [isClearHistoryModalOpen, setIsClearHistoryModalOpen] = useState(false);
  const [isActionPending, setIsActionPending] = useState(false);

  const fetchOrders = React.useCallback(() => {
    if (!user) return;
    setLoading(true);
    const email = user.primaryEmailAddress?.emailAddress;
    getUserOrders(user.id, email).then((res) => {
      setOrders(res);
      setLoading(false);
    });
  }, [user]);

  useEffect(() => {
    if (!isLoaded) return;
    if (!isSignedIn) {
      setLoading(false);
      return;
    }
    fetchOrders();
  }, [isLoaded, isSignedIn, fetchOrders]);

  const allSelected = orders.length > 0 && selectedOrderIds.size === orders.length;

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedOrderIds(new Set());
    } else {
      setSelectedOrderIds(new Set(orders.map((o) => o.id)));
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
    setIsActionPending(true);
    const res = await deleteCustomerOrderHistory(Array.from(selectedOrderIds));
    setIsActionPending(false);
    if (res.success) {
      setIsBulkDeleteModalOpen(false);
      setSelectedOrderIds(new Set());
      fetchOrders();
    } else {
      alert(res.error);
    }
  };

  const handleClearHistory = async () => {
    setIsActionPending(true);
    const res = await clearAllCustomerOrderHistory();
    setIsActionPending(false);
    if (res.success) {
      setIsClearHistoryModalOpen(false);
      setSelectedOrderIds(new Set());
      fetchOrders();
    } else {
      alert(res.error);
    }
  };

  if (!isLoaded || loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-zinc-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-900 dark:border-slate-100" />
      </div>
    );
  }

  if (!isSignedIn) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-zinc-950 flex flex-col items-center justify-center px-4 gap-4">
        <ShieldAlert className="w-12 h-12 text-slate-400" />
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Sign In to View Orders</h2>
        <p className="text-sm text-slate-500 max-w-sm text-center">
          Please log in with your account to view your order history and live delivery tracking.
        </p>
        <SignInButton mode="modal">
          <Button>Sign In</Button>
        </SignInButton>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-zinc-950 pb-16">
      {/* Top Header */}
      <div className="border-b border-slate-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900 px-4 sm:px-6 py-4">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push('/')}
              className="p-1 text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-xl font-bold text-slate-900 dark:text-white">My Orders</h1>
              <p className="text-xs text-slate-500">Track and manage your recent purchases</p>
            </div>
          </div>

          <div className="flex items-center flex-wrap gap-2">
            {selectedOrderIds.size > 0 && (
              <Button
                variant="destructive"
                size="sm"
                onClick={() => setIsBulkDeleteModalOpen(true)}
                isLoading={isActionPending}
                className="gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete Selected ({selectedOrderIds.size})
              </Button>
            )}
            {orders.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsClearHistoryModalOpen(true)}
                isLoading={isActionPending}
              >
                Clear All History
              </Button>
            )}
            <Button variant="outline" size="sm" onClick={() => router.push('/')}>
              Shop More
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-800 gap-4 text-center px-4">
            <Package className="w-14 h-14 text-slate-300 dark:text-zinc-700" />
            <div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">No Orders Found</h3>
              <p className="text-sm text-slate-500 mt-1 max-w-xs">
                You haven't placed any orders yet or your order history is clear. Browse our collection to make your first purchase!
              </p>
            </div>
            <Button onClick={() => router.push('/')}>Start Shopping</Button>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between pb-1 px-1">
              <label className="flex items-center gap-2 cursor-pointer select-none text-sm text-slate-600 dark:text-slate-400 font-medium">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={toggleSelectAll}
                  className="rounded border-slate-300 text-slate-900 focus:ring-slate-900 w-4 h-4 cursor-pointer"
                />
                <span>Select All Orders</span>
              </label>
              {selectedOrderIds.size > 0 && (
                <span className="text-xs text-slate-400">
                  {selectedOrderIds.size} of {orders.length} selected
                </span>
              )}
            </div>

            {orders.map((order) => (
              <motion.div
                key={order.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className={cn(
                  'bg-white dark:bg-zinc-900 border rounded-2xl overflow-hidden shadow-sm transition-colors',
                  selectedOrderIds.has(order.id)
                    ? 'border-slate-900 dark:border-slate-400 ring-1 ring-slate-900/10 dark:ring-slate-400/10'
                    : 'border-slate-200 dark:border-zinc-800'
                )}
              >
                {/* Order Header */}
                <div className="p-5 sm:p-6 bg-slate-50/50 dark:bg-zinc-800/30 border-b border-slate-100 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <input
                      type="checkbox"
                      checked={selectedOrderIds.has(order.id)}
                      onChange={() => toggleSelectOrder(order.id)}
                      className="rounded border-slate-300 text-slate-900 focus:ring-slate-900 w-4 h-4 cursor-pointer"
                    />
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
                      <div>
                        <span className="text-xs text-slate-400 uppercase tracking-wider block">Order ID</span>
                        <span className="font-bold text-slate-900 dark:text-white font-mono">
                          {order.orderNumber}
                        </span>
                      </div>
                      <div>
                        <span className="text-xs text-slate-400 uppercase tracking-wider block">Date Placed</span>
                        <span className="text-slate-600 dark:text-slate-300">
                          {formatDateTime(order.createdAt)}
                        </span>
                      </div>
                      <div>
                        <span className="text-xs text-slate-400 uppercase tracking-wider block">Total Amount</span>
                        <span className="font-bold text-slate-900 dark:text-white">
                          {formatCurrency(order.totalAmount)}
                        </span>
                      </div>
                      <div>
                        <span className="text-xs text-slate-400 uppercase tracking-wider block">Payment</span>
                        <span className="text-slate-600 dark:text-slate-300">
                          {order.paymentMethod || 'Cash on Delivery'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <CancelOrderButton order={order} onCancelSuccess={fetchOrders} />
                    <Badge
                      variant={getStatusBadgeVariant(order.status)}
                      className="px-3 py-1 text-xs"
                    >
                      {order.status}
                    </Badge>
                  </div>
                </div>

                {/* Status Stepper */}
                <div className="p-5 sm:p-6 border-b border-slate-100 dark:border-zinc-800">
                  <StatusStepper status={order.status} />
                </div>

                {/* Items List */}
                <div className="p-5 sm:p-6 space-y-4">
                  <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Items Ordered ({order.items.reduce((s, i) => s + i.quantity, 0)})
                  </h4>
                  <div className="divide-y divide-slate-100 dark:divide-zinc-800">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
                        <img
                          src={item.product.images?.[0] || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30'}
                          alt={item.product.name}
                          className="w-14 h-14 rounded-lg object-cover border border-slate-100 dark:border-zinc-800 flex-shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                            {item.product.name}
                          </p>
                          <p className="text-xs text-slate-400 mt-0.5">
                            Qty: {item.quantity} × {formatCurrency(item.product.price)}
                          </p>
                        </div>
                        <span className="text-sm font-semibold text-slate-900 dark:text-white">
                          {formatCurrency(item.product.price * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Delivery Information Accordion / Card Details */}
                  {(order.shippingAddress || order.customer.phone || order.notes) && (
                    <div className="mt-4 pt-4 border-t border-slate-100 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-800/20 rounded-xl p-4 text-xs space-y-2 text-slate-600 dark:text-slate-400">
                      {order.shippingAddress && (
                        <div className="flex items-start gap-2">
                          <MapPin className="w-3.5 h-3.5 text-slate-400 mt-0.5 flex-shrink-0" />
                          <span>
                            <strong className="text-slate-700 dark:text-slate-300">Delivery Address: </strong>
                            {order.shippingAddress}{order.city ? `, ${order.city}` : ''}{order.postalCode ? ` - ${order.postalCode}` : ''}
                          </span>
                        </div>
                      )}
                      {order.customer.phone && (
                        <div className="flex items-center gap-2">
                          <Phone className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                          <span>
                            <strong className="text-slate-700 dark:text-slate-300">Phone: </strong>
                            {order.customer.phone}
                          </span>
                        </div>
                      )}
                      {order.notes && (
                        <div className="flex items-start gap-2">
                          <FileText className="w-3.5 h-3.5 text-slate-400 mt-0.5 flex-shrink-0" />
                          <span>
                            <strong className="text-slate-700 dark:text-slate-300">Notes: </strong>
                            {order.notes}
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </>
        )}
      </div>

      {/* Confirmation Modals */}
      <Modal
        isOpen={isBulkDeleteModalOpen}
        onClose={() => setIsBulkDeleteModalOpen(false)}
        title="Remove Selected Orders from History"
        description={`Are you sure you want to remove ${selectedOrderIds.size} selected order(s) from your order history? They will no longer appear in your purchase tracking.`}
      >
        <div className="flex justify-end gap-3 mt-6">
          <Button variant="ghost" onClick={() => setIsBulkDeleteModalOpen(false)} disabled={isActionPending}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={handleDeleteSelected} isLoading={isActionPending}>
            Yes, Remove
          </Button>
        </div>
      </Modal>

      <Modal
        isOpen={isClearHistoryModalOpen}
        onClose={() => setIsClearHistoryModalOpen(false)}
        title="Clear All Order History"
        description="Are you sure you want to clear your entire order history? All past orders will be removed from your view."
      >
        <div className="flex justify-end gap-3 mt-6">
          <Button variant="ghost" onClick={() => setIsClearHistoryModalOpen(false)} disabled={isActionPending}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={handleClearHistory} isLoading={isActionPending}>
            Yes, Clear All
          </Button>
        </div>
      </Modal>
    </div>
  );
}
