'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Product, Category } from '@/types';
import { api } from '@/services/api';
import { useLanguage } from '@/context/LanguageContext';
import { ProductCard } from '@/components/storefront/ProductCard';
import { FilterBar } from '@/components/storefront/FilterBar';
import { Button } from '@/components/ui/Button';
import { PackageX } from 'lucide-react';

function ProductsContent() {
  const searchParams = useSearchParams();
  const { t } = useLanguage();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const [category, setCategory] = useState<string>(searchParams.get('category') || 'all');
  const [search, setSearch] = useState<string>(searchParams.get('q') || '');
  const [sort, setSort] = useState<string>(searchParams.get('sort') || 'newest');
  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalItems, setTotalItems] = useState<number>(0);

  // Fetch categories once
  useEffect(() => {
    api.getCategories().then((res) => {
      if (res.success) setCategories(res.data);
    }).catch(() => {});
  }, []);

  // Fetch products on filter changes
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setFetchError(null);
        const res = await api.getProducts({
          category: category !== 'all' ? category : undefined,
          q: search || undefined,
          sort,
          page,
          limit: 12,
        });

        if (res.success) {
          setProducts(res.data);
          setTotalPages(res.pagination.total_pages);
          setTotalItems(res.pagination.total);
        }
      } catch (err: any) {
        console.error('Failed to fetch products', err);
        setFetchError(err.message || 'Failed to connect to backend server');
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [category, search, sort, page]);

  const handleCategoryChange = (catSlug: string) => {
    setCategory(catSlug);
    setPage(1);
  };

  const handleSearchChange = (q: string) => {
    setSearch(q);
    setPage(1);
  };

  const handleSortChange = (s: string) => {
    setSort(s);
    setPage(1);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-12">
      {/* Header Title */}
      <div className="mb-6 sm:mb-8">
        <span className="text-xs font-bold uppercase tracking-widest text-neutral-500 block mb-1">
          Soukna Collection
        </span>
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-brand-black">
          {category !== 'all'
            ? categories.find((c) => c.slug === category)?.name || t.navCatalog
            : t.allItems}
        </h1>
        <p className="text-xs sm:text-sm text-neutral-600 mt-1 max-w-xl">
          {t.topNotice}
        </p>
      </div>

      {/* Filter and Search Bar */}
      <FilterBar
        categories={categories}
        selectedCategory={category}
        onSelectCategory={handleCategoryChange}
        searchQuery={search}
        onSearchChange={handleSearchChange}
        sortBy={sort}
        onSortChange={handleSortChange}
        totalResults={totalItems}
      />

      {/* Products Grid */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <div key={n} className="bg-brand-stone/40 rounded-2xl sm:rounded-3xl p-4 aspect-[3/4] animate-pulse" />
          ))}
        </div>
      ) : fetchError ? (
        <div className="bg-white rounded-3xl p-8 sm:p-12 text-center max-w-lg mx-auto my-12 border border-rose-200 shadow-soft">
          <div className="w-14 h-14 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4 font-bold text-xl">
            !
          </div>
          <h3 className="text-base sm:text-lg font-bold text-brand-black mb-2">
            يرجى التأكد من تشغيل خادم الباك اند (Backend Server)
          </h3>
          <p className="text-xs text-neutral-600 mb-6 leading-relaxed">
            تعذر الاتصال بالخادم على <code className="bg-neutral-100 px-1.5 py-0.5 rounded text-neutral-800 font-mono">http://localhost:8000/api</code>.<br />
            تأكد من تشغيل <strong className="text-brand-black">start-backend.bat</strong> أو <strong className="text-brand-black">start-all.bat</strong> ثم اضغط على زر إعادة المحاولة.
          </p>
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              setLoading(true);
              setFetchError(null);
              api.getProducts({ limit: 12 }).then((res) => {
                if (res.success) {
                  setProducts(res.data);
                  setTotalPages(res.pagination.total_pages);
                  setTotalItems(res.pagination.total);
                }
              }).catch((e) => setFetchError(e.message)).finally(() => setLoading(false));
            }}
          >
            إعادة المحاولة / Retry
          </Button>
        </div>
      ) : products.length === 0 ? (
        <div className="bg-white rounded-3xl sm:rounded-4xl p-8 sm:p-12 text-center max-w-md mx-auto my-12 border border-neutral-200">
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-brand-stone flex items-center justify-center mx-auto text-neutral-400 mb-4">
            <PackageX className="w-7 h-7 sm:w-8 sm:h-8" />
          </div>
          <h3 className="text-base sm:text-lg font-bold text-brand-black mb-1">{t.noProductsFound}</h3>
          <p className="text-xs text-neutral-500 mb-6">
            {t.noProductsSub}
          </p>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setCategory('all');
              setSearch('');
            }}
          >
            {t.clearFilters}
          </Button>
        </div>
      ) : (
        <div className="space-y-10 sm:space-y-12">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-6">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                {t.previous}
              </Button>
              <span className="text-xs font-bold px-3 text-neutral-600">
                {t.pageOf.replace('{page}', String(page)).replace('{total}', String(totalPages))}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                {t.next}
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="max-w-7xl mx-auto px-4 py-16 text-center text-xs">Loading...</div>}>
      <ProductsContent />
    </Suspense>
  );
}
