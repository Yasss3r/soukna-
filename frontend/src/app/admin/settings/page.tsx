'use client';

import React, { useEffect, useState } from 'react';
import {
  Save,
  CheckCircle2,
  Lock,
  Store,
  Sparkles,
  Phone,
  Mail,
  MapPin,
  AlertCircle
} from 'lucide-react';
import { Settings } from '@/types';
import { api } from '@/services/api';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ImageUploader } from '@/components/admin/ImageUploader';

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Settings>({});
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Password change state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        setLoading(true);
        const res = await api.adminGetSettings();
        if (res.success && res.data) {
          setSettings(res.data);
        }
      } catch (err) {
        console.error('Failed to load settings', err);
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, []);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveSuccess(false);
    setError(null);

    try {
      const res = await api.adminUpdateSettings(settings);
      if (res.success) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to save settings');
    } finally {
      setIsSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordMessage(null);

    if (newPassword !== confirmPassword) {
      setPasswordMessage({ text: 'New passwords do not match.', type: 'error' });
      return;
    }
    if (newPassword.length < 6) {
      setPasswordMessage({ text: 'New password must be at least 6 characters.', type: 'error' });
      return;
    }

    setPasswordSaving(true);
    try {
      const res = await api.adminChangePassword(currentPassword, newPassword);
      if (res.success) {
        setPasswordMessage({ text: 'Password successfully changed.', type: 'success' });
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      }
    } catch (err: any) {
      setPasswordMessage({ text: err.message || 'Failed to update password.', type: 'error' });
    } finally {
      setPasswordSaving(false);
    }
  };

  if (loading) {
    return <div className="p-12 text-center text-xs text-neutral-500">Loading settings...</div>;
  }

  return (
    <div className="space-y-10 max-w-4xl pb-16">
      {/* Header */}
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-neutral-500 block mb-1">
          Store Configuration
        </span>
        <h1 className="text-3xl font-black uppercase tracking-tight text-brand-black">
          Store & Homepage Settings
        </h1>
      </div>

      {saveSuccess && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>All store settings and homepage content have been saved successfully!</span>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSaveSettings} className="space-y-8">
        {/* 1. Store Identity & Delivery */}
        <div className="bg-white p-6 sm:p-8 rounded-4xl border border-neutral-200 shadow-sm space-y-6">
          <div className="flex items-center gap-2 pb-4 border-b border-neutral-100">
            <Store className="w-4 h-4 text-brand-black" />
            <h2 className="text-base font-bold text-brand-black uppercase tracking-wider">
              Store Profile & Delivery Rates
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Store Name"
              value={settings.store_name || ''}
              onChange={(e) => setSettings({ ...settings, store_name: e.target.value })}
            />

            <Input
              label="Tagline"
              value={settings.store_tagline || ''}
              onChange={(e) => setSettings({ ...settings, store_tagline: e.target.value })}
            />

            <Input
              label="Customer Hotline (Phone)"
              value={settings.store_phone || ''}
              onChange={(e) => setSettings({ ...settings, store_phone: e.target.value })}
            />

            <Input
              label="Support Email"
              type="email"
              value={settings.store_email || ''}
              onChange={(e) => setSettings({ ...settings, store_email: e.target.value })}
            />

            <div className="sm:col-span-2">
              <Input
                label="Physical Store Address"
                value={settings.store_address || ''}
                onChange={(e) => setSettings({ ...settings, store_address: e.target.value })}
              />
            </div>

            <Input
              label="Standard Delivery Fee ($)"
              type="number"
              step="0.01"
              value={settings.delivery_fee ?? 15}
              onChange={(e) => setSettings({ ...settings, delivery_fee: Number(e.target.value) })}
              helperText="Charged when total is below free delivery threshold."
            />

            <Input
              label="Free Delivery Threshold ($)"
              type="number"
              step="0.01"
              value={settings.free_delivery_threshold ?? 150}
              onChange={(e) => setSettings({ ...settings, free_delivery_threshold: Number(e.target.value) })}
              helperText="Orders at or above this amount receive free delivery."
            />
          </div>
        </div>

        {/* 2. Homepage Content Manager */}
        <div className="bg-white p-6 sm:p-8 rounded-4xl border border-neutral-200 shadow-sm space-y-6">
          <div className="flex items-center gap-2 pb-4 border-b border-neutral-100">
            <Sparkles className="w-4 h-4 text-brand-black" />
            <h2 className="text-base font-bold text-brand-black uppercase tracking-wider">
              Homepage Hero & Featured Content
            </h2>
          </div>

          <div className="space-y-4">
            <Input
              label="Hero Headline (Oversized)"
              value={settings.hero_title || ''}
              onChange={(e) => setSettings({ ...settings, hero_title: e.target.value })}
            />

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-1.5">
                Hero Subtitle / Description
              </label>
              <textarea
                rows={2}
                value={settings.hero_subtitle || ''}
                onChange={(e) => setSettings({ ...settings, hero_subtitle: e.target.value })}
                className="w-full px-4 py-2.5 bg-white border border-neutral-200 rounded-xl text-brand-black text-sm focus:outline-none focus:ring-2 focus:ring-brand-black/20"
              />
            </div>

            <ImageUploader
              label="Hero Showcase Lifestyle Image"
              value={settings.hero_image || ''}
              onChange={(url) => setSettings({ ...settings, hero_image: url })}
            />
          </div>
        </div>

        {/* Save button */}
        <div className="flex justify-end">
          <Button
            type="submit"
            variant="primary"
            size="lg"
            isLoading={isSaving}
            className="font-bold shadow-lg"
          >
            <Save className="w-4 h-4" />
            <span>Save All Store Settings</span>
          </Button>
        </div>
      </form>

      {/* 3. Admin Account Password Change */}
      <div className="bg-white p-6 sm:p-8 rounded-4xl border border-neutral-200 shadow-sm space-y-6">
        <div className="flex items-center gap-2 pb-4 border-b border-neutral-100">
          <Lock className="w-4 h-4 text-brand-black" />
          <h2 className="text-base font-bold text-brand-black uppercase tracking-wider">
            Admin Security & Password
          </h2>
        </div>

        {passwordMessage && (
          <div
            className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
              passwordMessage.type === 'success'
                ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                : 'bg-rose-50 border border-rose-200 text-rose-800'
            }`}
          >
            {passwordMessage.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600" />
            )}
            <span>{passwordMessage.text}</span>
          </div>
        )}

        <form onSubmit={handleChangePassword} className="space-y-4 max-w-md">
          <Input
            label="Current Password"
            type="password"
            required
            placeholder="••••••••"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />

          <Input
            label="New Password"
            type="password"
            required
            placeholder="••••••••"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            helperText="Minimum 6 characters"
          />

          <Input
            label="Confirm New Password"
            type="password"
            required
            placeholder="••••••••"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />

          <Button
            type="submit"
            variant="secondary"
            size="md"
            isLoading={passwordSaving}
          >
            Update Password
          </Button>
        </form>
      </div>
    </div>
  );
}
