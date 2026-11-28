'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  CheckCircle2,
  PhoneCall,
  Copy,
  Check,
  ShoppingBag,
  ArrowRight,
  ArrowLeft,
  Clock,
  ShieldCheck,
  Truck
} from 'lucide-react';
import { Order } from '@/types';
import { api } from '@/services/api';
import { useLanguage } from '@/context/LanguageContext';
import { Button } from '@/components/ui/Button';

function OrderSuccessContent() {
  const searchParams = useSearchParams();
  const ref = searchParams.get('ref') || '';
  const { t, isRtl, formatPrice } = useLanguage();

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!ref) {
      setLoading(false);
      return;
    }

    api.getOrderByRef(ref)
      .then((res) => {
        if (res.success && res.data) {
          setOrder(res.data);
        }
      })
      .catch((err) => console.error('Failed to load order info', err))
      .finally(() => setLoading(false));
  }, [ref]);

  const handleCopy = () => {
    if (ref) {
      navigator.clipboard.writeText(ref);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-20">
      <div className="bg-white rounded-3xl sm:rounded-4xl p-5 sm:p-12 border border-neutral-200 shadow-float text-center space-y-6 sm:space-y-8">
        {/* Animated Check Icon */}
        <div className="w-16 h-16 sm:w-20 sm:h-20 bg-brand-lime rounded-full flex items-center justify-center mx-auto text-brand-black shadow-lg">
          <CheckCircle2 className="w-8 h-8 sm:w-10 sm:h-10 stroke-[2.5]" />
        </div>

        {/* Heading & Reassurance */}
        <div className="space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-neutral-400 block">
            {t.topNotice}
          </span>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-brand-black">
            {t.orderSuccessTitle}
          </h1>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-xs sm:text-sm font-bold">
            <PhoneCall className="w-4 h-4 text-amber-800 animate-bounce" />
            <span>{t.orderSuccessBanner}</span>
          </div>
        </div>

        {/* Order Reference Box */}
        <div className="bg-brand-offwhite rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-brand-stone max-w-md mx-auto space-y-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
            {t.orderReference}
          </span>
          <div className="flex items-center justify-center gap-3">
            <code className="text-lg sm:text-2xl font-black text-brand-black tracking-wider font-mono">
              {ref || 'ORD-REFERENCE'}
            </code>
            <button
              onClick={handleCopy}
              className="p-2 rounded-xl bg-white border border-neutral-200 hover:bg-neutral-50 transition-colors text-neutral-600"
              title={t.copyRef}
            >
              {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
          <p className="text-[11px] text-neutral-400">
            {t.keepRefNotice}
          </p>
        </div>

        {/* Order Details (if fetched) */}
        {order && (
          <div className="text-start pt-6 border-t border-neutral-200 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500">
              {t.orderDetails}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-brand-offwhite p-4 rounded-2xl border border-neutral-200">
              <div>
                <span className="text-neutral-500 block">{t.customerName}</span>
                <strong className="text-xs sm:text-sm font-bold text-brand-black">{order.customer_name}</strong>
              </div>
              <div>
                <span className="text-neutral-500 block">{t.contactPhone}</span>
                <strong className="text-xs sm:text-sm font-bold text-brand-black font-mono">{order.customer_phone}</strong>
              </div>
              <div>
                <span className="text-neutral-500 block">{t.deliveryAddressLabel}</span>
                <span className="font-medium text-neutral-800">{order.delivery_address}, {order.city}</span>
              </div>
              <div>
                <span className="text-neutral-500 block">{t.paymentMethod}</span>
                <span className="font-bold text-emerald-700">{t.paymentMethodCod}</span>
              </div>
            </div>

            {/* Items */}
            {order.items && order.items.length > 0 && (
              <div className="space-y-2 pt-2">
                <span className="text-xs font-semibold text-neutral-500">{t.itemsOrdered}:</span>
                <div className="divide-y divide-neutral-100">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between py-2 text-xs">
                      <span className="font-medium text-brand-black">
                        {item.product_name} <span className="text-neutral-400">× {item.quantity}</span>
                      </span>
                      <span className="font-bold text-brand-black">{formatPrice(item.subtotal)}</span>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between pt-3 border-t border-neutral-200 text-sm font-black text-brand-black">
                  <span>{t.total} ({t.payOnDeliveryBadge})</span>
                  <span className="text-base font-extrabold text-emerald-800">{formatPrice(order.total_amount)}</span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Perks row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-neutral-600 pt-6 border-t border-neutral-100 font-medium">
          <div className="flex items-center justify-center gap-2">
            <Clock className="w-4 h-4 text-brand-black" />
            <span>{t.callInHours}</span>
          </div>
          <div className="flex items-center justify-center gap-2">
            <ShieldCheck className="w-4 h-4 text-brand-black" />
            <span>{t.inspectBeforePay}</span>
          </div>
          <div className="flex items-center justify-center gap-2">
            <Truck className="w-4 h-4 text-brand-black" />
            <span>{t.fastDispatch}</span>
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-2">
          <Link href="/products">
            <Button variant="primary" size="lg" className="font-bold w-full sm:w-auto">
              <span>{t.continueShopping}</span>
              <ArrowIcon className="w-4 h-4 ml-2 rtl:mr-2" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function OrderSuccessPage() {
  return (
    <Suspense fallback={<div className="max-w-3xl mx-auto px-4 py-20 text-center text-xs">Loading...</div>}>
      <OrderSuccessContent />
    </Suspense>
  );
}
