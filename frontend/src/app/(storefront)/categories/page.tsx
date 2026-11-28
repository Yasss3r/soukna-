'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, ArrowRight, Grid, Sparkles, Layers, Package, ShoppingBag } from 'lucide-react';
import { Category } from '@/types';
import { api } from '@/services/api';
import { useLanguage } from '@/context/LanguageContext';
import { Button } from '@/components/ui/Button';

// High-quality fallback curated images for the 5 store categories
const categoryImages: Record<string, string> = {
  apparel: 'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=1000&q=80',
  footwear: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=1000&q=80',
  'leather-bags': 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=1000&q=80',
  'home-decor': 'https://images.unsplash.com/photo-1616046229478-9901c5536a45?auto=format&fit=crop&w=1000&q=80',
  gadgets: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1000&q=80',
};

export default function CategoriesPage() {
  const { t, isRtl, language } = useLanguage();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCats = async () => {
      try {
        setLoading(true);
        const res = await api.getCategories();
        if (res.success) {
          setCategories(res.data);
        }
      } catch (err) {
        console.error('Failed to load categories', err);
      } finally {
        setLoading(false);
      }
    };

    fetchCats();
  }, []);

  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-16 space-y-10 sm:space-y-14">
      {/* Page Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-stone text-brand-black text-xs font-black uppercase tracking-wider">
          <Layers className="w-3.5 h-3.5 text-brand-lime" />
          <span>{language === 'ar' ? 'تشكيلات سوقنا' : language === 'fr' ? 'Collections Soukna' : 'Soukna Collections'}</span>
        </div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-brand-black">
          {t.navCategories}
        </h1>
        <p className="text-xs sm:text-sm md:text-base text-neutral-600 font-medium">
          {language === 'ar'
            ? 'تصفح منتجاتنا المتنوعة مصنفة لتجد ما تبحث عنه بكل سرعة وسهولة مع توصيل لباب المنزل في كامل ولايات تونس.'
            : language === 'fr'
            ? 'Découvrez nos collections soigneusement organisées avec livraison express et paiement à la livraison.'
            : 'Browse our curated collections with express delivery across all Tunisian governorates.'}
        </p>
      </div>

      {/* Categories Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="aspect-[4/3] bg-brand-stone/60 rounded-3xl animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {categories.map((cat) => {
            const catImage = cat.image_url || categoryImages[cat.slug] || categoryImages.apparel;
            const count = cat.products_count ?? 0;

            return (
              <Link
                key={cat.id}
                href={`/products?category=${encodeURIComponent(cat.slug)}`}
                className="group relative flex flex-col rounded-3xl overflow-hidden bg-brand-stone/40 border border-brand-stone hover:border-brand-stoneDark transition-all duration-300 hover:shadow-card hover:-translate-y-1"
              >
                {/* Image Banner */}
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-neutral-200">
                  <Image
                    src={catImage}
                    alt={cat.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover object-center group-hover:scale-105 transition-transform duration-700"
                    unoptimized
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

                  {/* Product Count Badge */}
                  <div className="absolute top-3.5 right-3.5 rtl:right-auto rtl:left-3.5 z-10">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/95 backdrop-blur-md text-brand-black text-xs font-black shadow-sm">
                      <Package className="w-3.5 h-3.5 text-neutral-600" />
                      <span>{count} {language === 'ar' ? 'منتج' : 'produits'}</span>
                    </span>
                  </div>

                  {/* Category Title overlay on mobile */}
                  <div className="absolute bottom-3.5 left-4 right-4 text-white">
                    <h2 className="text-xl sm:text-2xl font-black drop-shadow-sm">
                      {cat.name}
                    </h2>
                  </div>
                </div>

                {/* Card Content & Action Button */}
                <div className="p-5 sm:p-6 flex flex-col flex-1 justify-between gap-4 bg-white">
                  <p className="text-xs sm:text-sm text-neutral-600 line-clamp-2 leading-relaxed">
                    {cat.description || (
                      language === 'ar'
                        ? 'أفضل المنتجات المختارة بعناية بأعلى جودة وأفضل الأسعار.'
                        : 'Découvrez notre sélection exclusive avec les meilleurs prix.'
                    )}
                  </p>

                  <div className="pt-2 flex items-center justify-between text-brand-black font-extrabold text-xs sm:text-sm group-hover:text-neutral-800">
                    <span className="underline-offset-4 group-hover:underline">
                      {language === 'ar' ? 'تصفح هذا التصنيف' : language === 'fr' ? 'Voir les produits' : 'View products'}
                    </span>
                    <div className="w-8 h-8 rounded-full bg-brand-black text-white flex items-center justify-center group-hover:bg-brand-lime group-hover:text-brand-black transition-colors">
                      <ArrowIcon className="w-4 h-4" />
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {/* Bottom CTA Banner */}
      <div className="rounded-3xl sm:rounded-4xl bg-brand-black text-white p-6 sm:p-10 lg:p-12 text-center space-y-4 shadow-float">
        <h3 className="text-2xl sm:text-3xl font-black">
          {language === 'ar' ? 'هل تبحث عن كل المنتجات في مكان واحد؟' : 'Vous préférez voir tout le catalogue ?'}
        </h3>
        <p className="text-xs sm:text-sm text-neutral-400 max-w-xl mx-auto">
          {language === 'ar'
            ? 'تصفح الكتالوج الكامل مع إمكانية البحث الفوري والفرز حسب السعر أو الأحدث.'
            : 'Consultez l’ensemble de nos articles avec recherche et filtres par prix.'}
        </p>
        <div className="pt-2">
          <Link href="/products">
            <Button variant="lime" size="lg" className="font-extrabold shadow-lg">
              <span>{t.navCatalog}</span>
              <ArrowIcon className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
