'use client';

import React from 'react';
import { Loader2 } from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'lime' | 'outline' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  className = '',
  disabled,
  ...props
}) => {
  const baseClasses = 'inline-flex items-center justify-center font-medium transition-all duration-200 select-none disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2';

  const sizeClasses = {
    sm: 'text-xs px-3.5 py-1.5 rounded-full gap-1.5',
    md: 'text-sm px-5 py-2.5 rounded-full gap-2',
    lg: 'text-base px-7 py-3.5 rounded-full gap-2.5',
  };

  const variantClasses = {
    primary: 'bg-brand-black text-white hover:bg-neutral-800 focus:ring-neutral-900',
    secondary: 'bg-brand-stone text-brand-black hover:bg-brand-stoneDark focus:ring-brand-stoneDark',
    lime: 'bg-brand-lime text-brand-black font-semibold hover:bg-brand-limeHover focus:ring-brand-lime',
    outline: 'border border-brand-black/20 text-brand-black hover:bg-brand-black/5 focus:ring-brand-black',
    danger: 'bg-brand-danger text-white hover:bg-red-700 focus:ring-red-600',
    ghost: 'text-brand-black hover:bg-brand-black/5 focus:ring-brand-black/20',
  };

  return (
    <button
      className={`${baseClasses} ${sizeClasses[size]} ${variantClasses[variant]} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading && <Loader2 className="w-4 h-4 animate-spin text-current" />}
      {children}
    </button>
  );
};
