'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Lock, Mail, ArrowRight, ShieldCheck, AlertCircle } from 'lucide-react';
import { useAdminAuth } from '@/context/AdminAuthContext';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export default function AdminLoginPage() {
  const { login } = useAdminAuth();
  const [email, setEmail] = useState('admin@store.local');
  const [password, setPassword] = useState('admin123');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      await login(email, password);
    } catch (err: any) {
      setError(err.message || 'Invalid credentials. Please verify your email and password.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-offwhite flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md">
        {/* Brand Header */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-block mb-3">
            <Image
              src="/images/logo.jpg"
              alt="Soukna"
              width={160}
              height={50}
              className="h-10 sm:h-12 w-auto max-h-12 max-w-[180px] object-contain mx-auto"
              style={{ maxHeight: '48px', width: 'auto' }}
              priority
            />
          </Link>
          <h1 className="text-xl sm:text-2xl font-black uppercase text-brand-black tracking-tight">
            Store Management Portal
          </h1>
          <p className="text-xs text-neutral-500 mt-1">
            Sign in to manage products, categories, orders, and storefront settings.
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-neutral-200 shadow-float space-y-6">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Admin Email"
              type="email"
              required
              placeholder="admin@store.local"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <Input
              label="Password"
              type="password"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={isLoading}
              className="w-full font-bold shadow-md"
            >
              <span>Authenticate & Enter</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </form>

          {/* Quick Demo Credentials Info */}
          <div className="pt-4 border-t border-neutral-100 bg-brand-stone/40 -mx-6 -mb-6 sm:-mx-8 sm:-mb-8 p-5 sm:p-6 rounded-b-3xl space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-brand-black">
              <ShieldCheck className="w-4 h-4 text-brand-black" />
              <span>Default Credentials (Pre-seeded)</span>
            </div>
            <div className="text-xs text-neutral-600 space-y-1 font-mono">
              <div>Email: <strong>admin@store.local</strong></div>
              <div>Password: <strong>admin123</strong></div>
            </div>
          </div>
        </div>

        <div className="text-center mt-6">
          <Link href="/" className="text-xs font-semibold text-neutral-500 hover:text-brand-black transition-colors">
            ← Back to Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
