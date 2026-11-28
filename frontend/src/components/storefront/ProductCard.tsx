'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Product } from '@/types';
import { useLanguage } from '@/context/LanguageContext';
import { Badge } from '@/components/ui/Badge';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { t, formatPrice } = useLanguage();

  const isOutOfStock = product.stock_quantity <= 0;
  const isLowStock = product.stock_quantity > 0 && product.stock_quantity <= 5;

  const fallbackImage = 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=800&q=80';
  const displayImage = product.main_image || fallbackImage;

  return (
    <div className="group relative flex flex-col bg-brand-stone/40 hover:bg-brand-stone/80 rounded-2xl sm:rounded-3xl p-2.5 sm:p-4 transition-all duration-300 border border-brand-stone hover:border-brand-stoneDark hover:shadow-card">
      {/* Image Container */}
      <Link href={`/products/${product.slug}`} className="relative aspect-square w-full rounded-xl sm:rounded-2xl overflow-hidden bg-brand-stone mb-3 sm:mb-4 block">
        <Image
          src={displayImage}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
          unoptimized
        />

        {/* Badges Overlay */}
        <div className="absolute top-2 sm:top-3 left-2 sm:left-3 rtl:left-auto rtl:right-2 rtl:sm:right-3 flex flex-col gap-1 sm:gap-1.5 z-10">
          {product.old_price && product.old_price > product.price && (
            <Badge variant="lime" size="sm">
              {t.sale}
            </Badge>
          )}
          {isLowStock && (
            <Badge variant="warning" size="sm">
              {t.onlyLeft.replace('{qty}', String(product.stock_quantity))}
            </Badge>
          )}
          {isOutOfStock && (
            <Badge variant="danger" size="sm">
              {t.outOfStock}
            </Badge>
          )}
        </div>
      </Link>

      {/* Details */}
      <div className="flex flex-col flex-1">
        {product.category_name && (
          <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-neutral-500 mb-1">
            {product.category_name}
          </span>
        )}
        <Link
          href={`/products/${product.slug}`}
          className="font-bold text-xs sm:text-sm lg:text-base text-brand-black line-clamp-1 hover:underline mb-1.5 sm:mb-2"
        >
          {product.name}
        </Link>

        {/* Price & Stock info */}
        <div className="mt-auto flex flex-col sm:flex-row sm:items-center justify-between gap-1 pt-1">
          <div className="flex items-baseline gap-1.5 sm:gap-2">
            <span className="text-sm sm:text-base font-extrabold text-brand-black">
              {formatPrice(product.price)}
            </span>
            {product.old_price && (
              <span className="text-[11px] sm:text-xs text-neutral-400 line-through">
                {formatPrice(product.old_price)}
              </span>
            )}
          </div>
          <span className="text-[10px] sm:text-[11px] text-neutral-500 font-medium">
            {isOutOfStock ? t.outOfStock : t.payOnDeliveryBadge}
          </span>
        </div>
      </div>
    </div>
  );
};
