import type { Metadata, Viewport } from 'next';
import './globals.css';
import { CartProvider } from '@/context/CartContext';
import { AdminAuthProvider } from '@/context/AdminAuthContext';
import { LanguageProvider } from '@/context/LanguageContext';

export const metadata: Metadata = {
  title: 'Soukna - Shop Smart • Live Better | سوقنا',
  description: 'التوصيل سريع لكامل ولايات تونس و الدفع عند الاستلام. تسوق بذكاء وعش أفضل مع سوقنا.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#111111',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ar" dir="rtl" className="scroll-smooth">
      <head>
        <link rel="stylesheet" href="/styles.css" />
      </head>
      <body className="min-h-screen flex flex-col font-sans">
        <LanguageProvider>
          <AdminAuthProvider>
            <CartProvider>
              {children}
            </CartProvider>
          </AdminAuthProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
