'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Menu, X, ArrowRight, ArrowLeft, PhoneCall, Globe, ChevronDown } from 'lucide-react';
import { useLanguage, Language } from '@/context/LanguageContext';

export const Navbar: React.FC = () => {
  const pathname = usePathname();
  const { language, setLanguage, t, isRtl } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);

  const links = [
    { label: t.navHome, href: '/' },
    { label: t.navCatalog, href: '/products' },
    { label: t.navCategories, href: '/categories' },
    { label: t.navHowItWorks, href: '/how-it-works' },
  ];

  const languages: { code: Language; label: string; flag: string }[] = [
    { code: 'ar', label: 'العربية', flag: '🇹🇳' },
    { code: 'fr', label: 'Français', flag: '🇫🇷' },
    { code: 'en', label: 'English', flag: '🇬🇧' },
  ];

  const currentLang = languages.find((l) => l.code === language) || languages[0];

  return (
    <header className="sticky top-0 z-40 w-full bg-brand-offwhite/95 backdrop-blur-md border-b border-brand-stone">
      {/* Top Value Notice Bar: "التوصيل سريع لكامل ولايات تونس و الدفع عند الاستلام" */}
      <div className="bg-brand-black text-brand-offwhite text-[11px] sm:text-xs md:text-sm py-1.5 sm:py-2 px-2 sm:px-4 text-center font-bold flex items-center justify-center gap-1.5 sm:gap-2 shadow-sm leading-snug">
        <PhoneCall className="w-3.5 h-3.5 text-brand-lime flex-shrink-0 animate-pulse" />
        <span className="tracking-normal font-bold">
          التوصيل سريع لكامل ولايات تونس و الدفع عند الاستلام
        </span>
      </div>

      <nav className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between">
        {/* Brand Logo using the user's uploaded logo */}
        <Link href="/" className="flex items-center gap-2 sm:gap-3 group py-1 flex-shrink-0">
          <Image
            src="/images/logo.jpg"
            alt="Soukna Logo - Shop Smart Live Better"
            width={160}
            height={50}
            priority
            className="h-8 sm:h-11 w-auto max-h-8 sm:max-h-11 max-w-[125px] sm:max-w-[180px] object-contain group-hover:scale-105 transition-transform duration-300"
            style={{ maxHeight: '42px', width: 'auto' }}
          />
        </Link>

        {/* Desktop Nav Links */}
        <div className="hidden md:flex items-center gap-8">
          {links.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-bold transition-colors hover:text-brand-black ${
                  isActive ? 'text-brand-black font-extrabold border-b-2 border-brand-lime pb-1' : 'text-neutral-600'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        {/* Right Actions: Language Switcher, Cart & Mobile Menu */}
        <div className="flex items-center gap-1.5 sm:gap-3">
          {/* Language Selector Dropdown */}
          <div className="relative">
            <button
              onClick={() => setLangDropdownOpen(!langDropdownOpen)}
              className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full bg-brand-stone hover:bg-brand-stoneDark transition-colors text-xs font-bold text-brand-black"
              aria-label="Change Language"
            >
              <Globe className="w-3.5 h-3.5 text-neutral-600 flex-shrink-0" />
              <span className="hidden xs:inline sm:inline">{currentLang.flag}</span>
              <span>{currentLang.label}</span>
              <ChevronDown className="w-3 h-3 text-neutral-500" />
            </button>

            {langDropdownOpen && (
              <div
                className={`absolute top-full mt-2 w-36 bg-white rounded-2xl shadow-float border border-neutral-200 py-1.5 z-50 ${
                  isRtl ? 'left-0' : 'right-0'
                }`}
              >
                {languages.map((l) => (
                  <button
                    key={l.code}
                    onClick={() => {
                      setLanguage(l.code);
                      setLangDropdownOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3.5 py-2 text-xs font-bold transition-colors ${
                      language === l.code
                        ? 'bg-brand-lime/30 text-brand-black'
                        : 'text-neutral-700 hover:bg-neutral-100'
                    }`}
                  >
                    <span>{l.label}</span>
                    <span>{l.flag}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-1.5 sm:p-2 rounded-xl text-brand-black hover:bg-brand-stone transition-colors flex-shrink-0"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5 sm:w-6 sm:h-6" /> : <Menu className="w-5 h-5 sm:w-6 sm:h-6" />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-brand-offwhite border-b border-brand-stone px-6 py-6 space-y-4 shadow-lg animate-in slide-in-from-top-4 duration-200">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="block text-base font-bold text-brand-black py-2.5 border-b border-neutral-200"
            >
              {link.label}
            </Link>
          ))}

          {/* Mobile Language Selector */}
          <div className="pt-2">
            <span className="text-xs font-bold text-neutral-500 uppercase block mb-2">
              {language === 'ar' ? 'اختر اللغة' : language === 'fr' ? 'Choisir la langue' : 'Select Language'}
            </span>
            <div className="grid grid-cols-3 gap-2">
              {languages.map((l) => (
                <button
                  key={l.code}
                  onClick={() => {
                    setLanguage(l.code);
                    setMobileMenuOpen(false);
                  }}
                  className={`py-2 px-3 rounded-xl text-xs font-bold border transition-colors flex items-center justify-center gap-1.5 ${
                    language === l.code
                      ? 'bg-brand-black text-brand-lime border-brand-black'
                      : 'bg-white border-neutral-200 text-neutral-700'
                  }`}
                >
                  <span>{l.flag}</span>
                  <span>{l.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="pt-3">
            <Link
              href="/products"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full flex items-center justify-center gap-2 py-3 bg-brand-black text-brand-lime rounded-full text-sm font-extrabold shadow-md"
            >
              <span>{t.shopNow}</span>
              {isRtl ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
