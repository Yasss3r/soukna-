'use client';

import React from 'react';
import { OrderStatus } from '@/types';

interface BadgeProps {
  children?: React.ReactNode;
  variant?: 'lime' | 'neutral' | 'success' | 'danger' | 'warning' | 'info';
  status?: OrderStatus;
  size?: 'sm' | 'md';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant,
  status,
  size = 'md',
  className = '',
}) => {
  let resolvedVariant = variant || 'neutral';
  let resolvedText = children;

  if (status) {
    switch (status) {
      case 'pending':
        resolvedVariant = 'warning';
        resolvedText = resolvedText || 'Pending';
        break;
      case 'confirmed':
        resolvedVariant = 'info';
        resolvedText = resolvedText || 'Confirmed';
        break;
      case 'shipped':
        resolvedVariant = 'neutral';
        resolvedText = resolvedText || 'Shipped';
        break;
      case 'delivered':
        resolvedVariant = 'lime';
        resolvedText = resolvedText || 'Delivered';
        break;
      case 'cancelled':
        resolvedVariant = 'danger';
        resolvedText = resolvedText || 'Cancelled';
        break;
    }
  }

  const variantStyles = {
    lime: 'bg-brand-lime text-brand-black border border-brand-limeHover/50 font-semibold',
    neutral: 'bg-neutral-200 text-neutral-800 border border-neutral-300',
    success: 'bg-emerald-100 text-emerald-800 border border-emerald-200',
    danger: 'bg-rose-100 text-rose-800 border border-rose-200',
    warning: 'bg-amber-100 text-amber-900 border border-amber-200',
    info: 'bg-sky-100 text-sky-800 border border-sky-200',
  };

  const sizeStyles = {
    sm: 'text-[11px] px-2 py-0.5 rounded-md font-medium tracking-wide uppercase',
    md: 'text-xs px-2.5 py-1 rounded-full font-medium',
  };

  return (
    <span
      className={`inline-flex items-center justify-center select-none ${sizeStyles[size]} ${variantStyles[resolvedVariant]} ${className}`}
    >
      {resolvedText}
    </span>
  );
};
