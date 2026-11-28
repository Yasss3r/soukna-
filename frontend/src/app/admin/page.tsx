'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Package,
  ShoppingBag,
  Clock,
  CheckCircle,
  Truck,
  DollarSign,
  AlertTriangle,
  ArrowRight,
  Eye,
  RefreshCw
} from 'lucide-react';
import { DashboardData, Order } from '@/types';
import { api } from '@/services/api';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { OrderDetailModal } from '@/components/admin/OrderDetailModal';

export default function AdminDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const res = await api.adminGetDashboard();
      if (res.success && res.data) {
        setData(res.data);
      }
    } catch (err) {
      console.error('Failed to load dashboard data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleViewOrder = async (orderId: number) => {
    try {
      const res = await api.adminGetOrder(orderId);
      if (res.success && res.data) {
        setSelectedOrder(res.data);
        setIsModalOpen(true);
      }
    } catch {
      alert('Could not load order details');
    }
  };

  const stats = data?.stats;

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-neutral-500 block mb-1">
            Store Performance
          </span>
          <h1 className="text-3xl font-black uppercase tracking-tight text-brand-black">
            Dashboard Overview
          </h1>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={fetchDashboard}
          disabled={loading}
          className="self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Data</span>
        </Button>
      </div>

      {/* 6 Key Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {/* Total Products */}
        <div className="bg-white p-5 rounded-3xl border border-neutral-200 shadow-sm space-y-2">
          <div className="w-8 h-8 rounded-xl bg-brand-stone flex items-center justify-center text-brand-black">
            <Package className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 block">
              Products
            </span>
            <span className="text-2xl font-black text-brand-black">
              {loading ? '—' : (stats?.total_products ?? 0)}
            </span>
          </div>
        </div>

        {/* Total Orders */}
        <div className="bg-white p-5 rounded-3xl border border-neutral-200 shadow-sm space-y-2">
          <div className="w-8 h-8 rounded-xl bg-brand-stone flex items-center justify-center text-brand-black">
            <ShoppingBag className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 block">
              Total Orders
            </span>
            <span className="text-2xl font-black text-brand-black">
              {loading ? '—' : (stats?.total_orders ?? 0)}
            </span>
          </div>
        </div>

        {/* Pending Orders (Action Needed) */}
        <div className="bg-amber-50 p-5 rounded-3xl border border-amber-200 shadow-sm space-y-2">
          <div className="w-8 h-8 rounded-xl bg-amber-200 flex items-center justify-center text-amber-900">
            <Clock className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800 block">
              To Confirm
            </span>
            <span className="text-2xl font-black text-amber-950">
              {loading ? '—' : (stats?.pending_orders ?? 0)}
            </span>
          </div>
        </div>

        {/* Confirmed Orders */}
        <div className="bg-white p-5 rounded-3xl border border-neutral-200 shadow-sm space-y-2">
          <div className="w-8 h-8 rounded-xl bg-sky-100 flex items-center justify-center text-sky-800">
            <CheckCircle className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 block">
              Confirmed
            </span>
            <span className="text-2xl font-black text-brand-black">
              {loading ? '—' : (stats?.confirmed_orders ?? 0)}
            </span>
          </div>
        </div>

        {/* Delivered Orders */}
        <div className="bg-white p-5 rounded-3xl border border-neutral-200 shadow-sm space-y-2">
          <div className="w-8 h-8 rounded-xl bg-brand-lime flex items-center justify-center text-brand-black">
            <Truck className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 block">
              Delivered
            </span>
            <span className="text-2xl font-black text-brand-black">
              {loading ? '—' : (stats?.delivered_orders ?? 0)}
            </span>
          </div>
        </div>

        {/* Delivered Revenue */}
        <div className="bg-brand-black text-white p-5 rounded-3xl border border-neutral-800 shadow-sm space-y-2">
          <div className="w-8 h-8 rounded-xl bg-neutral-800 flex items-center justify-center text-brand-lime">
            <DollarSign className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 block">
              Total Revenue
            </span>
            <span className="text-2xl font-black text-white">
              {loading ? '—' : `$${Number(stats?.total_revenue || 0).toFixed(2)}`}
            </span>
          </div>
        </div>
      </div>

      {/* Main Grid: Recent Orders (8 cols) & Low Stock Alert (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Recent Orders Table (8 cols) */}
        <div className="lg:col-span-8 bg-white p-6 sm:p-8 rounded-4xl border border-neutral-200 shadow-sm space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-neutral-100">
            <div>
              <h2 className="text-base font-bold text-brand-black uppercase tracking-wider">
                Recent Orders
              </h2>
              <p className="text-xs text-neutral-500">
                Latest customer purchases awaiting confirmation or fulfillment
              </p>
            </div>
            <Link
              href="/admin/orders"
              className="text-xs font-bold text-brand-black flex items-center gap-1 hover:underline"
            >
              <span>All Orders</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {!data?.recent_orders || data.recent_orders.length === 0 ? (
            <p className="text-xs text-neutral-400 py-6 text-center">No orders placed yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-neutral-100 text-neutral-400 font-bold uppercase tracking-wider">
                    <th className="pb-3">Reference</th>
                    <th className="pb-3">Customer</th>
                    <th className="pb-3">Phone</th>
                    <th className="pb-3">Total</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {data.recent_orders.map((ord) => (
                    <tr key={ord.id} className="hover:bg-neutral-50 transition-colors">
                      <td className="py-3 font-mono font-bold text-brand-black">
                        {ord.order_reference}
                      </td>
                      <td className="py-3 font-medium text-brand-black">
                        {ord.customer_name}
                      </td>
                      <td className="py-3 text-neutral-600 font-mono">
                        {ord.customer_phone}
                      </td>
                      <td className="py-3 font-bold text-brand-black">
                        ${Number(ord.total_amount).toFixed(2)}
                      </td>
                      <td className="py-3">
                        <Badge status={ord.status} size="sm" />
                      </td>
                      <td className="py-3 text-right">
                        <button
                          onClick={() => handleViewOrder(ord.id)}
                          className="p-1.5 rounded-lg hover:bg-neutral-200 text-neutral-600 transition-colors"
                          title="View Order"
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

        {/* Low Stock Alerts (4 cols) */}
        <div className="lg:col-span-4 bg-white p-6 sm:p-8 rounded-4xl border border-neutral-200 shadow-sm space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-neutral-100">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              <h2 className="text-base font-bold text-brand-black uppercase tracking-wider">
                Low Stock ({data?.low_stock_products.length || 0})
              </h2>
            </div>
            <Link
              href="/admin/products"
              className="text-xs font-bold text-brand-black hover:underline"
            >
              Manage
            </Link>
          </div>

          {!data?.low_stock_products || data.low_stock_products.length === 0 ? (
            <p className="text-xs text-neutral-400 py-6 text-center">
              All inventory levels are healthy!
            </p>
          ) : (
            <div className="space-y-3">
              {data.low_stock_products.map((item) => (
                <div
                  key={item.id}
                  className="p-3 bg-brand-offwhite rounded-2xl border border-brand-stone flex items-center justify-between text-xs"
                >
                  <div className="truncate pr-2">
                    <p className="font-bold text-brand-black truncate">{item.name}</p>
                    <p className="text-[11px] text-neutral-500">${Number(item.price).toFixed(2)}</p>
                  </div>
                  <span
                    className={`font-black px-2.5 py-1 rounded-full text-[11px] flex-shrink-0 ${
                      item.stock_quantity === 0
                        ? 'bg-rose-100 text-rose-800'
                        : 'bg-amber-100 text-amber-900'
                    }`}
                  >
                    {item.stock_quantity === 0 ? 'Out of stock' : `${item.stock_quantity} left`}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Order Detail Modal */}
      <OrderDetailModal
        order={selectedOrder}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onOrderUpdated={() => {
          fetchDashboard();
          if (selectedOrder) handleViewOrder(selectedOrder.id);
        }}
        onOrderDeleted={() => {
          fetchDashboard();
          setIsModalOpen(false);
        }}
      />
    </div>
  );
}
