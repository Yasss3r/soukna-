'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Star,
  CheckCircle,
  XCircle,
  Package,
  AlertCircle
} from 'lucide-react';
import { Product, Category } from '@/types';
import { api } from '@/services/api';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { ImageUploader } from '@/components/admin/ImageUploader';
import { ProductImageManager, ManagedImage } from '@/components/admin/ProductImageManager';

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState('all');

  // Modal form states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Form Fields
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    category_id: '',
    price: '',
    old_price: '',
    stock_quantity: '10',
    description: '',
    main_image: '',
    is_active: 1,
    is_featured: 0,
  });

  const [galleryImages, setGalleryImages] = useState<ManagedImage[]>([]);
  const [marketingImages, setMarketingImages] = useState<ManagedImage[]>([]);

  // Delete confirmation
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const [prodRes, catRes] = await Promise.all([
        api.adminGetProducts({
          q: search || undefined,
          category_id: selectedCat !== 'all' ? selectedCat : undefined,
          limit: 100,
        }),
        api.adminGetCategories(),
      ]);

      if (prodRes.success) setProducts(prodRes.data);
      if (catRes.success) setCategories(catRes.data);
    } catch (err) {
      console.error('Failed to load products', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [search, selectedCat]);

  const handleOpenCreate = () => {
    setEditingProduct(null);
    setFormData({
      name: '',
      slug: '',
      category_id: categories[0]?.id ? String(categories[0].id) : '',
      price: '',
      old_price: '',
      stock_quantity: '10',
      description: '',
      main_image: '',
      is_active: 1,
      is_featured: 0,
    });
    setGalleryImages([]);
    setMarketingImages([]);
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = async (p: Product) => {
    setEditingProduct(p);
    setFormData({
      name: p.name,
      slug: p.slug,
      category_id: p.category_id ? String(p.category_id) : '',
      price: String(p.price),
      old_price: p.old_price ? String(p.old_price) : '',
      stock_quantity: String(p.stock_quantity),
      description: p.description || '',
      main_image: p.main_image || '',
      is_active: p.is_active ? 1 : 0,
      is_featured: p.is_featured ? 1 : 0,
    });
    setFormError(null);
    setIsModalOpen(true);

    // Fetch full details with both gallery and marketing images
    try {
      const fullRes = await api.adminGetProduct(p.id);
      if (fullRes.success && fullRes.data) {
        const prod = fullRes.data;
        const gal = prod.gallery_images || prod.images?.filter((i) => (i.image_type || 'gallery') === 'gallery') || [];
        const mkt = prod.marketing_images || prod.images?.filter((i) => i.image_type === 'marketing') || [];
        setGalleryImages(gal);
        setMarketingImages(mkt);
        if (prod.main_image) {
          setFormData((prev) => ({ ...prev, main_image: prod.main_image }));
        }
      }
    } catch (e) {
      console.error('Error fetching full product images', e);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!formData.name.trim()) {
      setFormError('Product name is required.');
      return;
    }
    if (!formData.price || isNaN(Number(formData.price))) {
      setFormError('Valid product price is required.');
      return;
    }

    setIsSaving(true);
    try {
      const finalMainImage = formData.main_image || galleryImages[0]?.image_url || '';

      const payload: any = {
        name: formData.name,
        slug: formData.slug || undefined,
        category_id: formData.category_id ? Number(formData.category_id) : null,
        price: Number(formData.price),
        old_price: formData.old_price ? Number(formData.old_price) : null,
        stock_quantity: Number(formData.stock_quantity) || 0,
        description: formData.description,
        main_image: finalMainImage,
        is_active: formData.is_active,
        is_featured: formData.is_featured,
        images: galleryImages.map((img, idx) => ({
          image_url: img.image_url,
          image_type: 'gallery',
          sort_order: idx,
        })),
        marketing_images: marketingImages.map((img, idx) => ({
          image_url: img.image_url,
          image_type: 'marketing',
          sort_order: idx,
        })),
      };

      if (editingProduct) {
        await api.adminUpdateProduct(editingProduct.id, payload);
      } else {
        await api.adminCreateProduct(payload);
      }

      setIsModalOpen(false);
      fetchProducts();
    } catch (err: any) {
      setFormError(err.message || 'Failed to save product.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggle = async (id: number, field: 'is_active' | 'is_featured') => {
    try {
      await api.adminToggleProduct(id, field);
      setProducts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, [field]: !p[field] } : p))
      );
    } catch {
      alert('Failed to toggle status');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await api.adminDeleteProduct(id);
      setDeletingId(null);
      fetchProducts();
    } catch {
      alert('Failed to delete product');
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-neutral-500 block mb-1">
            Inventory & Catalog
          </span>
          <h1 className="text-3xl font-black uppercase tracking-tight text-brand-black">
            Manage Products
          </h1>
        </div>
        <Button variant="primary" size="md" onClick={handleOpenCreate}>
          <Plus className="w-4 h-4" />
          <span>Add New Product</span>
        </Button>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white p-4 rounded-3xl border border-neutral-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:max-w-xs">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-xs bg-brand-offwhite border border-neutral-200 rounded-full focus:outline-none focus:ring-2 focus:ring-brand-black/20"
          />
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <select
            value={selectedCat}
            onChange={(e) => setSelectedCat(e.target.value)}
            className="px-3 py-2 text-xs bg-brand-offwhite border border-neutral-200 rounded-full focus:outline-none focus:ring-2 focus:ring-brand-black/20 font-semibold"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <span className="text-xs text-neutral-500 font-semibold whitespace-nowrap">
            {products.length} Products
          </span>
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-4xl border border-neutral-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-xs text-neutral-500">Loading products...</div>
        ) : products.length === 0 ? (
          <div className="p-12 text-center text-xs text-neutral-500">No products found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-brand-stone/40 border-b border-neutral-200 text-neutral-500 font-bold uppercase tracking-wider">
                  <th className="py-3.5 px-4">Item</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Price</th>
                  <th className="py-3.5 px-4">Stock</th>
                  <th className="py-3.5 px-4 text-center">Featured</th>
                  <th className="py-3.5 px-4 text-center">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-neutral-50/80 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-brand-stone flex-shrink-0">
                          <Image
                            src={p.main_image || 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=200&q=80'}
                            alt={p.name}
                            fill
                            className="object-cover"
                            unoptimized
                          />
                        </div>
                        <div>
                          <p className="font-bold text-brand-black">{p.name}</p>
                          <p className="text-[11px] text-neutral-400 font-mono">/{p.slug}</p>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-4 text-neutral-600 font-medium">
                      {p.category_name || '—'}
                    </td>

                    <td className="py-3 px-4 font-bold text-brand-black">
                      ${Number(p.price).toFixed(2)}
                      {p.old_price && (
                        <span className="block text-[11px] text-neutral-400 line-through font-normal">
                          ${Number(p.old_price).toFixed(2)}
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-4">
                      <span
                        className={`font-black px-2 py-0.5 rounded-md text-[11px] ${
                          p.stock_quantity === 0
                            ? 'bg-rose-100 text-rose-800'
                            : p.stock_quantity <= 5
                            ? 'bg-amber-100 text-amber-900'
                            : 'bg-neutral-100 text-neutral-700'
                        }`}
                      >
                        {p.stock_quantity}
                      </span>
                    </td>

                    <td className="py-3 px-4 text-center">
                      <button
                        onClick={() => handleToggle(p.id, 'is_featured')}
                        className={`p-1.5 rounded-lg transition-colors ${
                          p.is_featured
                            ? 'text-amber-500 hover:text-amber-600'
                            : 'text-neutral-300 hover:text-neutral-400'
                        }`}
                        title="Toggle Featured"
                      >
                        <Star className="w-4 h-4 fill-current" />
                      </button>
                    </td>

                    <td className="py-3 px-4 text-center">
                      <button
                        onClick={() => handleToggle(p.id, 'is_active')}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold"
                      >
                        {p.is_active ? (
                          <span className="text-emerald-700 flex items-center gap-1">
                            <CheckCircle className="w-3.5 h-3.5" /> Active
                          </span>
                        ) : (
                          <span className="text-neutral-400 flex items-center gap-1">
                            <XCircle className="w-3.5 h-3.5" /> Hidden
                          </span>
                        )}
                      </button>
                    </td>

                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => handleOpenEdit(p)}
                          className="p-1.5 rounded-lg hover:bg-neutral-200 text-neutral-600 transition-colors"
                          title="Edit"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        {deletingId === p.id ? (
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleDelete(p.id)}
                              className="px-2 py-1 bg-red-600 text-white rounded text-[10px] font-bold"
                            >
                              Confirm
                            </button>
                            <button
                              onClick={() => setDeletingId(null)}
                              className="px-2 py-1 bg-neutral-200 text-neutral-700 rounded text-[10px]"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setDeletingId(p.id)}
                            className="p-1.5 rounded-lg hover:bg-rose-100 text-neutral-400 hover:text-rose-600 transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Product Create / Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingProduct ? 'Edit Product' : 'Create New Product'}
        maxWidth="3xl"
      >
        <form onSubmit={handleSaveProduct} className="space-y-4">
          {formError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <Input
                label="Product Title"
                required
                placeholder="e.g. Heavyweight Boxy Overshirt"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>

            <Input
              label="URL Slug (Optional)"
              placeholder="auto-generated-if-empty"
              value={formData.slug}
              onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
            />

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-1.5">
                Category
              </label>
              <select
                value={formData.category_id}
                onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                className="w-full px-4 py-2.5 bg-white border border-neutral-200 rounded-xl text-brand-black text-sm focus:outline-none focus:ring-2 focus:ring-brand-black/20"
              >
                <option value="">No Category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <Input
              label="Selling Price ($)"
              type="number"
              step="0.01"
              required
              placeholder="145.00"
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: e.target.value })}
            />

            <Input
              label="Old Price ($) (Optional for Sale)"
              type="number"
              step="0.01"
              placeholder="185.00"
              value={formData.old_price}
              onChange={(e) => setFormData({ ...formData, old_price: e.target.value })}
            />

            <Input
              label="Stock Quantity"
              type="number"
              required
              min="0"
              value={formData.stock_quantity}
              onChange={(e) => setFormData({ ...formData, stock_quantity: e.target.value })}
            />

            <div className="flex items-center gap-6 pt-6">
              <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-brand-black">
                <input
                  type="checkbox"
                  checked={formData.is_active === 1}
                  onChange={(e) => setFormData({ ...formData, is_active: e.target.checked ? 1 : 0 })}
                  className="rounded text-brand-black focus:ring-brand-black"
                />
                Active (Visible)
              </label>

              <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-brand-black">
                <input
                  type="checkbox"
                  checked={formData.is_featured === 1}
                  onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked ? 1 : 0 })}
                  className="rounded text-brand-black focus:ring-brand-black"
                />
                Featured on Homepage
              </label>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-1.5">
                Product Description
              </label>
              <textarea
                rows={3}
                placeholder="Product specs, fabric details, sizing recommendations..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-4 py-2.5 bg-white border border-neutral-200 rounded-xl text-brand-black placeholder:text-neutral-400 text-sm focus:outline-none focus:ring-2 focus:ring-brand-black/20"
              />
            </div>

            <div className="sm:col-span-2">
              <ProductImageManager
                galleryImages={galleryImages}
                marketingImages={marketingImages}
                mainImage={formData.main_image}
                onChangeGallery={setGalleryImages}
                onChangeMarketing={setMarketingImages}
                onChangeMainImage={(url) => setFormData((prev) => ({ ...prev, main_image: url }))}
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-neutral-100">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setIsModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              isLoading={isSaving}
            >
              Save Product
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
