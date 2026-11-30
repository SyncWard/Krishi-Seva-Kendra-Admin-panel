'use client';

import { useState, type ChangeEvent, type FormEvent } from 'react';
import { ImagePlus, Loader2, Trash2, X } from 'lucide-react';
import { adminFetch, uploadAdminImage } from '@/lib/adminApi';
import type { AdminProduct } from '@/types/admin';
import AlertBanner from '@/components/ui/AlertBanner';
import { PRODUCT_CATEGORY_OPTIONS } from './productConstants';

interface ProductFormModalProps {
  product: AdminProduct | null;
  onClose: () => void;
  onSaved: () => void;
}

type LangTab = 'en' | 'mr' | 'hi';

function parseCommaList(value: string): string[] {
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function parseLineList(value: string): string[] {
  return value
    .split('\n')
    .map((item) => item.trim())
    .filter(Boolean);
}

export default function ProductFormModal({
  product,
  onClose,
  onSaved,
}: ProductFormModalProps) {
  const isEditing = Boolean(product);
  const [langTab, setLangTab] = useState<LangTab>('en');

  const [name, setName] = useState({
    en: product?.name?.en || '',
    mr: product?.name?.mr || '',
    hi: product?.name?.hi || '',
  });
  const [description, setDescription] = useState({
    en: product?.description?.en || '',
    mr: product?.description?.mr || '',
    hi: product?.description?.hi || '',
  });

  const [category, setCategory] = useState(product?.category || 'seeds');
  const [brand, setBrand] = useState(product?.brand || '');
  const [price, setPrice] = useState(product ? String(product.price) : '');
  const [unit, setUnit] = useState(product?.unit || 'Pack');
  const [badge, setBadge] = useState(product?.badge || '');

  const [showPrice, setShowPrice] = useState(product?.showPrice ?? true);
  const [inStock, setInStock] = useState(product?.inStock ?? true);
  const [isFeatured, setIsFeatured] = useState(product?.isFeatured ?? false);
  const [isPremium, setIsPremium] = useState(product?.isPremium ?? false);

  const [packSizesText, setPackSizesText] = useState(
    product?.packSizes?.join(', ') || '1 Kg, 5 Kg'
  );
  const [highlightsText, setHighlightsText] = useState(
    product?.highlights?.join('\n') || ''
  );
  const [benefitsText, setBenefitsText] = useState(
    product?.keyBenefits?.join('\n') || ''
  );
  const [usageText, setUsageText] = useState(
    product?.usageInstructions?.join('\n') || ''
  );

  const [image, setImage] = useState(product?.image || '');
  const [imagePublicId, setImagePublicId] = useState(product?.imagePublicId || '');
  const [uploadingImage, setUploadingImage] = useState(false);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError('');
    setUploadingImage(true);
    try {
      const uploaded = await uploadAdminImage(file, 'products');
      setImage(uploaded.imageUrl);
      setImagePublicId(uploaded.publicId);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Upload failed. Check Cloudinary credentials in backend .env.'
      );
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');

    if (!name.en.trim() || !description.en.trim()) {
      setLangTab('en');
      setError('English product name and description are required.');
      return;
    }

    if (!brand.trim() || price === '' || Number(price) < 0) {
      setError('Please enter a valid brand and non-negative price.');
      return;
    }

    const payload = {
      name: { en: name.en.trim(), mr: name.mr.trim(), hi: name.hi.trim() },
      description: {
        en: description.en.trim(),
        mr: description.mr.trim(),
        hi: description.hi.trim(),
      },
      category,
      brand: brand.trim(),
      price: Number(price),
      unit: unit.trim() || 'Pack',
      badge: badge.trim(),
      showPrice,
      inStock,
      isFeatured,
      isPremium,
      packSizes: parseCommaList(packSizesText),
      highlights: parseLineList(highlightsText),
      keyBenefits: parseLineList(benefitsText),
      usageInstructions: parseLineList(usageText),
      image: image.trim(),
      imagePublicId: imagePublicId.trim(),
    };

    setSaving(true);
    try {
      if (isEditing && product) {
        await adminFetch(`/api/products/${product._id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        await adminFetch('/api/products', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save product.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-gray-200 overflow-hidden my-auto max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-brand-dark text-white px-6 py-4 flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-lg font-extrabold">
              {isEditing ? 'Edit Product' : 'Add New Product'}
            </h2>
            <p className="text-xs text-green-100">
              English fields are required; Marathi and Hindi translations are optional.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-full hover:bg-white/15 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto flex-1">
          <AlertBanner type="error" message={error} />

          {/* Multilingual Tabs */}
          <div className="rounded-2xl border border-green-200 bg-brand-surface/50 p-4 space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wide text-brand-dark">
                Localized Name &amp; Description
              </span>
              <div className="inline-flex rounded-lg border border-gray-200 bg-white p-0.5">
                {(['en', 'mr', 'hi'] as LangTab[]).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setLangTab(code)}
                    className={`px-3 py-1 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                      langTab === code
                        ? 'bg-brand-dark text-white'
                        : 'text-gray-600 hover:text-brand-dark'
                    }`}
                  >
                    {code === 'en' ? 'English *' : code === 'mr' ? 'मराठी' : 'हिंदी'}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Product Name ({langTab.toUpperCase()})
                </label>
                <input
                  type="text"
                  required={langTab === 'en'}
                  value={name[langTab]}
                  onChange={(e) => setName({ ...name, [langTab]: e.target.value })}
                  placeholder={
                    langTab === 'en'
                      ? 'e.g., Pioneer Maize Seeds (P3412)'
                      : langTab === 'mr'
                        ? 'उदा. पायोनियर मका बियाणे (P3412)'
                        : 'उदा. पायनियर मक्का बीज (P3412)'
                  }
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-xl bg-white focus:outline-none focus:border-brand-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Description ({langTab.toUpperCase()})
                </label>
                <textarea
                  rows={3}
                  required={langTab === 'en'}
                  value={description[langTab]}
                  onChange={(e) =>
                    setDescription({ ...description, [langTab]: e.target.value })
                  }
                  placeholder="Write product details, crop suitability, and dosage summary..."
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-xl bg-white focus:outline-none focus:border-brand-primary"
                />
              </div>
            </div>
          </div>

          {/* Core Specs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2.5 text-sm font-semibold border border-gray-300 rounded-xl bg-white focus:outline-none focus:border-brand-primary"
              >
                {PRODUCT_CATEGORY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Brand *
              </label>
              <input
                type="text"
                required
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="Pioneer, Bayer, IFFCO..."
                className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-xl focus:outline-none focus:border-brand-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Price (₹) *
              </label>
              <input
                type="number"
                min={0}
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="2800"
                className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-xl focus:outline-none focus:border-brand-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Unit *
              </label>
              <input
                type="text"
                required
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="Pack, Bag, Bottle"
                className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-xl focus:outline-none focus:border-brand-primary"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Badge Label (Optional)
              </label>
              <input
                type="text"
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
                placeholder="Top Selling, Best Seller, Popular"
                className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-xl focus:outline-none focus:border-brand-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Pack Sizes (Comma Separated)
              </label>
              <input
                type="text"
                value={packSizesText}
                onChange={(e) => setPackSizesText(e.target.value)}
                placeholder="1 Kg, 5 Kg, 10 Kg"
                className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-xl focus:outline-none focus:border-brand-primary"
              />
            </div>
          </div>

          {/* Toggles */}
          <div className="flex flex-wrap items-center gap-5 rounded-xl bg-gray-50 border border-gray-200 px-4 py-3">
            {[
              { label: 'In Stock', checked: inStock, onChange: setInStock },
              {
                label: 'Show Price Publicly',
                checked: showPrice,
                onChange: setShowPrice,
              },
              {
                label: 'Featured on Homepage',
                checked: isFeatured,
                onChange: setIsFeatured,
              },
              { label: 'Premium Tag', checked: isPremium, onChange: setIsPremium },
            ].map((flag) => (
              <label
                key={flag.label}
                className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-gray-800 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={flag.checked}
                  onChange={(e) => flag.onChange(e.target.checked)}
                  className="w-4 h-4 accent-brand-primary"
                />
                <span>{flag.label}</span>
              </label>
            ))}
          </div>

          {/* Image Upload */}
          <div className="rounded-2xl border border-gray-200 p-4 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wide text-gray-700">
                Product Image
              </span>
              <label className="inline-flex items-center gap-1.5 bg-brand-mint hover:bg-green-200 text-brand-dark text-xs font-bold px-3.5 py-2 rounded-lg cursor-pointer transition-colors">
                {uploadingImage ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <ImagePlus className="w-4 h-4" />
                )}
                <span>{uploadingImage ? 'Uploading...' : 'Upload to Cloudinary'}</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleFileChange}
                  disabled={uploadingImage}
                  className="hidden"
                />
              </label>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3">
              {image && (
                <div className="relative w-20 h-20 rounded-xl border border-gray-200 overflow-hidden bg-gray-50 shrink-0">
                  <img
                    src={image}
                    alt={name.en || 'Product preview'}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setImage('');
                      setImagePublicId('');
                    }}
                    aria-label="Remove image"
                    className="absolute top-1 right-1 bg-red-600 text-white p-1 rounded-full cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              )}

              <input
                type="url"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="Or paste an image URL directly (https://...)"
                className="w-full px-3.5 py-2 text-xs sm:text-sm border border-gray-300 rounded-xl focus:outline-none focus:border-brand-primary"
              />
            </div>
          </div>

          {/* Bullet Lists */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Highlights (1 per line)
              </label>
              <textarea
                rows={4}
                value={highlightsText}
                onChange={(e) => setHighlightsText(e.target.value)}
                placeholder={'High Yield Variety\nDisease Resistant'}
                className="w-full px-3 py-2 text-xs sm:text-sm border border-gray-300 rounded-xl focus:outline-none focus:border-brand-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Key Benefits (1 per line)
              </label>
              <textarea
                rows={4}
                value={benefitsText}
                onChange={(e) => setBenefitsText(e.target.value)}
                placeholder={'Strong root vigor\nUniform grain size'}
                className="w-full px-3 py-2 text-xs sm:text-sm border border-gray-300 rounded-xl focus:outline-none focus:border-brand-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Usage Steps (1 per line)
              </label>
              <textarea
                rows={4}
                value={usageText}
                onChange={(e) => setUsageText(e.target.value)}
                placeholder={'Prepare well-drained soil.\nUse recommended seed rate.'}
                className="w-full px-3 py-2 text-xs sm:text-sm border border-gray-300 rounded-xl focus:outline-none focus:border-brand-primary"
              />
            </div>
          </div>

          {/* Footer */}
          <div className="pt-3 border-t border-gray-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl text-sm font-bold text-gray-700 hover:bg-gray-100 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || uploadingImage}
              className="inline-flex items-center gap-2 bg-brand-primary hover:bg-brand-dark disabled:opacity-60 text-white text-sm font-bold px-6 py-2.5 rounded-xl shadow-xs transition-colors cursor-pointer"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>
                {saving ? 'Saving...' : isEditing ? 'Update Product' : 'Create Product'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}