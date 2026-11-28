'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowRight,
  ArrowLeft,
  PhoneCall,
  Truck,
  ShieldCheck,
  Sparkles,
  ShoppingBag,
  Headphones,
  MapPin
} from 'lucide-react';
import { Product, Category, Settings } from '@/types';
import { api } from '@/services/api';
import { useLanguage } from '@/context/LanguageContext';
import { ProductCard } from '@/components/storefront/ProductCard';
import { Button } from '@/components/ui/Button';

export default function HomePage() {
  const { t, isRtl, language } = useLanguage();

  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [prodResult, catResult, setResult] = await Promise.allSettled([
          api.getProducts({ featured: 1, limit: 8 }),
          api.getCategories(),
          api.getSettings(),
        ]);

        if (prodResult.status === 'fulfilled' && prodResult.value.success) {
          setFeaturedProducts(prodResult.value.data);
        }
        if (catResult.status === 'fulfilled' && catResult.value.success) {
          setCategories(catResult.value.data);
        }
        if (setResult.status === 'fulfilled' && setResult.value.success) {
          setSettings(setResult.value.data);
        }
      } catch (err) {
        console.error('Failed to load homepage content', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const heroTitle = settings?.hero_title || t.heroDefaultTitle;
  const heroSubtitle = settings?.hero_subtitle || t.heroDefaultSubtitle;
  const heroImage = settings?.hero_image || 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1600&q=80';

  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  return (
    <div className="space-y-12 sm:space-y-16 lg:space-y-20 pb-16 sm:pb-20 overflow-x-hidden">
      {/* 1. Hero Section */}
      <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-8">
        <div className="bg-brand-stone/60 rounded-3xl sm:rounded-4xl p-5 sm:p-10 lg:p-16 border border-brand-stone relative overflow-hidden">
          {/* Subtle Background Accent */}
          <div className="absolute -top-24 -right-24 w-72 sm:w-96 h-72 sm:h-96 bg-brand-lime/30 rounded-full blur-3xl pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Content Column */}
            <div className="lg:col-span-7 space-y-4 sm:space-y-6 z-10">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-lime text-brand-black text-xs font-black uppercase tracking-wider shadow-sm">
                <Sparkles className="w-3.5 h-3.5" />
                {t.heroBadge}
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-black tracking-tight text-brand-black leading-[1.15]">
                {heroTitle}
              </h1>

              <p className="text-sm sm:text-base lg:text-lg text-neutral-700 max-w-xl font-medium leading-relaxed">
                {heroSubtitle}
              </p>

              {/* Call to Actions */}
              <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-1 sm:pt-2">
                <Link href="/products" className="w-full sm:w-auto">
                  <Button variant="primary" size="lg" className="w-full sm:w-auto shadow-lg group font-bold">
                    <span>{t.heroExploreCatalog}</span>
                    <ArrowIcon className="w-4 h-4 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform" />
                  </Button>
                </Link>

                <Link href="/categories" className="w-full sm:w-auto">
                  <Button variant="outline" size="lg" className="w-full sm:w-auto font-bold">
                    {t.heroBrowseCategories}
                  </Button>
                </Link>
              </div>

              {/* Micro Trust Points */}
              <div className="pt-4 sm:pt-6 border-t border-neutral-300/60 flex flex-wrap sm:grid sm:grid-cols-3 gap-2.5 sm:gap-4 text-[11px] sm:text-xs font-bold text-neutral-800">
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <PhoneCall className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-brand-black flex-shrink-0" />
                  <span>{t.phoneVerified}</span>
                </div>
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-brand-black flex-shrink-0" />
                  <span>{t.inspectBeforePay}</span>
                </div>
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <Truck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-brand-black flex-shrink-0" />
                  <span>{t.fastDispatch}</span>
                </div>
              </div>
            </div>

            {/* Right Hero Image */}
            <div className="lg:col-span-5 relative mt-4 lg:mt-0">
              <div className="relative aspect-[4/3] sm:aspect-square lg:aspect-[4/5] rounded-2xl sm:rounded-3xl overflow-hidden shadow-float bg-neutral-200">
                <Image
                  src={heroImage}
                  alt="Soukna Collection"
                  fill
                  priority
                  className="object-cover object-center hover:scale-105 transition-transform duration-700"
                  unoptimized
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-6 p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-white/95 backdrop-blur-md text-brand-black flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 block">
                      سوقنا • Soukna
                    </span>
                    <span className="text-xs sm:text-sm font-extrabold">{t.topNotice}</span>
                  </div>
                  <Link
                    href="/products"
                    className="w-8 h-8 rounded-full bg-brand-black text-white flex items-center justify-center hover:bg-brand-lime hover:text-brand-black transition-colors"
                  >
                    <ArrowIcon className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Curated Categories Section */}
      <section id="categories" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-6 sm:mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-neutral-500 block mb-1">
              Soukna Collections
            </span>
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight text-brand-black">
              {t.navCategories}
            </h2>
          </div>
          <Link
            href="/categories"
            className="text-xs sm:text-sm font-bold text-brand-black flex items-center gap-1 hover:underline"
          >
            <span>{t.navCategories}</span>
            <ArrowIcon className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/products?category=${cat.slug}`}
              className="group relative aspect-[3/4] rounded-2xl sm:rounded-3xl overflow-hidden bg-brand-stone flex flex-col justify-end p-3 sm:p-4 border border-brand-stone hover:border-brand-black transition-all"
            >
              <Image
                src={cat.image_url || 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=600&q=80'}
                alt={cat.name}
                fill
                className="object-cover group-hover:scale-110 transition-transform duration-700"
                unoptimized
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent group-hover:from-black/90 transition-colors" />
              <div className="relative z-10 text-white">
                <h3 className="font-bold text-xs sm:text-sm lg:text-base leading-snug group-hover:text-brand-lime transition-colors">
                  {cat.name}
                </h3>
                {cat.products_count !== undefined && (
                  <span className="text-[10px] sm:text-[11px] text-neutral-300 font-medium">
                    {cat.products_count} {t.itemsCount}
                  </span>
                )}
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Featured Products Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-6 sm:mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-neutral-500 block mb-1">
              Top Picks
            </span>
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight text-brand-black">
              {t.sortFeatured}
            </h2>
          </div>
          <Link
            href="/categories"
            className="text-xs sm:text-sm font-bold text-brand-black flex items-center gap-1 hover:underline"
          >
            <span>{t.navCategories}</span>
            <ArrowIcon className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div key={n} className="bg-brand-stone/50 rounded-2xl sm:rounded-3xl p-4 animate-pulse aspect-[3/4]" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* 4. "How Ordering Works" 3-Step Guide */}
      <section id="how-it-works" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-brand-black text-white rounded-3xl sm:rounded-4xl p-6 sm:p-12 lg:p-14 border border-neutral-800">
          <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-lime block mb-2">
              {t.whySoukna}
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight">
              {t.navHowItWorks}
            </h2>
            <p className="text-neutral-400 text-xs sm:text-sm mt-2 sm:mt-3">
              {t.whySouknaSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {/* Step 1 */}
            <div className="bg-neutral-900/90 rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-neutral-800 space-y-3 sm:space-y-4">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-brand-lime text-brand-black flex items-center justify-center font-black text-lg sm:text-xl">
                1
              </div>
              <h3 className="text-base sm:text-lg font-bold text-white">{t.step1Title}</h3>
              <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">
                {t.step1Desc}
              </p>
            </div>

            {/* Step 2 */}
            <div className="bg-neutral-900/90 rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-neutral-800 space-y-3 sm:space-y-4">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-brand-lime text-brand-black flex items-center justify-center font-black text-lg sm:text-xl">
                2
              </div>
              <h3 className="text-base sm:text-lg font-bold text-white">{t.step2Title}</h3>
              <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">
                {t.step2Desc}
              </p>
            </div>

            {/* Step 3 */}
            <div className="bg-neutral-900/90 rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-neutral-800 space-y-3 sm:space-y-4">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-brand-lime text-brand-black flex items-center justify-center font-black text-lg sm:text-xl">
                3
              </div>
              <h3 className="text-base sm:text-lg font-bold text-white">{t.step3Title}</h3>
              <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">
                {t.step3Desc}
              </p>
            </div>
          </div>

          <div className="mt-8 text-center">
            <Link
              href="/how-it-works"
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-extrabold text-brand-lime hover:underline"
            >
              <span>{language === 'ar' ? 'تعرف على تفاصيل التوصيل والأسئلة الشائعة' : 'Voir tous les détails et la FAQ'}</span>
              <ArrowIcon className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 5. Direct Tunisian Dispatch Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-brand-lime text-brand-black rounded-3xl sm:rounded-4xl p-6 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-6 sm:gap-8 shadow-sm">
          <div className="max-w-xl space-y-2 sm:space-y-3 text-center md:text-start">
            <span className="text-[11px] sm:text-xs font-black uppercase tracking-widest text-neutral-800 block">
              Soukna - Shop Smart Live Better
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black leading-tight">
              {t.topNotice}
            </h2>
            <p className="text-xs sm:text-sm lg:text-base font-semibold text-neutral-800">
              {t.codNotice}
            </p>
          </div>

          <div className="flex-shrink-0 w-full sm:w-auto">
            <Link href="/products" className="block w-full sm:w-auto">
              <Button variant="primary" size="lg" className="w-full sm:w-auto shadow-xl font-bold py-3 sm:py-3.5">
                <span>{t.heroExploreCatalog}</span>
                <ArrowIcon className="w-4 h-4 ml-1.5 rtl:mr-1.5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
