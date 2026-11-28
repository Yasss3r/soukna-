'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function CartPage() {
  const router = useRouter();

  useEffect(() => {
    // The cart concept is removed in favor of direct product ordering
    router.replace('/products');
  }, [router]);

  return null;
}
