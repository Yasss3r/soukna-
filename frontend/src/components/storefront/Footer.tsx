'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Phone, Mail, MapPin, Lock, ShieldCheck, Truck, Headphones } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export const Footer: React.FC = () => {
  const { t, isRtl } = useLanguage();

  return (
    <footer className="bg-brand-black text-brand-offwhite pt-16 pb-12 border-t border-neutral-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12 pb-12 border-b border-neutral-800">
          {/* Brand Info & Logo */}
          <div className="space-y-4">
            <Link href="/" className="inline-block py-1">
              <Image
                src="/images/logo.jpg"
                alt="Soukna"
                width={150}
                height={45}
                className="h-9 sm:h-11 w-auto max-h-9 sm:max-h-11 max-w-[140px] sm:max-w-[170px] object-contain brightness-110"
                style={{ maxHeight: '42px', width: 'auto' }}
              />
            </Link>
            <p className="text-neutral-400 text-xs sm:text-sm leading-relaxed">
              {t.footerAbout}
            </p>
            <div className="pt-2">
              <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-neutral-900 border border-neutral-700 text-brand-lime text-xs font-bold">
                <ShieldCheck className="w-3.5 h-3.5" />
                {t.payOnDeliveryBadge}
              </span>
            </div>
          </div>

          {/* Hotline & Contact */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold tracking-widest uppercase text-neutral-400">
              {t.customerHotline}
            </h4>
            <div className="space-y-3 text-xs sm:text-sm text-neutral-300 font-medium">
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-brand-lime flex-shrink-0" />
                <span dir="ltr">+216 71 000 000 / 55 000 000</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-brand-lime flex-shrink-0" />
                <span>contact@soukna.tn</span>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-brand-lime mt-1 flex-shrink-0" />
                <span>تونس العاصمة - كامل ولايات الجمهورية التونسية</span>
              </div>
            </div>
          </div>

          {/* Explore links */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold tracking-widest uppercase text-neutral-400">
              {t.navCatalog}
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm text-neutral-400 font-medium">
              <li>
                <Link href="/products" className="hover:text-brand-lime transition-colors">
                  {t.allItems}
                </Link>
              </li>
              <li>
                <Link href="/categories" className="hover:text-brand-lime transition-colors">
                  {t.navCategories}
                </Link>
              </li>
              <li>
                <Link href="/how-it-works" className="hover:text-brand-lime transition-colors">
                  {t.navHowItWorks}
                </Link>
              </li>
            </ul>
          </div>

          {/* Delivery Policy */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold tracking-widest uppercase text-neutral-400">
              {t.topNotice}
            </h4>
            <p className="text-neutral-400 text-xs sm:text-sm leading-relaxed">
              {t.codNotice}
            </p>
            <div className="pt-2">
              <Link
                href="/admin/login"
                className="inline-flex items-center gap-1.5 text-xs text-neutral-500 hover:text-neutral-300 transition-colors"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>{t.adminPortal}</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom copyright & perks */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-neutral-500 gap-4">
          <p>© {new Date().getFullYear()} Soukna. {t.footerRights}</p>
          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 font-medium text-[11px] sm:text-xs">
            <span className="flex items-center gap-1">
              <Truck className="w-3.5 h-3.5 text-brand-lime" />
              {t.fastDispatch}
            </span>
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-brand-lime" />
              {t.inspectBeforePay}
            </span>
            <span className="flex items-center gap-1">
              <Headphones className="w-3.5 h-3.5 text-brand-lime" />
              {t.phoneVerified}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
