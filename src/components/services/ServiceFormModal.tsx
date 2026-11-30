'use client';

import { useState, type FormEvent } from 'react';
import { Loader2, X } from 'lucide-react';
import { adminFetch } from '@/lib/adminApi';
import type { AdminService, ServiceIconKey } from '@/types/admin';
import AlertBanner from '@/components/ui/AlertBanner';
import { SERVICE_ICON_OPTIONS } from './serviceConstants';

interface ServiceFormModalProps {
  service: AdminService | null;
  defaultOrder: number;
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

export default function ServiceFormModal({
  service,
  defaultOrder,
  onClose,
  onSaved,
}: ServiceFormModalProps) {
  const isEditing = Boolean(service);
  const [langTab, setLangTab] = useState<LangTab>('en');

  const [title, setTitle] = useState({
    en: service?.title?.en || '',
    mr: service?.title?.mr || '',
    hi: service?.title?.hi || '',
  });
  const [shortDesc, setShortDesc] = useState({
    en: service?.shortDesc?.en || '',
    mr: service?.shortDesc?.mr || '',
    hi: service?.shortDesc?.hi || '',
  });

  const [icon, setIcon] = useState<ServiceIconKey>(
    service?.icon || 'consultation'
  );
  const [order, setOrder] = useState(
    service ? String(service.order) : String(defaultOrder)
  );
  const [isActive, setIsActive] = useState(service?.isActive ?? true);
  const [whatsappPrompt, setWhatsappPrompt] = useState(
    service?.whatsappPrompt || ''
  );
  const [highlightsText, setHighlightsText] = useState(
    service?.highlights?.join('\n') || ''
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');

    if (!title.en.trim() || !shortDesc.en.trim()) {
      setLangTab('en');
      setError('English service title and short description are required.');
      return;
    }

    if (!whatsappPrompt.trim()) {
      setError('WhatsApp inquiry message prompt is required.');
      return;
    }

    const payload = {
      title: {
        en: title.en.trim(),
        mr: title.mr.trim(),
        hi: title.hi.trim(),
      },
      shortDesc: {
        en: shortDesc.en.trim(),
        mr: shortDesc.mr.trim(),
        hi: shortDesc.hi.trim(),
      },
      icon,
      order: Number(order) || 0,
      isActive,
      whatsappPrompt: whatsappPrompt.trim(),
      highlights: parseLineList(highlightsText),
    };

    setSaving(true);
    try {
      if (isEditing && service) {
        await adminFetch(`/api/services/${service._id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        await adminFetch('/api/services', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }
      onSaved();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to save service.'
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
        className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-gray-200 overflow-hidden my-auto max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-brand-dark text-white px-6 py-4 flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-lg font-extrabold">
              {isEditing ? 'Edit Service' : 'Add New Service'}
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

          {/* Localized Title & Description */}
          <div className="rounded-2xl border border-green-200 bg-brand-surface/50 p-4 space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wide text-brand-dark">
                Localized Title &amp; Description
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

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Service Title ({langTab.toUpperCase()})
                </label>
                <input
                  type="text"
                  required={langTab === 'en'}
                  value={title[langTab]}
                  onChange={(e) =>
                    setTitle({ ...title, [langTab]: e.target.value })
                  }
                  placeholder={
                    langTab === 'en'
                      ? 'e.g., Soil Testing Information'
                      : 'Enter translated service title'
                  }
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-xl bg-white focus:outline-none focus:border-brand-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Short Description ({langTab.toUpperCase()})
                </label>
                <textarea
                  rows={2}
                  required={langTab === 'en'}
                  value={shortDesc[langTab]}
                  onChange={(e) =>
                    setShortDesc({ ...shortDesc, [langTab]: e.target.value })
                  }
                  placeholder="Concise summary shown on the service card..."
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-xl bg-white focus:outline-none focus:border-brand-primary"
                />
              </div>
            </div>
          </div>

          {/* Icon Selector Grid */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-gray-700">
              Service Icon *
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {SERVICE_ICON_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const selected = icon === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setIcon(opt.value)}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-left text-xs font-bold transition-colors cursor-pointer ${
                      selected
                        ? 'border-brand-primary bg-brand-mint text-brand-dark'
                        : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Display Order & Active Status */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Display Order (lower appears first)
              </label>
              <input
                type="number"
                min={0}
                value={order}
                onChange={(e) => setOrder(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-xl focus:outline-none focus:border-brand-primary"
              />
            </div>

            <div className="rounded-xl bg-gray-50 border border-gray-200 px-4 py-2.5">
              <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-gray-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="w-4 h-4 accent-brand-primary"
                />
                <span>Active (visible on public website)</span>
              </label>
            </div>
          </div>

          {/* WhatsApp Pre-filled Prompt */}
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              WhatsApp Quick Inquiry Prompt *
            </label>
            <textarea
              rows={2}
              required
              value={whatsappPrompt}
              onChange={(e) => setWhatsappPrompt(e.target.value)}
              placeholder="Hello, I want information regarding Soil Testing for my farm."
              className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-xl focus:outline-none focus:border-brand-primary"
            />
          </div>

          {/* Service Highlights */}
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              Key Highlights (1 per line)
            </label>
            <textarea
              rows={4}
              value={highlightsText}
              onChange={(e) => setHighlightsText(e.target.value)}
              placeholder={
                'Field soil sample collection guidance\nUnderstanding soil pH and NPK reports'
              }
              className="w-full px-3.5 py-2 text-xs sm:text-sm border border-gray-300 rounded-xl focus:outline-none focus:border-brand-primary"
            />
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
              disabled={saving}
              className="inline-flex items-center gap-2 bg-brand-primary hover:bg-brand-dark disabled:opacity-60 text-white text-sm font-bold px-6 py-2.5 rounded-xl shadow-xs transition-colors cursor-pointer"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>
                {saving
                  ? 'Saving...'
                  : isEditing
                    ? 'Update Service'
                    : 'Create Service'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}