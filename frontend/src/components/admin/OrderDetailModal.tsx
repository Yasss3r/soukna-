'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import {
  Phone,
  Mail,
  MapPin,
  Calendar,
  Save,
  Trash2,
  CheckCircle2,
  Clock,
  Truck,
  Building2,
  FileText
} from 'lucide-react';
import { Order, OrderStatus } from '@/types';
import { api } from '@/services/api';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Select } from '@/components/ui/Select';

interface OrderDetailModalProps {
  order: Order | null;
  isOpen: boolean;
  onClose: () => void;
  onOrderUpdated: () => void;
  onOrderDeleted: () => void;
}

export const OrderDetailModal: React.FC<OrderDetailModalProps> = ({
  order,
  isOpen,
  onClose,
  onOrderUpdated,
  onOrderDeleted,
}) => {
  if (!order) return null;

  const [status, setStatus] = useState<OrderStatus>(order.status);
  const [adminNotes, setAdminNotes] = useState<string>(order.admin_notes || '');
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const statusOptions = [
    { value: 'pending', label: 'Pending Confirmation' },
    { value: 'confirmed', label: 'Confirmed (Phone verified)' },
    { value: 'shipped', label: 'Shipped (Out for delivery)' },
    { value: 'delivered', label: 'Delivered (Cash Collected)' },
    { value: 'cancelled', label: 'Cancelled' },
  ];

  const handleUpdate = async () => {
    setIsUpdating(true);
    setSaveSuccess(false);
    try {
      const res = await api.adminUpdateOrderStatus(order.id, status, adminNotes);
      if (res.success) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 2000);
        onOrderUpdated();
      }
    } catch (err) {
      alert('Failed to update order status');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const res = await api.adminDeleteOrder(order.id);
      if (res.success) {
        onOrderDeleted();
        onClose();
      }
    } catch (err) {
      alert('Failed to delete order');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidth="2xl">
      <div className="space-y-6">
        {/* Header bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-neutral-100 gap-2">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono font-bold text-lg text-brand-black">
                {order.order_reference}
              </span>
              <Badge status={order.status} size="sm" />
            </div>
            <div className="flex items-center gap-2 text-xs text-neutral-400 mt-1">
              <Calendar className="w-3.5 h-3.5" />
              <span>{new Date(order.created_at).toLocaleString()}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {order.delivery_method === 'home_delivery' ? (
              <span className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-brand-stone text-brand-black font-semibold">
                <Truck className="w-3.5 h-3.5" /> Home Delivery
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-brand-stone text-brand-black font-semibold">
                <Building2 className="w-3.5 h-3.5" /> Store Pickup
              </span>
            )}
          </div>
        </div>

        {/* Customer Information Grid */}
        <div className="bg-brand-offwhite p-4 rounded-2xl border border-brand-stone space-y-3 text-xs">
          <h4 className="font-bold uppercase tracking-wider text-neutral-600">
            Customer & Delivery Information
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-neutral-800">
            <div>
              <span className="text-neutral-500 block">Full Name:</span>
              <strong className="text-sm font-bold text-brand-black">{order.customer_name}</strong>
            </div>

            <div>
              <span className="text-neutral-500 block">Phone Number (Tap to call):</span>
              <a
                href={`tel:${order.customer_phone}`}
                className="text-sm font-bold text-brand-black hover:text-brand-lime hover:underline flex items-center gap-1.5"
              >
                <Phone className="w-3.5 h-3.5 text-brand-black" />
                {order.customer_phone}
              </a>
            </div>

            <div>
              <span className="text-neutral-500 block">Email Address:</span>
              <span className="font-medium">{order.customer_email || 'Not provided'}</span>
            </div>

            <div>
              <span className="text-neutral-500 block">City / Town:</span>
              <span className="font-medium">{order.city}</span>
            </div>

            <div className="sm:col-span-2">
              <span className="text-neutral-500 block">Delivery Address:</span>
              <p className="font-medium text-brand-black">{order.delivery_address}</p>
            </div>

            {order.notes && (
              <div className="sm:col-span-2 p-3 bg-white rounded-xl border border-neutral-200">
                <span className="text-neutral-500 block font-semibold">Customer Notes:</span>
                <p className="italic text-neutral-700">{order.notes}</p>
              </div>
            )}
          </div>
        </div>

        {/* Ordered Items List */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-600">
            Ordered Products ({order.items?.length || 0})
          </h4>
          <div className="border border-neutral-200 rounded-2xl overflow-hidden divide-y divide-neutral-100">
            {order.items?.map((item, idx) => (
              <div key={idx} className="p-3 flex items-center justify-between text-xs hover:bg-neutral-50">
                <div className="flex items-center gap-3">
                  <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-brand-stone flex-shrink-0">
                    <Image
                      src={item.product_image || 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=300&q=80'}
                      alt={item.product_name}
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  </div>
                  <div>
                    <p className="font-bold text-brand-black">{item.product_name}</p>
                    <p className="text-neutral-500">
                      ${Number(item.product_price).toFixed(2)} × {item.quantity}
                    </p>
                  </div>
                </div>
                <span className="font-bold text-brand-black text-sm">
                  ${Number(item.subtotal).toFixed(2)}
                </span>
              </div>
            ))}
          </div>

          <div className="p-4 bg-brand-offwhite rounded-2xl border border-brand-stone space-y-1.5 text-xs text-neutral-700">
            <div className="flex justify-between">
              <span>Items Subtotal:</span>
              <span className="font-semibold">${Number(order.subtotal).toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Delivery Fee:</span>
              <span className="font-semibold">${Number(order.delivery_fee).toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm font-black text-brand-black pt-2 border-t border-neutral-200">
              <span>Total Amount (Cash Due):</span>
              <span className="text-base font-black text-emerald-800">
                ${Number(order.total_amount).toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        {/* Status Update & Admin Notes */}
        <div className="space-y-4 pt-4 border-t border-neutral-200">
          <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-600">
            Update Status & Internal Notes
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Order Status"
              options={statusOptions}
              value={status}
              onChange={(e) => setStatus(e.target.value as OrderStatus)}
            />

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-1.5">
                Admin Notes (Internal)
              </label>
              <textarea
                rows={2}
                placeholder="Log phone calls, customer requests, dispatch times..."
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-neutral-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-brand-black/20"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <div>
              {!showConfirmDelete ? (
                <button
                  type="button"
                  onClick={() => setShowConfirmDelete(true)}
                  className="text-xs text-neutral-400 hover:text-brand-danger flex items-center gap-1 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete Order
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-brand-danger font-semibold">Confirm delete?</span>
                  <Button
                    size="sm"
                    variant="danger"
                    isLoading={isDeleting}
                    onClick={handleDelete}
                  >
                    Yes, Delete
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setShowConfirmDelete(false)}
                  >
                    Cancel
                  </Button>
                </div>
              )}
            </div>

            <div className="flex items-center gap-3">
              {saveSuccess && (
                <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" /> Changes Saved
                </span>
              )}
              <Button
                variant="primary"
                size="sm"
                isLoading={isUpdating}
                onClick={handleUpdate}
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Updates</span>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
};
