'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  Plus,
  Minus,
  Truck,
  PhoneCall,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  Zap,
  CheckCircle2,
  AlertCircle,
  Star,
  PackageCheck,
  RefreshCw,
  Sparkles,
  Layers,
  ArrowRight
} from 'lucide-react';
import { Product, ProductImage } from '@/types';
import { api } from '@/services/api';
import { useLanguage } from '@/context/LanguageContext';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { ProductCard } from '@/components/storefront/ProductCard';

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

export default function ProductDetailPage() {
  const router = useRouter();
  const { slug } = useParams() as { slug: string };
  const { t, isRtl, formatPrice } = useLanguage();

  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [selectedImage, setSelectedImage] = useState<string>('');
  const [selectedImageIndex, setSelectedImageIndex] = useState<number>(0);
  const [quantity, setQuantity] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(true);

  // Direct Order Form State
  const [formData, setFormData] = useState({
    customer_name: '',
    customer_phone: '',
    customer_email: '',
    delivery_address: '',
    city: TUNISIAN_GOVERNORATES[0],
    notes: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [serverError, setServerError] = useState<string | null>(null);

  // Settings for delivery fee calculation
  const [deliverySettings, setDeliverySettings] = useState({
    fee: 7.0,
    threshold: 150.0,
  });

  useEffect(() => {
    if (!slug) return;

    const fetchProductData = async () => {
      try {
        setLoading(true);
        const [res, settingsRes] = await Promise.all([
          api.getProduct(slug),
          api.getSettings(),
        ]);

        if (res.success && res.data) {
          const p = res.data;
          setProduct(p);

          // Get gallery images
          const gal = p.gallery_images && p.gallery_images.length > 0
            ? p.gallery_images
            : (p.images && p.images.length > 0
              ? p.images.filter((i: ProductImage) => (i.image_type || 'gallery') === 'gallery')
              : []);

          const initialImg = p.main_image || gal[0]?.image_url || (p.images && p.images[0]?.image_url) || '';
          setSelectedImage(initialImg);
          setQuantity(1);

          if (p.id) {
            const relRes = await api.getRelatedProducts(p.id);
            if (relRes.success) {
              setRelated(relRes.data);
            }
          }
        }

        if (settingsRes.success && settingsRes.data) {
          setDeliverySettings({
            fee: typeof settingsRes.data.delivery_fee === 'number' ? settingsRes.data.delivery_fee : 7.0,
            threshold: typeof settingsRes.data.free_delivery_threshold === 'number' ? settingsRes.data.free_delivery_threshold : 150.0,
          });
        }
      } catch (err) {
        console.error('Failed to load product details', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProductData();
  }, [slug]);

  // Gallery items
  const galleryImages: ProductImage[] = React.useMemo(() => {
    if (!product) return [];
    if (product.gallery_images && product.gallery_images.length > 0) {
      return product.gallery_images;
    }
    if (product.images && product.images.length > 0) {
      const filtered = product.images.filter((i) => (i.image_type || 'gallery') === 'gallery');
      if (filtered.length > 0) return filtered;
    }
    if (product.main_image) {
      return [{ id: 0, image_url: product.main_image, sort_order: 0, image_type: 'gallery' }];
    }
    return [];
  }, [product]);

  // Marketing demonstration images (displayed below product info)
  const marketingImages: ProductImage[] = React.useMemo(() => {
    if (!product) return [];
    if (product.marketing_images && product.marketing_images.length > 0) {
      return product.marketing_images;
    }
    if (product.images && product.images.length > 0) {
      return product.images.filter((i) => i.image_type === 'marketing');
    }
    return [];
  }, [product]);

  const scrollToOrderForm = () => {
    const formElement = document.getElementById('direct-order-form');
    if (formElement) {
      formElement.scrollIntoView({ behavior: 'smooth' });
      const nameInput = formElement.querySelector('input') as HTMLInputElement | null;
      if (nameInput) nameInput.focus();
    }
  };

  const handleNextImage = () => {
    if (galleryImages.length <= 1) return;
    const nextIdx = (selectedImageIndex + 1) % galleryImages.length;
    setSelectedImageIndex(nextIdx);
    setSelectedImage(galleryImages[nextIdx].image_url);
  };

  const handlePrevImage = () => {
    if (galleryImages.length <= 1) return;
    const prevIdx = (selectedImageIndex - 1 + galleryImages.length) % galleryImages.length;
    setSelectedImageIndex(prevIdx);
    setSelectedImage(galleryImages[prevIdx].image_url);
  };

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

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product || isOutOfStock) return;
    setServerError(null);

    if (!validate()) return;

    try {
      setIsSubmitting(true);
      const payload = {
        customer_name: formData.customer_name,
        customer_phone: formData.customer_phone,
        customer_email: formData.customer_email || undefined,
        delivery_address: formData.delivery_address || '',
        city: formData.city,
        delivery_method: 'home_delivery',
        notes: formData.notes || undefined,
        items: [
          {
            product_id: product.id,
            quantity,
          },
        ],
      };

      const res = await api.createOrder(payload);

      if (res.success && res.data) {
        const ref = res.data.order_reference;
        router.push(`/order-success?ref=${encodeURIComponent(ref)}`);
      } else {
        setServerError(res.message || 'Failed to submit order');
      }
    } catch (err: any) {
      setServerError(err.message || 'Error occurred while placing order');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12 animate-pulse">
          <div className="lg:col-span-7 aspect-square bg-brand-stone/60 rounded-3xl" />
          <div className="lg:col-span-5 space-y-4 pt-4">
            <div className="h-6 bg-brand-stone rounded w-1/4" />
            <div className="h-10 bg-brand-stone rounded w-3/4" />
            <div className="h-8 bg-brand-stone rounded w-1/3" />
            <div className="h-32 bg-brand-stone rounded-2xl w-full" />
            <div className="h-64 bg-brand-stone rounded-3xl w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold mb-4">{t.noProductsFound}</h2>
        <Link href="/products">
          <Button variant="primary">{t.backToProducts}</Button>
        </Link>
      </div>
    );
  }

  const isOutOfStock = product.stock_quantity <= 0;
  const isLowStock = product.stock_quantity > 0 && product.stock_quantity <= 5;

  const subtotal = product.price * quantity;
  const deliveryFee = subtotal >= deliverySettings.threshold ? 0 : deliverySettings.fee;
  const totalAmount = subtotal + deliveryFee;

  // Discount calculation
  const hasDiscount = product.old_price && product.old_price > product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.old_price! - product.price) / product.old_price!) * 100)
    : 0;
  const savingsAmount = hasDiscount ? product.old_price! - product.price : 0;

  const BackIcon = isRtl ? ChevronRight : ChevronLeft;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-12 sm:space-y-16 pb-28 sm:pb-16">
      {/* Breadcrumb / Back button */}
      <div className="flex items-center gap-2 text-xs font-semibold text-neutral-500">
        <Link
          href="/"
          className="hover:text-brand-black transition-colors"
        >
          {t.navHome}
        </Link>
        <span>/</span>
        <Link
          href="/products"
          className="hover:text-brand-black transition-colors"
        >
          {t.navCatalog}
        </Link>
        {product.category_name && (
          <>
            <span>/</span>
            <span className="text-neutral-700">{product.category_name}</span>
          </>
        )}
        <span>/</span>
        <span className="text-brand-black font-bold truncate max-w-[200px] sm:max-w-xs">{product.name}</span>
      </div>

      {/* ============================================================== */}
      {/* Top Hero Section: Main Gallery + Product Info & Order Form    */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left Column: Product Image Gallery (7 cols) */}
        <div className="lg:col-span-7 space-y-4 lg:sticky lg:top-24">
          {/* Main Display Image */}
          <div className="relative aspect-square w-full rounded-3xl sm:rounded-4xl overflow-hidden bg-brand-stone border border-brand-stone shadow-soft group">
            <Image
              src={selectedImage || 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=1000&q=80'}
              alt={product.name}
              fill
              priority
              className="object-cover object-center transition-all duration-300"
              unoptimized
            />

            {/* Badges Overlay */}
            <div className="absolute top-3 sm:top-4 left-3 sm:left-4 rtl:left-auto rtl:right-3 rtl:sm:right-4 flex flex-col gap-2 z-10">
              {hasDiscount && (
                <div className="bg-brand-danger text-white font-black text-xs sm:text-sm px-3 py-1 rounded-full shadow-md">
                  -{discountPercent}% {t.sale}
                </div>
              )}
              {isLowStock && (
                <Badge variant="warning" size="sm">
                  {t.onlyLeft.replace('{qty}', String(product.stock_quantity))}
                </Badge>
              )}
            </div>

            {/* Navigation arrows for main image if multiple images */}
            {galleryImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={handlePrevImage}
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white/80 hover:bg-white text-brand-black shadow-lg flex items-center justify-center transition-all opacity-80 group-hover:opacity-100 hover:scale-105"
                  aria-label="Previous image"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={handleNextImage}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white/80 hover:bg-white text-brand-black shadow-lg flex items-center justify-center transition-all opacity-80 group-hover:opacity-100 hover:scale-105"
                  aria-label="Next image"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}

            {/* Gallery counter badge */}
            {galleryImages.length > 1 && (
              <div className="absolute bottom-3 right-3 sm:bottom-4 sm:right-4 bg-black/60 backdrop-blur-xs text-white text-[11px] font-bold px-2.5 py-1 rounded-full">
                {selectedImageIndex + 1} / {galleryImages.length}
              </div>
            )}
          </div>

          {/* Thumbnails Row */}
          {galleryImages.length > 1 && (
            <div className="flex gap-2.5 sm:gap-3 overflow-x-auto pb-2 pt-1 scrollbar-thin">
              {galleryImages.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setSelectedImage(img.image_url);
                    setSelectedImageIndex(idx);
                  }}
                  className={`relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden flex-shrink-0 border-2 transition-all ${
                    selectedImage === img.image_url
                      ? 'border-brand-black ring-2 ring-brand-black/20 shadow-md scale-95'
                      : 'border-transparent opacity-60 hover:opacity-100 hover:border-neutral-300'
                  }`}
                >
                  <Image src={img.image_url} alt="" fill className="object-cover" unoptimized />
                </button>
              ))}
            </div>
          )}

          {/* Trust Guarantees Checklist */}
          <div className="grid grid-cols-2 gap-3 pt-3">
            <div className="p-3.5 rounded-2xl bg-brand-stone/40 border border-brand-stone flex items-start gap-3">
              <Truck className="w-5 h-5 text-brand-black flex-shrink-0 mt-0.5" />
              <div>
                <strong className="text-xs font-bold text-brand-black block">Livraison Express 24-48h</strong>
                <span className="text-[11px] text-neutral-500">Partout en Tunisie à domicile</span>
              </div>
            </div>
            <div className="p-3.5 rounded-2xl bg-brand-stone/40 border border-brand-stone flex items-start gap-3">
              <PackageCheck className="w-5 h-5 text-brand-black flex-shrink-0 mt-0.5" />
              <div>
                <strong className="text-xs font-bold text-brand-black block">Paiement à la réception</strong>
                <span className="text-[11px] text-neutral-500">Après inspection de votre colis</span>
              </div>
            </div>
            <div className="p-3.5 rounded-2xl bg-brand-stone/40 border border-brand-stone flex items-start gap-3">
              <PhoneCall className="w-5 h-5 text-brand-black flex-shrink-0 mt-0.5" />
              <div>
                <strong className="text-xs font-bold text-brand-black block">Confirmation téléphonique</strong>
                <span className="text-[11px] text-neutral-500">Un agent vous appelle avant l'envoi</span>
              </div>
            </div>
            <div className="p-3.5 rounded-2xl bg-brand-stone/40 border border-brand-stone flex items-start gap-3">
              <RefreshCw className="w-5 h-5 text-brand-black flex-shrink-0 mt-0.5" />
              <div>
                <strong className="text-xs font-bold text-brand-black block">Garantie & Échange</strong>
                <span className="text-[11px] text-neutral-500">Service après-vente réactif</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Pricing, Product Details & Direct COD Order Form (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Header & Title */}
          <div>
            {product.category_name && (
              <span className="text-[11px] font-black uppercase tracking-wider text-neutral-400 block mb-1">
                {product.category_name}
              </span>
            )}
            <h1 className="text-2xl sm:text-3xl font-black text-brand-black tracking-tight leading-tight mb-2">
              {product.name}
            </h1>

            {/* Customer rating social proof */}
            <div className="flex items-center gap-2 text-xs font-semibold text-neutral-600">
              <div className="flex items-center text-amber-500">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <span className="font-bold text-brand-black">4.9 / 5</span>
              <span className="text-neutral-400">•</span>
              <span className="text-neutral-500">(128 avis vérifiés en Tunisie)</span>
            </div>
          </div>

          {/* Pricing Box (snus-am style) */}
          <div className="bg-brand-stone/40 p-4 sm:p-5 rounded-3xl border border-brand-stone space-y-2">
            <div className="flex items-baseline gap-3 flex-wrap">
              <span className="text-3xl sm:text-4xl font-black text-brand-black">
                {formatPrice(product.price)}
              </span>
              {product.old_price && (
                <span className="text-lg sm:text-xl text-neutral-400 line-through font-semibold">
                  {formatPrice(product.old_price)}
                </span>
              )}
              {hasDiscount && (
                <span className="text-xs font-black px-2.5 py-1 rounded-full bg-brand-danger text-white shadow-sm">
                  {t.saveAmount.replace('{amount}', formatPrice(savingsAmount))}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 text-xs font-bold text-emerald-800 pt-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>
                {isOutOfStock ? t.outOfStock : t.inStockReady.replace('{qty}', String(product.stock_quantity))}
              </span>
            </div>
          </div>

          {/* Short description preview */}
          {product.description && (
            <div className="text-xs sm:text-sm text-neutral-700 leading-relaxed border-l-2 rtl:border-l-0 rtl:border-r-2 border-brand-black pl-3 rtl:pl-0 rtl:pr-3 py-1">
              <p className="line-clamp-3">{product.description}</p>
              <button
                type="button"
                onClick={() => {
                  document.getElementById('full-description')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="text-xs font-bold text-brand-black underline mt-1 block"
              >
                Voir les détails & caractéristiques complètes ↓
              </button>
            </div>
          )}

          {/* Quantity Selector & Fast Order Action */}
          {!isOutOfStock && (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3.5 bg-white rounded-2xl border border-neutral-200 shadow-sm">
                <span className="text-xs font-bold uppercase tracking-wider text-neutral-700">
                  {t.quantity}
                </span>
                <div className="flex items-center border border-neutral-300 rounded-full bg-brand-offwhite px-3 py-1">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1}
                    className="p-1 hover:text-brand-black text-neutral-500 disabled:opacity-30 transition-colors"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-10 text-center font-bold text-sm text-brand-black">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(product.stock_quantity, q + 1))}
                    disabled={quantity >= product.stock_quantity}
                    className="p-1 hover:text-brand-black text-neutral-500 disabled:opacity-30 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Free delivery unlocked notice */}
              {subtotal >= deliverySettings.threshold ? (
                <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
                  <Truck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>🎉 Félicitations ! Vous bénéficiez de la livraison GRATUITE !</span>
                </div>
              ) : (
                <div className="p-2.5 rounded-xl bg-brand-stone/60 border border-brand-stone text-neutral-600 text-xs flex items-center gap-2">
                  <Truck className="w-4 h-4 text-brand-black flex-shrink-0" />
                  <span>
                    Ajoutez encore {formatPrice(deliverySettings.threshold - subtotal)} pour la livraison gratuite !
                  </span>
                </div>
              )}
            </div>
          )}

          {/* ============================================================== */}
          {/* Direct Cash On Delivery Order Form                             */}
          {/* ============================================================== */}
          {!isOutOfStock && (
            <div
              id="direct-order-form"
              className="bg-white rounded-3xl p-5 sm:p-7 border-2 border-brand-black shadow-xl space-y-5"
            >
              <div className="border-b border-neutral-100 pb-3">
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-brand-lime flex items-center justify-center text-brand-black font-extrabold text-sm shadow-sm">
                    ⚡
                  </span>
                  <div>
                    <h2 className="text-base sm:text-lg font-black text-brand-black">
                      {t.orderNow} — {t.payOnDeliveryBadge}
                    </h2>
                    <p className="text-xs text-neutral-500">
                      {t.teamWillCallYou}
                    </p>
                  </div>
                </div>
              </div>

              {serverError && (
                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{serverError}</span>
                </div>
              )}

              <form onSubmit={handleSubmitOrder} className="space-y-4">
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

                <div>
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

                <Input
                  label={t.deliveryAddress}
                  placeholder={t.deliveryAddressPlaceholder}
                  value={formData.delivery_address}
                  onChange={(e) => setFormData({ ...formData, delivery_address: e.target.value })}
                  error={errors.delivery_address}
                />

                <div>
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

                {/* Price Breakdown */}
                <div className="bg-brand-stone/40 p-4 rounded-2xl border border-brand-stone space-y-2 text-xs">
                  <div className="flex justify-between text-neutral-600">
                    <span>{product.name} × {quantity}</span>
                    <span className="font-semibold text-brand-black">{formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-neutral-600">
                    <span>{t.deliveryFee}</span>
                    <span className="font-semibold text-brand-black">
                      {deliveryFee === 0 ? <strong className="text-emerald-700">{t.free}</strong> : formatPrice(deliveryFee)}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-brand-stone flex justify-between items-baseline">
                    <span className="font-extrabold text-sm text-brand-black">{t.total}</span>
                    <span className="font-black text-base sm:text-lg text-brand-black">{formatPrice(totalAmount)}</span>
                  </div>
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  isLoading={isSubmitting}
                  className="w-full font-black py-4 text-base shadow-xl flex items-center justify-center gap-2 bg-brand-black hover:bg-neutral-800 text-brand-lime"
                >
                  <CheckCircle2 className="w-5 h-5 text-brand-lime" />
                  <span>{t.submitOrderBtn} • {formatPrice(totalAmount)}</span>
                </Button>
              </form>
            </div>
          )}
        </div>
      </div>

      {/* ============================================================== */}
      {/* Visual Marketing & Demonstrations Section (Below Product Info) */}
      {/* Inspired directly by snus-am.com                               */}
      {/* ============================================================== */}
      <section id="full-description" className="pt-10 border-t border-neutral-200 space-y-12">
        {/* Full Text Description */}
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-neutral-200 shadow-sm space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-neutral-100">
            <span className="w-9 h-9 rounded-xl bg-brand-black text-brand-lime flex items-center justify-center font-bold">
              <Sparkles className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-brand-black">
                {t.productDescription}
              </h2>
              <p className="text-xs text-neutral-500">
                Caractéristiques détaillées et conseils d'utilisation
              </p>
            </div>
          </div>

          <div className="text-sm sm:text-base text-neutral-700 leading-relaxed whitespace-pre-line max-w-4xl space-y-3">
            {product.description}
          </div>
        </div>

        {/* Marketing Demonstration Images (Banners, Dimensions, Benefits) */}
        {marketingImages.length > 0 && (
          <div className="space-y-6">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <span className="text-xs font-extrabold uppercase tracking-widest text-brand-danger bg-rose-50 px-3 py-1 rounded-full border border-rose-200">
                Démonstrations Visuelles
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-brand-black">
                {t.visualShowcase}
              </h2>
              <p className="text-xs sm:text-sm text-neutral-500">
                Découvrez le produit sous tous ses angles, dimensions réelles et mode d'emploi
              </p>
            </div>

            {/* Stacked marketing showcase images (editorial landing style) */}
            <div className="space-y-6 sm:space-y-8 max-w-4xl mx-auto">
              {marketingImages.map((mImg, index) => (
                <div
                  key={index}
                  className="relative w-full rounded-3xl overflow-hidden bg-brand-stone border border-neutral-200 shadow-md group hover:shadow-lg transition-shadow"
                >
                  <img
                    src={mImg.image_url}
                    alt={`${product.name} démonstration ${index + 1}`}
                    className="w-full h-auto object-cover block"
                    loading="lazy"
                  />
                </div>
              ))}
            </div>

            {/* CTA reminder below marketing images */}
            <div className="text-center pt-4">
              <Button
                variant="primary"
                size="lg"
                onClick={scrollToOrderForm}
                className="font-black px-8 py-4 shadow-xl inline-flex items-center gap-2"
              >
                <span>{t.orderNow} • {formatPrice(totalAmount)}</span>
                <Zap className="w-4 h-4 fill-brand-lime text-brand-lime" />
              </Button>
            </div>
          </div>
        )}

        {/* Customer Guarantees & Why Choose Us Block */}
        <div className="bg-brand-black text-white rounded-3xl p-6 sm:p-10 space-y-8">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-lime">
              Confiance & Sérénité
            </span>
            <h3 className="text-xl sm:text-2xl font-black">
              {t.satisfactionGuaranteed}
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-neutral-300 text-xs">
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-neutral-800 flex items-center justify-center text-brand-lime font-bold">
                1
              </div>
              <h4 className="font-bold text-white text-sm">Commande simple</h4>
              <p>Remplissez uniquement votre nom, téléphone et ville. Aucun paiement en ligne requis.</p>
            </div>
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-neutral-800 flex items-center justify-center text-brand-lime font-bold">
                2
              </div>
              <h4 className="font-bold text-white text-sm">Confirmation rapide</h4>
              <p>Notre équipe vous contacte par appel pour vérifier votre adresse et planifier l'envoi.</p>
            </div>
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-neutral-800 flex items-center justify-center text-brand-lime font-bold">
                3
              </div>
              <h4 className="font-bold text-white text-sm">Inspection à domicile</h4>
              <p>Ouvrez et inspectez votre colis avant de régler le montant en espèces au livreur.</p>
            </div>
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-neutral-800 flex items-center justify-center text-brand-lime font-bold">
                4
              </div>
              <h4 className="font-bold text-white text-sm">Service Après-Vente</h4>
              <p>En cas de problème ou échange, notre service client est à votre écoute 7j/7.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="pt-10 border-t border-neutral-200">
          <div className="mb-6 sm:mb-8">
            <h2 className="text-xl sm:text-2xl font-black text-brand-black">
              {t.relatedProducts}
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}

      {/* ============================================================== */}
      {/* Mobile Sticky Action Bar - Always visible                       */}
      {/* ============================================================== */}
      {!isOutOfStock && product && (
        <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-neutral-200 px-4 py-3 sm:hidden shadow-[0_-4px_25px_rgba(0,0,0,0.12)]">
          <div className="flex items-center justify-between gap-3 max-w-md mx-auto">
            <div className="flex flex-col flex-shrink-0 min-w-0">
              <span className="text-[10px] uppercase font-bold text-neutral-500 truncate leading-none mb-0.5">
                {t.total}
              </span>
              <span className="text-sm font-black text-brand-black truncate leading-tight">
                {formatPrice(totalAmount)}
              </span>
            </div>

            <button
              onClick={scrollToOrderForm}
              className="flex-1 py-3 px-4 rounded-2xl bg-brand-black text-brand-lime font-black text-sm flex items-center justify-center gap-2 shadow-lg active:scale-95 transition-all"
            >
              <span>{t.orderNow}</span>
              <Zap className="w-4 h-4 fill-brand-lime text-brand-lime" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
