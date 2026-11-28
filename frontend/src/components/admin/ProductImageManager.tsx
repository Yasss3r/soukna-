'use client';

import React, { useState, useRef } from 'react';
import Image from 'next/image';
import {
  UploadCloud,
  X,
  Star,
  GripVertical,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  Loader2,
  Plus,
  Link as LinkIcon,
  Sparkles,
  Layers,
  Image as ImageIcon
} from 'lucide-react';
import { api } from '@/services/api';
import { Button } from '@/components/ui/Button';

export interface ManagedImage {
  id?: number;
  image_url: string;
  image_type?: 'gallery' | 'marketing';
  sort_order?: number;
}

interface ProductImageManagerProps {
  galleryImages: ManagedImage[];
  marketingImages: ManagedImage[];
  mainImage: string;
  onChangeGallery: (images: ManagedImage[]) => void;
  onChangeMarketing: (images: ManagedImage[]) => void;
  onChangeMainImage: (url: string) => void;
}

export const ProductImageManager: React.FC<ProductImageManagerProps> = ({
  galleryImages,
  marketingImages,
  mainImage,
  onChangeGallery,
  onChangeMarketing,
  onChangeMainImage,
}) => {
  const [activeTab, setActiveTab] = useState<'gallery' | 'marketing'>('gallery');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // URL input states
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [urlInputValue, setUrlInputValue] = useState('');

  // Drag and drop state
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const currentList = activeTab === 'gallery' ? galleryImages : marketingImages;
  const setList = (newList: ManagedImage[]) => {
    if (activeTab === 'gallery') {
      onChangeGallery(newList);
      // If mainImage is empty or removed, pick first gallery image
      if ((!mainImage || !newList.some((i) => i.image_url === mainImage)) && newList.length > 0) {
        onChangeMainImage(newList[0].image_url);
      }
    } else {
      onChangeMarketing(newList);
    }
  };

  // Upload handler for multiple files
  const handleFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    if (files.length === 0) return;

    setUploadError(null);
    setIsUploading(true);

    try {
      const res = await api.adminUploadImages(files);
      if (res.success && res.data) {
        const urls = res.data.urls || (res.data.url ? [res.data.url] : []);
        if (urls.length > 0) {
          const newItems: ManagedImage[] = urls.map((url, idx) => ({
            image_url: url,
            image_type: activeTab,
            sort_order: currentList.length + idx,
          }));

          const updated = [...currentList, ...newItems];
          setList(updated);

          // Auto-set first uploaded image as main if gallery has no main image
          if (activeTab === 'gallery' && (!mainImage || galleryImages.length === 0)) {
            onChangeMainImage(urls[0]);
          }
        }
      } else {
        setUploadError(res.message || 'Failed to upload images.');
      }
    } catch (err: any) {
      setUploadError(err.message || 'Upload error. Supported formats: JPG, PNG, WEBP, GIF < 10MB');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // Add image by URL
  const handleAddUrl = () => {
    const trimmed = urlInputValue.trim();
    if (!trimmed) return;

    const newItem: ManagedImage = {
      image_url: trimmed,
      image_type: activeTab,
      sort_order: currentList.length,
    };
    const updated = [...currentList, newItem];
    setList(updated);

    if (activeTab === 'gallery' && (!mainImage || galleryImages.length === 0)) {
      onChangeMainImage(trimmed);
    }

    setUrlInputValue('');
    setShowUrlInput(false);
  };

  // Remove single image
  const handleRemove = (index: number) => {
    const removedItem = currentList[index];
    const updated = currentList.filter((_, idx) => idx !== index).map((item, idx) => ({
      ...item,
      sort_order: idx,
    }));
    setList(updated);

    if (activeTab === 'gallery' && removedItem.image_url === mainImage) {
      onChangeMainImage(updated[0]?.image_url || '');
    }
  };

  // Drag-and-drop reordering
  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    setDragOverIndex(index);
  };

  const handleDrop = (index: number) => {
    if (draggedIndex === null || draggedIndex === index) {
      setDraggedIndex(null);
      setDragOverIndex(null);
      return;
    }

    const reordered = [...currentList];
    const [movedItem] = reordered.splice(draggedIndex, 1);
    reordered.splice(index, 0, movedItem);

    const updated = reordered.map((item, idx) => ({
      ...item,
      sort_order: idx,
    }));

    setList(updated);
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  // Quick move buttons
  const moveItem = (index: number, direction: 'prev' | 'next') => {
    const targetIndex = direction === 'prev' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= currentList.length) return;

    const reordered = [...currentList];
    const temp = reordered[index];
    reordered[index] = reordered[targetIndex];
    reordered[targetIndex] = temp;

    const updated = reordered.map((item, idx) => ({
      ...item,
      sort_order: idx,
    }));
    setList(updated);
  };

  return (
    <div className="space-y-4 rounded-2xl bg-neutral-50/70 p-4 border border-neutral-200">
      {/* Header and Section Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-neutral-200">
        <div>
          <h3 className="text-sm font-bold text-brand-black flex items-center gap-1.5">
            <ImageIcon className="w-4 h-4 text-brand-black" />
            <span>Product Images & Media Gallery</span>
          </h3>
          <p className="text-xs text-neutral-500">
            Upload multiple images at once, reorder via drag & drop, and select the main photo.
          </p>
        </div>

        {/* Tab switch */}
        <div className="flex bg-neutral-200/80 p-1 rounded-xl text-xs font-bold self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setActiveTab('gallery')}
            className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
              activeTab === 'gallery'
                ? 'bg-white text-brand-black shadow-sm'
                : 'text-neutral-600 hover:text-brand-black'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Main Gallery ({galleryImages.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('marketing')}
            className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
              activeTab === 'marketing'
                ? 'bg-white text-brand-black shadow-sm'
                : 'text-neutral-600 hover:text-brand-black'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>Marketing / Demo ({marketingImages.length})</span>
          </button>
        </div>
      </div>

      {/* Description for active tab */}
      <div className="text-xs text-neutral-600 bg-white p-3 rounded-xl border border-neutral-200 flex items-start gap-2">
        {activeTab === 'gallery' ? (
          <div>
            <strong className="text-brand-black">Main Product Gallery:</strong> Shown beside the product title, price, and order form. Click the star ⭐ on any image to set it as the primary thumbnail.
          </div>
        ) : (
          <div>
            <strong className="text-brand-black">Marketing & Demonstration Section:</strong> Displayed below the product details on the storefront (promotional banners, benefits graphics, dimensions, usage demonstrations) like the reference store.
          </div>
        )}
      </div>

      {/* Upload Zone */}
      <div className="space-y-2">
        <div
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-neutral-300 hover:border-brand-black rounded-2xl p-5 text-center cursor-pointer transition-colors bg-white hover:bg-neutral-50 flex flex-col items-center justify-center gap-2 group"
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFilesSelected}
            multiple
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="hidden"
          />

          {isUploading ? (
            <div className="flex flex-col items-center gap-2 text-neutral-600 py-3">
              <Loader2 className="w-7 h-7 animate-spin text-brand-black" />
              <span className="text-xs font-bold">Uploading image(s)... Please wait</span>
            </div>
          ) : (
            <>
              <div className="w-10 h-10 rounded-full bg-brand-stone flex items-center justify-center text-brand-black group-hover:scale-110 transition-transform">
                <UploadCloud className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-brand-black">
                  Click or drag files here to upload <span className="text-brand-limeDark font-black">multiple images</span>
                </p>
                <p className="text-[11px] text-neutral-400">
                  Select multiple JPG, PNG, WEBP, GIF files (up to 10MB each)
                </p>
              </div>
            </>
          )}
        </div>

        {/* URL Input Toggle */}
        <div className="flex items-center justify-between text-xs text-neutral-500 pt-1">
          <button
            type="button"
            onClick={() => setShowUrlInput(!showUrlInput)}
            className="inline-flex items-center gap-1 font-semibold text-brand-black hover:underline"
          >
            <LinkIcon className="w-3.5 h-3.5" />
            {showUrlInput ? 'Hide URL paste' : 'Or paste direct image URL'}
          </button>
          <span className="text-[11px] text-neutral-400">
            {currentList.length} image(s) in this list
          </span>
        </div>

        {showUrlInput && (
          <div className="flex gap-2 p-2 bg-white rounded-xl border border-neutral-200">
            <input
              type="url"
              placeholder="https://example.com/image.jpg"
              value={urlInputValue}
              onChange={(e) => setUrlInputValue(e.target.value)}
              className="flex-1 px-3 py-1.5 text-xs border border-neutral-200 rounded-lg bg-neutral-50 focus:bg-white focus:outline-none"
            />
            <Button type="button" size="sm" variant="secondary" onClick={handleAddUrl}>
              Add Image
            </Button>
          </div>
        )}

        {uploadError && (
          <p className="text-xs text-brand-danger bg-rose-50 p-2 rounded-lg border border-rose-200 font-medium">
            {uploadError}
          </p>
        )}
      </div>

      {/* Image Previews Grid with Drag & Drop */}
      {currentList.length === 0 ? (
        <div className="py-8 text-center bg-white rounded-2xl border border-dashed border-neutral-200">
          <p className="text-xs font-semibold text-neutral-400">No images added yet to this section.</p>
          <p className="text-[11px] text-neutral-400">Upload multiple photos or paste a URL above.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 pt-2">
          {currentList.map((item, idx) => {
            const isMain = activeTab === 'gallery' && item.image_url === mainImage;
            const isDragged = draggedIndex === idx;
            const isDragOver = dragOverIndex === idx;

            return (
              <div
                key={idx}
                draggable
                onDragStart={() => handleDragStart(idx)}
                onDragOver={(e) => handleDragOver(e, idx)}
                onDrop={() => handleDrop(idx)}
                className={`group relative flex flex-col bg-white rounded-xl border overflow-hidden transition-all shadow-sm ${
                  isMain
                    ? 'border-brand-black ring-2 ring-brand-black/20'
                    : isDragOver
                    ? 'border-brand-lime ring-2 ring-brand-lime scale-105'
                    : 'border-neutral-200 hover:border-neutral-400'
                } ${isDragged ? 'opacity-40' : 'opacity-100'}`}
              >
                {/* Image Box */}
                <div className="relative aspect-square w-full bg-brand-stone">
                  <Image
                    src={item.image_url}
                    alt={`Product image ${idx + 1}`}
                    fill
                    className="object-cover"
                    unoptimized
                  />

                  {/* Drag Handle Indicator */}
                  <div
                    className="absolute top-1.5 left-1.5 p-1 rounded-md bg-black/60 text-white cursor-grab active:cursor-grabbing backdrop-blur-xs"
                    title="Drag to reorder"
                  >
                    <GripVertical className="w-3.5 h-3.5" />
                  </div>

                  {/* Main Badge */}
                  {isMain && (
                    <div className="absolute top-1.5 right-1.5 bg-brand-black text-brand-lime text-[10px] font-extrabold px-2 py-0.5 rounded-full flex items-center gap-1 shadow-md">
                      <Star className="w-3 h-3 fill-brand-lime" />
                      <span>MAIN</span>
                    </div>
                  )}

                  {/* Delete Button */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemove(idx);
                    }}
                    className="absolute bottom-1.5 right-1.5 p-1.5 rounded-lg bg-black/70 hover:bg-rose-600 text-white transition-colors"
                    title="Delete image"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Card Controls Footer */}
                <div className="p-2 flex items-center justify-between bg-neutral-50 border-t border-neutral-100 text-[11px]">
                  {/* Left/Right manual reorder arrows */}
                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveItem(idx, 'prev')}
                      className="p-1 rounded hover:bg-neutral-200 disabled:opacity-20 text-neutral-600"
                      title="Move backward"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <span className="font-bold text-neutral-500 text-[10px] w-4 text-center">
                      #{idx + 1}
                    </span>
                    <button
                      type="button"
                      disabled={idx === currentList.length - 1}
                      onClick={() => moveItem(idx, 'next')}
                      className="p-1 rounded hover:bg-neutral-200 disabled:opacity-20 text-neutral-600"
                      title="Move forward"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Set as Main Button (Gallery only) */}
                  {activeTab === 'gallery' && !isMain && (
                    <button
                      type="button"
                      onClick={() => onChangeMainImage(item.image_url)}
                      className="text-[10px] font-bold text-neutral-600 hover:text-brand-black flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-neutral-200"
                      title="Set as main photo"
                    >
                      <Star className="w-3 h-3 text-neutral-400" />
                      <span>Set Main</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
