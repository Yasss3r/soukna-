'use client';

import React, { useEffect, useState } from 'react';
import {
  Search,
  Eye,
  Trash2,
  Phone,
  Calendar,
  Truck,
  Building2,
  RefreshCw,
  ShoppingBag
} from 'lucide-react';
import { Order, OrderStatus } from '@/types';
import { api } from '@/services/api';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { OrderDetailModal } from '@/components/admin/OrderDetailModal';

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await api.adminGetOrders({
        q: search || undefined,
        status: statusFilter !== 'all' ? statusFilter : undefined,
        limit: 100,
      });

      if (res.success) setOrders(res.data);
    } catch (err) {
      console.error('Failed to load orders', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [search, statusFilter]);

  const handleOpenDetail = async (id: number) => {
    try {
      const res = await api.adminGetOrder(id);
      if (res.success && res.data) {
        setSelectedOrder(res.data);
        setIsModalOpen(true);
      }
    } catch {
      alert('Failed to load order details');
    }
  };

  const statuses = [
    { key: 'all', label: 'All Orders' },
    { key: 'pending', label: 'Pending' },
    { key: 'confirmed', label: 'Confirmed' },
    { key: 'shipped', label: 'Shipped' },
    { key: 'delivered', label: 'Delivered' },
    { key: 'cancelled', label: 'Cancelled' },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-neutral-500 block mb-1">
            Fulfillment & Customers
          </span>
          <h1 className="text-3xl font-black uppercase tracking-tight text-brand-black">
            Manage Orders
          </h1>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={fetchOrders}
          disabled={loading}
          className="self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Orders</span>
        </Button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-3xl border border-neutral-200 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:max-w-md">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              placeholder="Search reference, customer name, or phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-xs bg-brand-offwhite border border-neutral-200 rounded-full focus:outline-none focus:ring-2 focus:ring-brand-black/20"
            />
          </div>

          <span className="text-xs text-neutral-500 font-semibold self-end sm:self-center">
            {orders.length} Orders Found
          </span>
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none border-t border-neutral-100 pt-3">
          {statuses.map((st) => (
            <button
              key={st.key}
              onClick={() => setStatusFilter(st.key)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                statusFilter === st.key
                  ? 'bg-brand-black text-white'
                  : 'bg-brand-stone/60 text-neutral-600 hover:bg-brand-stone'
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-4xl border border-neutral-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-xs text-neutral-500">Loading orders...</div>
        ) : orders.length === 0 ? (
          <div className="p-12 text-center text-xs text-neutral-500">No matching orders found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-brand-stone/40 border-b border-neutral-200 text-neutral-500 font-bold uppercase tracking-wider">
                  <th className="py-3.5 px-4">Reference</th>
                  <th className="py-3.5 px-4">Customer</th>
                  <th className="py-3.5 px-4">Contact Phone</th>
                  <th className="py-3.5 px-4">City / Method</th>
                  <th className="py-3.5 px-4">Total Amount</th>
                  <th className="py-3.5 px-4">Date</th>
                  <th className="py-3.5 px-4 text-center">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {orders.map((ord) => (
                  <tr
                    key={ord.id}
                    className="hover:bg-neutral-50/80 transition-colors cursor-pointer"
                    onClick={() => handleOpenDetail(ord.id)}
                  >
                    <td className="py-3.5 px-4 font-mono font-bold text-brand-black">
                      {ord.order_reference}
                    </td>

                    <td className="py-3.5 px-4">
                      <p className="font-bold text-brand-black">{ord.customer_name}</p>
                      {ord.customer_email && (
                        <p className="text-[11px] text-neutral-400">{ord.customer_email}</p>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      <a
                        href={`tel:${ord.customer_phone}`}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1.5 font-bold text-brand-black hover:underline"
                      >
                        <Phone className="w-3.5 h-3.5 text-neutral-400" />
                        {ord.customer_phone}
                      </a>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="font-medium text-neutral-700 block">{ord.city}</span>
                      <span className="text-[10px] text-neutral-400 uppercase tracking-wider font-semibold">
                        {ord.delivery_method === 'home_delivery' ? 'Home Delivery' : 'Pickup'}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 font-bold text-brand-black text-sm">
                      ${Number(ord.total_amount).toFixed(2)}
                    </td>

                    <td className="py-3.5 px-4 text-neutral-500 whitespace-nowrap">
                      {new Date(ord.created_at).toLocaleDateString()}
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      <Badge status={ord.status} size="sm" />
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenDetail(ord.id);
                        }}
                        className="p-1.5 rounded-lg hover:bg-neutral-200 text-neutral-600 transition-colors"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Order Detail Modal */}
      <OrderDetailModal
        order={selectedOrder}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onOrderUpdated={() => {
          fetchOrders();
          if (selectedOrder) handleOpenDetail(selectedOrder.id);
        }}
        onOrderDeleted={() => {
          fetchOrders();
          setIsModalOpen(false);
        }}
      />
    </div>
  );
}
