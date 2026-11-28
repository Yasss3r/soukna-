'use client';

import React from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import { Category } from '@/types';
import { useLanguage } from '@/context/LanguageContext';

interface FilterBarProps {
  categories: Category[];
  selectedCategory: string;
  onSelectCategory: (slug: string) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  sortBy: string;
  onSortChange: (sort: string) => void;
  totalResults?: number;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  categories,
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  sortBy,
  onSortChange,
  totalResults,
}) => {
  const { t } = useLanguage();

  return (
    <div className="space-y-4 mb-8">
      {/* Top Search & Sort row */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
        {/* Search Input */}
        <div className="relative w-full sm:max-w-md">
          <Search className="w-4 h-4 absolute left-3.5 rtl:left-auto rtl:right-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            placeholder={t.searchPlaceholder}
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-10 pr-4 rtl:pl-4 rtl:pr-10 py-2.5 bg-white border border-neutral-200 rounded-full text-xs sm:text-sm text-brand-black placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-brand-black/20"
          />
        </div>

        {/* Sort Dropdown & Count */}
        <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
          {totalResults !== undefined && (
            <span className="text-xs text-neutral-500 font-bold">
              {totalResults} {t.itemsCount}
            </span>
          )}

          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-neutral-500 hidden sm:inline" />
            <select
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value)}
              className="px-3 sm:px-4 py-2 bg-white border border-neutral-200 rounded-full text-xs font-bold text-brand-black focus:outline-none focus:ring-2 focus:ring-brand-black/20 cursor-pointer"
            >
              <option value="newest">{t.sortNewest}</option>
              <option value="featured">{t.sortFeatured}</option>
              <option value="price_asc">{t.sortPriceAsc}</option>
              <option value="price_desc">{t.sortPriceDesc}</option>
            </select>
          </div>
        </div>
      </div>

      {/* Category Pills horizontal scroll */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        <button
          onClick={() => onSelectCategory('all')}
          className={`px-3.5 sm:px-4 py-1.5 rounded-full text-xs font-bold tracking-wide whitespace-nowrap transition-all ${
            selectedCategory === 'all' || !selectedCategory
              ? 'bg-brand-black text-white'
              : 'bg-brand-stone text-neutral-700 hover:bg-brand-stoneDark'
          }`}
        >
          {t.allItems}
        </button>

        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => onSelectCategory(cat.slug)}
            className={`px-3.5 sm:px-4 py-1.5 rounded-full text-xs font-bold tracking-wide whitespace-nowrap transition-all ${
              selectedCategory === cat.slug
                ? 'bg-brand-black text-white'
                : 'bg-brand-stone text-neutral-700 hover:bg-brand-stoneDark'
            }`}
          >
            {cat.name}
            {cat.products_count !== undefined && (
              <span className="ml-1 rtl:mr-1 opacity-70">({cat.products_count})</span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
};
