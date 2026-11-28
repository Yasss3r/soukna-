'use client';

import React, { useState, useRef } from 'react';
import Image from 'next/image';
import { UploadCloud, X, Loader2, Link as LinkIcon } from 'lucide-react';
import { api } from '@/services/api';
import { Button } from '@/components/ui/Button';

interface ImageUploaderProps {
  value: string;
  onChange: (url: string) => void;
  label?: string;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  value,
  onChange,
  label = 'Product Image',
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setIsUploading(true);

    try {
      const res = await api.adminUploadImage(file);
      if (res.success && res.data?.url) {
        onChange(res.data.url);
      } else {
        setError(res.message || 'Upload failed');
      }
    } catch (err: any) {
      setError(err.message || 'Image upload failed. Allowed formats: JPG, PNG, WEBP, GIF < 5MB');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSetUrl = () => {
    if (urlInput.trim()) {
      onChange(urlInput.trim());
      setUrlInput('');
      setShowUrlInput(false);
    }
  };

  return (
    <div className="space-y-2">
      {label && (
        <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700">
          {label}
        </label>
      )}

      {value ? (
        <div className="relative aspect-video w-full max-w-sm rounded-2xl overflow-hidden bg-brand-stone border border-neutral-200 group">
          <Image
            src={value}
            alt="Uploaded preview"
            fill
            className="object-cover"
            unoptimized
          />
          <button
            type="button"
            onClick={() => onChange('')}
            className="absolute top-2 right-2 p-1.5 rounded-full bg-black/70 hover:bg-black text-white transition-colors"
            title="Remove image"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-neutral-300 hover:border-brand-black rounded-2xl p-6 text-center cursor-pointer transition-colors bg-brand-offwhite hover:bg-white flex flex-col items-center justify-center gap-2"
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="hidden"
            />
            {isUploading ? (
              <div className="flex flex-col items-center gap-2 text-neutral-500">
                <Loader2 className="w-6 h-6 animate-spin text-brand-black" />
                <span className="text-xs">Uploading image...</span>
              </div>
            ) : (
              <>
                <UploadCloud className="w-8 h-8 text-neutral-400" />
                <div>
                  <p className="text-xs font-bold text-brand-black">Click to upload file</p>
                  <p className="text-[11px] text-neutral-500">JPG, PNG, WEBP up to 5MB</p>
                </div>
              </>
            )}
          </div>

          <div className="flex items-center justify-between text-xs text-neutral-500">
            <button
              type="button"
              onClick={() => setShowUrlInput(!showUrlInput)}
              className="inline-flex items-center gap-1 font-semibold text-brand-black hover:underline"
            >
              <LinkIcon className="w-3.5 h-3.5" />
              {showUrlInput ? 'Hide URL input' : 'Or paste direct image URL'}
            </button>
          </div>

          {showUrlInput && (
            <div className="flex gap-2">
              <input
                type="url"
                placeholder="https://images.unsplash.com/..."
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                className="flex-1 px-3 py-1.5 text-xs border border-neutral-300 rounded-xl bg-white"
              />
              <Button type="button" size="sm" variant="secondary" onClick={handleSetUrl}>
                Apply
              </Button>
            </div>
          )}
        </div>
      )}

      {error && <p className="text-xs text-brand-danger">{error}</p>}
    </div>
  );
};
