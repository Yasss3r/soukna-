'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import {
  PhoneCall,
  Truck,
  Building2,
  ShieldCheck,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useLanguage } from '@/context/LanguageContext';
import { api } from '@/services/api';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

const TUNISIAN_GOVERNORATES = [
  'تونس (Tunis)',
  'أريانة (Ariana)',
  'بن عروس (Ben Arous)',
  'منوبة (Manouba)',
  'نابل (Nabeul)',
  'زغوان (Zaghouan)',
  'بنزرت (Bizerte)',
  'باجة (Béja)',
  'جندوبة (Jendouba)',
  'الكاف (Le Kef)',
  'سليانة (Siliana)',
  'سوسة (Sousse)',
  'المنستير (Monastir)',
  'المهدية (Mahdia)',
  'صفاقس (Sfax)',
  'القيروان (Kairouan)',
  'القصرين (Kasserine)',
  'سيدي بوزيد (Sidi Bouzid)',
  'قابس (Gabès)',
  'مدنين (Médenine)',
  'تطاوين (Tataouine)',
  'قفصة (Gafsa)',
  'توزر (Tozeur)',
  'قبلي (Kébili)'
];

export default function CheckoutPage() {
  const router = useRouter();
  const {
    items,
    subtotal,
    deliveryFee,
    total,
    deliveryMethod,
    setDeliveryMethod,
    clearCart,
  } = useCart();
  const { t, formatPrice } = useLanguage();

  const [formData, setFormData] = useState({
    customer_name: '',
    customer_phone: '',
    customer_email: '',
    delivery_address: '',
    city: TUNISIAN_GOVERNORATES[0],
    notes: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  React.useEffect(() => {
    if (items.length === 0) {
      router.replace('/products');
    }
  }, [items, router]);

  if (items.length === 0) {
    return null;
  }

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!formData.customer_name.trim()) errs.customer_name = t.fullName;
    if (!formData.customer_phone.trim()) {
      errs.customer_phone = t.phone;
    } else if (formData.customer_phone.trim().length < 8) {
      errs.customer_phone = t.phoneHelper;
    }
    if (!formData.city.trim()) errs.city = t.governorateCity;

    if (formData.customer_email.trim() && !/^\S+@\S+\.\S+$/.test(formData.customer_email)) {
      errs.customer_email = 'Invalid email';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);

    if (!validate()) return;

    try {
      setIsSubmitting(true);
      const payload = {
        customer_name: formData.customer_name,
        customer_phone: formData.customer_phone,
        customer_email: formData.customer_email || undefined,
        delivery_address: formData.delivery_address,
        city: formData.city,
        delivery_method: deliveryMethod,
        notes: formData.notes || undefined,
        items: items.map((i) => ({
          product_id: i.product.id,
          quantity: i.quantity,
        })),
      };

      const res = await api.createOrder(payload);

      if (res.success && res.data) {
        clearCart();
        const ref = res.data.order_reference;
        router.push(`/order-success?ref=${encodeURIComponent(ref)}`);
      } else {
        setServerError(res.message || 'Failed to submit order');
      }
    } catch (err: any) {
      setServerError(err.message || 'Error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-16">
      <div className="mb-8 sm:mb-10">
        <span className="text-xs font-bold uppercase tracking-widest text-neutral-500 block mb-1">
          {t.topNotice}
        </span>
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-brand-black">
          {t.orderCheckoutTitle}
        </h1>
        <p className="text-xs sm:text-sm text-neutral-600 mt-1 max-w-xl">
          {t.orderCheckoutSubtitle}
        </p>
      </div>

      {serverError && (
        <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm flex items-center gap-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{serverError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
        {/* Left: Customer Info & Delivery (7 cols) */}
        <div className="lg:col-span-7 space-y-6 sm:space-y-8">
          {/* Delivery Method Selection */}
          <div className="bg-white p-5 sm:p-8 rounded-2xl sm:rounded-3xl border border-neutral-200 shadow-sm space-y-4">
            <h2 className="text-sm sm:text-base font-bold text-brand-black uppercase tracking-wider">
              {t.stepDeliveryMethod}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <label
                onClick={() => setDeliveryMethod('home_delivery')}
                className={`relative flex items-start gap-3 sm:gap-4 p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                  deliveryMethod === 'home_delivery'
                    ? 'border-brand-black bg-brand-stone/40 shadow-sm'
                    : 'border-neutral-200 hover:border-neutral-300'
                }`}
              >
                <Truck className="w-5 h-5 text-brand-black mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                  <span className="font-bold text-xs sm:text-sm text-brand-black block">{t.homeDelivery}</span>
                  <span className="text-[11px] sm:text-xs text-neutral-500 block mt-0.5">
                    {t.homeDeliveryDesc}
                  </span>
                  <span className="inline-block mt-2 text-xs font-bold text-brand-black">
                    {deliveryFee === 0 ? t.free : formatPrice(deliveryFee)}
                  </span>
                </div>
              </label>

              <label
                onClick={() => setDeliveryMethod('store_pickup')}
                className={`relative flex items-start gap-3 sm:gap-4 p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                  deliveryMethod === 'store_pickup'
                    ? 'border-brand-black bg-brand-stone/40 shadow-sm'
                    : 'border-neutral-200 hover:border-neutral-300'
                }`}
              >
                <Building2 className="w-5 h-5 text-brand-black mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                  <span className="font-bold text-xs sm:text-sm text-brand-black block">{t.storePickup}</span>
                  <span className="text-[11px] sm:text-xs text-neutral-500 block mt-0.5">
                    {t.storePickupDesc}
                  </span>
                  <span className="inline-block mt-2 text-xs font-bold text-emerald-700">
                    {t.alwaysFree}
                  </span>
                </div>
              </label>
            </div>
          </div>

          {/* Customer & Address Form */}
          <div className="bg-white p-5 sm:p-8 rounded-2xl sm:rounded-3xl border border-neutral-200 shadow-sm space-y-5 sm:space-y-6">
            <h2 className="text-sm sm:text-base font-bold text-brand-black uppercase tracking-wider">
              {t.stepContactDetails}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
              <Input
                label={t.fullName}
                placeholder={t.fullNamePlaceholder}
                required
                value={formData.customer_name}
                onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })}
                error={errors.customer_name}
              />

              <Input
                label={t.phone}
                placeholder={t.phonePlaceholder}
                required
                type="tel"
                value={formData.customer_phone}
                onChange={(e) => setFormData({ ...formData, customer_phone: e.target.value })}
                error={errors.customer_phone}
                helperText={t.phoneHelper}
              />

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-1.5">
                  {t.governorateCity} <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  className="w-full px-4 py-2.5 bg-white border border-neutral-200 rounded-xl text-brand-black text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-brand-black/20"
                >
                  {TUNISIAN_GOVERNORATES.map((gov) => (
                    <option key={gov} value={gov}>
                      {gov}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <Input
                  label={t.deliveryAddress}
                  placeholder={t.deliveryAddressPlaceholder}
                  value={formData.delivery_address}
                  onChange={(e) => setFormData({ ...formData, delivery_address: e.target.value })}
                  error={errors.delivery_address}
                />
              </div>

              <div className="sm:col-span-2">
                <Input
                  label={t.emailOptional}
                  placeholder={t.emailPlaceholder}
                  type="email"
                  value={formData.customer_email}
                  onChange={(e) => setFormData({ ...formData, customer_email: e.target.value })}
                  error={errors.customer_email}
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-1.5">
                  {t.notesOptional}
                </label>
                <textarea
                  rows={2}
                  placeholder={t.notesPlaceholder}
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full px-4 py-2.5 bg-white border border-neutral-200 rounded-xl text-brand-black placeholder:text-neutral-400 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-black/20"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right: Order Review & Submit (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-brand-stone/60 p-5 sm:p-8 rounded-3xl sm:rounded-4xl border border-brand-stone space-y-5 sm:space-y-6 sticky top-28">
            <h2 className="text-sm sm:text-base font-bold text-brand-black uppercase tracking-wider">
              {t.stepOrderReview}
            </h2>

            {/* Items mini list */}
            <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.product.id} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="relative w-10 h-10 rounded-lg overflow-hidden bg-brand-stone flex-shrink-0">
                      <Image
                        src={item.product.main_image || 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=400&q=80'}
                        alt={item.product.name}
                        fill
                        className="object-cover"
                        unoptimized
                      />
                    </div>
                    <div className="truncate">
                      <p className="font-bold text-brand-black truncate">{item.product.name}</p>
                      <p className="text-neutral-500">{item.quantity} × {formatPrice(item.product.price)}</p>
                    </div>
                  </div>
                  <span className="font-bold text-brand-black flex-shrink-0">
                    {formatPrice(item.product.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            {/* Calculations */}
            <div className="pt-3 border-t border-neutral-300 space-y-2 text-xs text-neutral-700 font-medium">
              <div className="flex justify-between">
                <span>{t.subtotal}</span>
                <span className="font-bold text-brand-black">{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>{t.deliveryFee}</span>
                <span className="font-bold text-brand-black">
                  {deliveryFee === 0 ? <span className="text-emerald-700">{t.free}</span> : formatPrice(deliveryFee)}
                </span>
              </div>
              <div className="pt-3 border-t border-neutral-300 flex justify-between text-base font-black text-brand-black">
                <span>{t.total}</span>
                <span className="text-xl font-black">{formatPrice(total)}</span>
              </div>
            </div>

            {/* Payment Method Notice */}
            <div className="p-3.5 rounded-2xl bg-white border border-neutral-200 text-xs space-y-1.5">
              <div className="flex items-center gap-2 font-bold text-brand-black">
                <CheckCircle2 className="w-4 h-4 text-brand-lime" />
                <span>{t.paymentMethod}: {t.paymentMethodCod}</span>
              </div>
              <p className="text-neutral-500 leading-relaxed text-[11px]">
                {t.codNotice}
              </p>
            </div>

            <Button
              type="submit"
              variant="lime"
              size="lg"
              isLoading={isSubmitting}
              className="w-full font-black text-sm sm:text-base shadow-xl py-3.5"
            >
              {t.submitOrderBtn}
            </Button>

            <div className="text-center">
              <div className="flex items-center justify-center gap-1.5 text-xs text-neutral-700 font-bold">
                <PhoneCall className="w-3.5 h-3.5 text-brand-black" />
                <span>{t.teamWillCallYou}</span>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
