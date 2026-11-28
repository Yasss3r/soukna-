'use client';

import React from 'react';
import { Navbar } from '@/components/storefront/Navbar';
import { Footer } from '@/components/storefront/Footer';

export default function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col min-h-screen bg-brand-offwhite">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
