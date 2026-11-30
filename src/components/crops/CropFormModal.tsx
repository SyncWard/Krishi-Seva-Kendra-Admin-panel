'use client';

import { useState, type ChangeEvent, type FormEvent } from 'react';
import { ImagePlus, Loader2, Trash2, X } from 'lucide-react';
import { adminFetch, uploadAdminImage } from '@/lib/adminApi';
import type { AdminCropGuide, CropSeason, GallerySlide } from '@/types/admin';
import AlertBanner from '@/components/ui/AlertBanner';
import { CROP_SEASON_OPTIONS } from './cropConstants';

interface CropFormModalProps {
  crop: AdminCropGuide | null;
  onClose: () => void;
  onSaved: () => void;
}

type LangTab = 'en' | 'mr' | 'hi';

function parseLineList(value: string): string[] {
  return value
    .split('\n')
    .map((item) => item.trim())
    .filter(Boolean);
}

export default function CropFormModal({
  crop,
  onClose,
  onSaved,
}: CropFormModalProps) {
  const isEditing = Boolean(crop);
  const [langTab, setLangTab] = useState<LangTab>('en');

  const [name, setName] = useState({
    en: crop?.name?.en || '',
    mr: crop?.name?.mr || '',
    hi: crop?.name?.hi || '',
  });
  const [tagline, setTagline] = useState({
    en: crop?.tagline?.en || '',
    mr: crop?.tagline?.mr || '',
    hi: crop?.tagline?.hi || '',
  });
  const [summary, setSummary] = useState({
    en: crop?.summary?.en || '',
    mr: crop?.summary?.mr || '',
    hi: crop?.summary?.hi || '',
  });

  const [season, setSeason] = useState<CropSeason>(crop?.season || 'kharif');
  const [sowingShort, setSowingShort] = useState(crop?.sowingShort || '');
  const [sowingSeason, setSowingSeason] = useState(crop?.sowingSeason || '');
  const [harvestTime, setHarvestTime] = useState(crop?.harvestTime || '');
  const [soil, setSoil] = useState(crop?.soil || '');
  const [water, setWater] = useState(crop?.water || '');
  const [isPopular, setIsPopular] = useState(crop?.isPopular ?? false);

  const [tipsText, setTipsText] = useState(crop?.keyTips?.join('\n') || '');
  const [diseasesText, setDiseasesText] = useState(
    crop?.commonDiseases?.join('\n') || ''
  );

  // Primary gallery slide handles the cover image for the crop guide
  const primarySlide = crop?.gallerySlides?.[0];
  const [coverLabel, setCoverLabel] = useState(primarySlide?.label || '');
  const [coverCaption, setCoverCaption] = useState(primarySlide?.caption || '');
  const [coverImageUrl, setCoverImageUrl] = useState(
    primarySlide?.imageUrl || ''
  );
  const [coverPublicId, setCoverPublicId] = useState(
    primarySlide?.publicId || ''
  );
  const [uploadingImage, setUploadingImage] = useState(false);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError('');
    setUploadingImage(true);
    try {
      const uploaded = await uploadAdminImage(file, 'crops');
      setCoverImageUrl(uploaded.imageUrl);
      setCoverPublicId(uploaded.publicId);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Image upload failed. Check Cloudinary credentials in backend .env.'
      );
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');

    if (!name.en.trim() || !tagline.en.trim() || !summary.en.trim()) {
      setLangTab('en');
      setError('English crop name, tagline, and summary are required.');
      return;
    }

    if (
      !sowingShort.trim() ||
      !sowingSeason.trim() ||
      !harvestTime.trim() ||
      !soil.trim() ||
      !water.trim()
    ) {
      setError('Please fill all sowing, harvest, soil, and water fields.');
      return;
    }

    const existingExtraSlides = crop?.gallerySlides?.slice(1) || [];
    const gallerySlides: GallerySlide[] = [
      {
        label: coverLabel.trim() || `${name.en.trim()} Field`,
        caption: coverCaption.trim() || `${name.en.trim()} crop guide preview`,
        imageUrl: coverImageUrl.trim(),
        publicId: coverPublicId.trim(),
      },
      ...existingExtraSlides,
    ];

    const payload = {
      name: { en: name.en.trim(), mr: name.mr.trim(), hi: name.hi.trim() },
      tagline: {
        en: tagline.en.trim(),
        mr: tagline.mr.trim(),
        hi: tagline.hi.trim(),
      },
      summary: {
        en: summary.en.trim(),
        mr: summary.mr.trim(),
        hi: summary.hi.trim(),
      },
      season,
      sowingShort: sowingShort.trim(),
      sowingSeason: sowingSeason.trim(),
      harvestTime: harvestTime.trim(),
      soil: soil.trim(),
      water: water.trim(),
      isPopular,
      keyTips: parseLineList(tipsText),
      commonDiseases: parseLineList(diseasesText),
      gallerySlides,
    };

    setSaving(true);
    try {
      if (isEditing && crop) {
        await adminFetch(`/api/crops/${crop._id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        await adminFetch('/api/crops', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }
      onSaved();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to save crop guide.'
      );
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
              {isEditing ? 'Edit Crop Guide' : 'Add New Crop Guide'}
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

        {/* Form Body */}
        <form
          onSubmit={handleSubmit}
          className="p-6 space-y-5 overflow-y-auto flex-1"
        >
          <AlertBanner type="error" message={error} />

          {/* Localized Content Tabs */}
          <div className="rounded-2xl border border-green-200 bg-brand-surface/50 p-4 space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wide text-brand-dark">
                Localized Name, Tagline &amp; Summary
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
                    {code === 'en'
                      ? 'English *'
                      : code === 'mr'
                        ? 'Marathi (MR)'
                        : 'Hindi (HI)'}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Crop Name ({langTab.toUpperCase()})
                </label>
                <input
                  type="text"
                  required={langTab === 'en'}
                  value={name[langTab]}
                  onChange={(e) =>
                    setName({ ...name, [langTab]: e.target.value })
                  }
                  placeholder={
                    langTab === 'en'
                      ? 'e.g., Soybean'
                      : 'Enter translated crop name'
                  }
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-xl bg-white focus:outline-none focus:border-brand-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Tagline ({langTab.toUpperCase()})
                </label>
                <input
                  type="text"
                  required={langTab === 'en'}
                  value={tagline[langTab]}
                  onChange={(e) =>
                    setTagline({ ...tagline, [langTab]: e.target.value })
                  }
                  placeholder="e.g., High Yield & Good Profit"
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-xl bg-white focus:outline-none focus:border-brand-primary"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Summary ({langTab.toUpperCase()})
              </label>
              <textarea
                rows={3}
                required={langTab === 'en'}
                value={summary[langTab]}
                onChange={(e) =>
                  setSummary({ ...summary, [langTab]: e.target.value })
                }
                placeholder="Short overview of climate, profitability, and regional suitability..."
                className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-xl bg-white focus:outline-none focus:border-brand-primary"
              />
            </div>
          </div>

          {/* Agronomic Specs Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Season *
              </label>
              <select
                value={season}
                onChange={(e) => setSeason(e.target.value as CropSeason)}
                className="w-full px-3 py-2.5 text-sm font-semibold border border-gray-300 rounded-xl bg-white focus:outline-none focus:border-brand-primary"
              >
                {CROP_SEASON_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Sowing Short *
              </label>
              <input
                type="text"
                required
                value={sowingShort}
                onChange={(e) => setSowingShort(e.target.value)}
                placeholder="Jun - Jul"
                className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-xl focus:outline-none focus:border-brand-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Harvest Time *
              </label>
              <input
                type="text"
                required
                value={harvestTime}
                onChange={(e) => setHarvestTime(e.target.value)}
                placeholder="90 - 110 Days"
                className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-xl focus:outline-none focus:border-brand-primary"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Full Sowing Window *
              </label>
              <input
                type="text"
                required
                value={sowingSeason}
                onChange={(e) => setSowingSeason(e.target.value)}
                placeholder="June - July (Kharif)"
                className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-xl focus:outline-none focus:border-brand-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Soil Type *
              </label>
              <input
                type="text"
                required
                value={soil}
                onChange={(e) => setSoil(e.target.value)}
                placeholder="Well Drained Medium Black"
                className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-xl focus:outline-none focus:border-brand-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Water Requirement *
              </label>
              <input
                type="text"
                required
                value={water}
                onChange={(e) => setWater(e.target.value)}
                placeholder="Moderate (Drip Recommended)"
                className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-xl focus:outline-none focus:border-brand-primary"
              />
            </div>
          </div>

          {/* Popular Toggle */}
          <div className="rounded-xl bg-gray-50 border border-gray-200 px-4 py-3">
            <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-gray-800 cursor-pointer">
              <input
                type="checkbox"
                checked={isPopular}
                onChange={(e) => setIsPopular(e.target.checked)}
                className="w-4 h-4 accent-brand-primary"
              />
              <span>Mark as Popular Crop Guide (shown first on website)</span>
            </label>
          </div>

          {/* Cover Image Upload (Cloudinary) */}
          <div className="rounded-2xl border border-gray-200 p-4 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wide text-gray-700">
                Cover Image (Gallery Slide 1)
              </span>
              <label className="inline-flex items-center gap-1.5 bg-brand-mint hover:bg-green-200 text-brand-dark text-xs font-bold px-3.5 py-2 rounded-lg cursor-pointer transition-colors">
                {uploadingImage ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <ImagePlus className="w-4 h-4" />
                )}
                <span>
                  {uploadingImage ? 'Uploading...' : 'Upload to Cloudinary'}
                </span>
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
              {coverImageUrl && (
                <div className="relative w-20 h-20 rounded-xl border border-gray-200 overflow-hidden bg-gray-50 shrink-0">
                  <img
                    src={coverImageUrl}
                    alt={name.en || 'Crop preview'}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setCoverImageUrl('');
                      setCoverPublicId('');
                    }}
                    aria-label="Remove image"
                    className="absolute top-1 right-1 bg-red-600 text-white p-1 rounded-full cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              )}

              <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="url"
                  value={coverImageUrl}
                  onChange={(e) => setCoverImageUrl(e.target.value)}
                  placeholder="Image URL (https://...)"
                  className="sm:col-span-2 w-full px-3.5 py-2 text-xs sm:text-sm border border-gray-300 rounded-xl focus:outline-none focus:border-brand-primary"
                />
                <input
                  type="text"
                  value={coverLabel}
                  onChange={(e) => setCoverLabel(e.target.value)}
                  placeholder="Slide label (e.g., Soybean Pods)"
                  className="w-full px-3 py-2 text-xs border border-gray-300 rounded-xl focus:outline-none focus:border-brand-primary"
                />
                <input
                  type="text"
                  value={coverCaption}
                  onChange={(e) => setCoverCaption(e.target.value)}
                  placeholder="Slide caption"
                  className="w-full px-3 py-2 text-xs border border-gray-300 rounded-xl focus:outline-none focus:border-brand-primary"
                />
              </div>
            </div>
          </div>

          {/* Key Tips & Common Diseases */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Key Cultivation Tips (1 per line)
              </label>
              <textarea
                rows={4}
                value={tipsText}
                onChange={(e) => setTipsText(e.target.value)}
                placeholder={
                  'Use certified seeds\nMaintain proper spacing (45 cm x 5 cm)'
                }
                className="w-full px-3 py-2 text-xs sm:text-sm border border-gray-300 rounded-xl focus:outline-none focus:border-brand-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Common Pests &amp; Diseases (1 per line)
              </label>
              <textarea
                rows={4}
                value={diseasesText}
                onChange={(e) => setDiseasesText(e.target.value)}
                placeholder={'Yellow Mosaic Virus\nStem Fly\nRust'}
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
                {saving
                  ? 'Saving...'
                  : isEditing
                    ? 'Update Guide'
                    : 'Create Guide'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}