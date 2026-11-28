'use client';

import React, { forwardRef } from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helperText, className = '', ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-1.5">
            {label} {props.required && <span className="text-red-500">*</span>}
          </label>
        )}
        <input
          ref={ref}
          className={`w-full px-4 py-2.5 bg-white border rounded-xl text-brand-black placeholder:text-neutral-400 text-sm transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-brand-black/20 ${
            error ? 'border-brand-danger focus:border-brand-danger' : 'border-neutral-200 focus:border-brand-black'
          } ${className}`}
          {...props}
        />
        {error && <p className="mt-1 text-xs text-brand-danger">{error}</p>}
        {!error && helperText && <p className="mt-1 text-xs text-neutral-500">{helperText}</p>}
      </div>
    );
  }
);

Input.displayName = 'Input';
