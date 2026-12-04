import { FormEvent, useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import type { Session } from '@supabase/supabase-js';
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  Globe,
  Link2,
  LogOut,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  Search,
  SlidersHorizontal,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import {
  DEFAULT_BRAND_SHORT_LINKS,
  SHORT_DOMAIN,
  SHORT_LINK_BASIC_SELECT,
  SHORT_LINK_FULL_SELECT,
  TURNSTILE_SITE_KEY,
  buildResolvedDestination,
  formatAuthErrorMessage,
  isValidHttpUrl,
  supabase,
  type CustomParamEntry,
  type RedirectType,
  type ShortLink,
} from '../lib/supabase';
import { Header } from './Header';
import { Footer } from './Footer';
import { EmailModal } from './EmailModal';
import { NewsletterModal } from './NewsletterModal';
import { PageMeta } from './PageMeta';
import { Breadcrumb } from './Breadcrumb';
import { TurnstileWidget } from './TurnstileWidget';
import { SPINNING_LOGO_URL, scheduleIdlePreload } from '../lib/imageAssets';

const inputClass =
  'w-full border border-black/35 dark:border-white/40 bg-white dark:bg-black text-black dark:text-white px-3 py-2.5 text-sm font-normal normal-case outline-none focus:border-black dark:focus:border-white transition-colors placeholder:text-neutral-400 dark:placeholder:text-neutral-500';

const compactInputClass =
  'w-full border border-black/30 dark:border-white/35 bg-white dark:bg-black text-black dark:text-white px-2.5 py-2 text-xs sm:text-sm font-normal normal-case outline-none focus:border-black dark:focus:border-white transition-colors placeholder:text-neutral-400 dark:placeholder:text-neutral-500';

const buttonClass =
  'inline-flex items-center justify-center gap-2 border border-black dark:border-white bg-white dark:bg-black text-black dark:text-white hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black px-3.5 py-2 text-xs sm:text-sm font-normal whitespace-nowrap transition-all duration-150 cursor-pointer shadow-[2.5px_2.5px_0px_0px_rgba(0,0,0,1)] dark:shadow-[2.5px_2.5px_0px_0px_rgba(255,255,255,1)] active:shadow-none active:translate-x-[1px] active:translate-y-[1px] disabled:cursor-not-allowed disabled:opacity-40';

const primaryButtonClass =
  'inline-flex items-center justify-center gap-2 border border-black dark:border-white bg-black dark:bg-white text-white dark:text-black hover:bg-white hover:text-black dark:hover:bg-black dark:hover:text-white px-4 py-2.5 text-xs sm:text-sm font-normal whitespace-nowrap transition-all duration-150 cursor-pointer shadow-[2.5px_2.5px_0px_0px_rgba(0,0,0,0.35)] dark:shadow-[2.5px_2.5px_0px_0px_rgba(255,255,255,0.45)] active:shadow-none active:translate-x-[1px] active:translate-y-[1px] disabled:cursor-not-allowed disabled:opacity-40';

const codeModeClass =
  'inline-flex items-center gap-2 border px-3 py-2 text-xs sm:text-sm font-normal transition-colors cursor-pointer';

type EditorTab = 'url' | 'metadata' | 'variables';

type LinkDraft = {
  code: string;
  destination: string;
  metaTitle: string;
  metaDescription: string;
  metaImage: string;
  notes: string;
  tagsText: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  utmTerm: string;
  utmContent: string;
  customParams: CustomParamEntry[];
  forwardParams: boolean;
  redirectType: RedirectType;
  isActive: boolean;
  expiresAt: string;
};

function emptyDraft(): LinkDraft {
  return {
    code: '',
    destination: '',
    metaTitle: '',
    metaDescription: '',
    metaImage: '',
    notes: '',
    tagsText: '',
    utmSource: '',
    utmMedium: '',
    utmCampaign: '',
    utmTerm: '',
    utmContent: '',
    customParams: [],
    forwardParams: true,
    redirectType: 302,
    isActive: true,
    expiresAt: '',
  };
}

function isoToLocalInput(iso?: string | null): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const offsetMinutes = date.getTimezoneOffset();
  const localDate = new Date(date.getTime() - offsetMinutes * 60_000);
  return localDate.toISOString().slice(0, 16);
}

function localInputToIso(localValue: string): string | null {
  const trimmed = localValue.trim();
  if (!trimmed) return null;
  const parsed = new Date(trimmed);
  return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
}

function formatExpirationDate(iso?: string | null): string | null {
  if (!iso) return null;
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function linkToDraft(link: ShortLink): LinkDraft {
  const paramEntries: CustomParamEntry[] =
    link.custom_params && typeof link.custom_params === 'object'
      ? Object.entries(link.custom_params).map(([key, value]) => ({
          key,
          value: String(value ?? ''),
        }))
      : [];

  return {
    code: link.code,
    destination: link.destination,
    metaTitle: link.meta_title ?? '',
    metaDescription: link.meta_description ?? '',
    metaImage: link.meta_image ?? '',
    notes: link.notes ?? '',
    tagsText: Array.isArray(link.tags) ? link.tags.join(', ') : '',
    utmSource: link.utm_source ?? '',
    utmMedium: link.utm_medium ?? '',
    utmCampaign: link.utm_campaign ?? '',
    utmTerm: link.utm_term ?? '',
    utmContent: link.utm_content ?? '',
    customParams: paramEntries,
    forwardParams: link.forward_params !== false,
    redirectType:
      link.redirect_type === 301 ||
      link.redirect_type === 307 ||
      link.redirect_type === 308
        ? link.redirect_type
        : 302,
    isActive: link.is_active !== false,
    expiresAt: isoToLocalInput(link.expires_at),
  };
}

function customParamsArrayToRecord(entries: CustomParamEntry[]): Record<string, string> {
  const record: Record<string, string> = {};
  for (const entry of entries) {
    const key = entry.key.trim();
    if (!key) continue;
    record[key] = entry.value.trim();
  }
  return record;
}

function parseTags(raw: string): string[] {
  return Array.from(
    new Set(
      raw
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
    ),
  );
}

function countLinkVariables(link: ShortLink): number {
  let count = 0;
  if (link.utm_source?.trim()) count += 1;
  if (link.utm_medium?.trim()) count += 1;
  if (link.utm_campaign?.trim()) count += 1;
  if (link.utm_term?.trim()) count += 1;
  if (link.utm_content?.trim()) count += 1;
  if (link.custom_params && typeof link.custom_params === 'object') {
    count += Object.keys(link.custom_params).filter((key) => key.trim().length > 0).length;
  }
  return count;
}

function isSchemaMissingColumnError(err: { code?: string; message?: string } | null | undefined): boolean {
  if (!err) return false;
  if (err.code === '42703' || err.code === 'PGRST204') return true;
  const msg = (err.message ?? '').toLowerCase();
  return msg.includes('column') && (msg.includes('does not exist') || msg.includes('schema cache'));
}

function formatError(error: unknown) {
  return error instanceof Error ? error.message : 'something went wrong. please try again.';
}

function makeCode() {
  const alphabet = '23456789abcdefghjkmnpqrstuvwxyz';
  const maxUnbiasedByte = Math.floor(256 / alphabet.length) * alphabet.length;
  const values = new Uint8Array(16);
  let code = '';

  while (code.length < 8) {
    crypto.getRandomValues(values);
    for (const value of values) {
      if (value >= maxUnbiasedByte) continue;
      code += alphabet[value % alphabet.length];
      if (code.length === 8) break;
    }
  }

  return code;
}

function authLinkType(): 'invite' | 'recovery' | null {
  const hashType = new URLSearchParams(window.location.hash.slice(1)).get('type');
  const queryType = new URLSearchParams(window.location.search).get('type');
  const type = hashType || queryType;
  return type === 'invite' || type === 'recovery' ? type : null;
}

type FallbackMetaPreview = {
  title?: string | null;
  description?: string | null;
  image?: string | null;
  fetchedAt?: string | null;
};

type DraftFieldsSectionProps = {
  draft: LinkDraft;
  onChange: (updater: (current: LinkDraft) => LinkDraft) => void;
  activeTab: EditorTab;
  onTabChange: (tab: EditorTab) => void;
  allowCodeEdit: boolean;
  previewHost: string;
  previewCode: string;
  fallbackMeta?: FallbackMetaPreview;
  onRefreshPreview?: () => void;
  refreshingPreview?: boolean;
};

function DraftFieldsSection({
  draft,
  onChange,
  activeTab,
  onTabChange,
  allowCodeEdit,
  previewHost,
  previewCode,
  fallbackMeta,
  onRefreshPreview,
  refreshingPreview = false,
}: DraftFieldsSectionProps) {
  const customRecord = useMemo(
    () => customParamsArrayToRecord(draft.customParams),
    [draft.customParams],
  );

  const resolvedPreviewUrl = useMemo(
    () =>
      buildResolvedDestination(draft.destination || 'https://example.com', {
        utm_source: draft.utmSource,
        utm_medium: draft.utmMedium,
        utm_campaign: draft.utmCampaign,
        utm_term: draft.utmTerm,
        utm_content: draft.utmContent,
        custom_params: customRecord,
      }),
    [
      draft.destination,
      draft.utmSource,
      draft.utmMedium,
      draft.utmCampaign,
      draft.utmTerm,
      draft.utmContent,
      customRecord,
    ],
  );

  const hasMetadata = Boolean(
    draft.metaTitle.trim() ||
      draft.metaDescription.trim() ||
      draft.metaImage.trim() ||
      draft.notes.trim() ||
      draft.tagsText.trim(),
  );

  const variablesCount =
    [
      draft.utmSource,
      draft.utmMedium,
      draft.utmCampaign,
      draft.utmTerm,
      draft.utmContent,
    ].filter((v) => v.trim().length > 0).length + Object.keys(customRecord).length;

  const hasBehaviorOverrides =
    !draft.isActive ||
    draft.redirectType !== 302 ||
    !draft.forwardParams ||
    Boolean(draft.expiresAt.trim());

  const tabClass = (tab: EditorTab) =>
    `inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs font-normal transition-colors cursor-pointer ${
      activeTab === tab
        ? 'border-black dark:border-white bg-black dark:bg-white text-white dark:text-black'
        : 'border-black/25 dark:border-white/30 bg-white dark:bg-black text-black dark:text-white hover:border-black dark:hover:border-white'
    }`;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="short link configuration sections">
        {allowCodeEdit && (
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'url'}
            className={tabClass('url')}
            onClick={() => onTabChange('url')}
          >
            <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>url &amp; code</span>
          </button>
        )}
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'metadata'}
          className={tabClass('metadata')}
          onClick={() => onTabChange('metadata')}
        >
          <Globe className="w-3.5 h-3.5" aria-hidden="true" />
          <span>metadata{hasMetadata ? ' •' : ''}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'variables'}
          className={tabClass('variables')}
          onClick={() => onTabChange('variables')}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
          <span>
            variables
            {variablesCount > 0 || hasBehaviorOverrides
              ? ` (${variablesCount}${hasBehaviorOverrides ? '+' : ''})`
              : ''}
          </span>
        </button>
      </div>

      {allowCodeEdit && activeTab === 'url' && (
        <div className="space-y-4">
          <label className="block space-y-1.5 text-xs text-black dark:text-white">
            <span>destination url</span>
            <input
              className={inputClass}
              type="url"
              placeholder="https://example.com/page"
              required
              value={draft.destination}
              onChange={(event) =>
                onChange((current) => ({ ...current, destination: event.target.value }))
              }
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5 text-xs text-black dark:text-white">
              <span>short code</span>
              <div className="flex items-center border border-black/35 dark:border-white/40 bg-white dark:bg-black focus-within:border-black dark:focus-within:border-white transition-colors">
                <span className="whitespace-nowrap border-r border-black/20 dark:border-white/25 px-3 py-2.5 text-xs font-mono normal-case text-neutral-600 dark:text-neutral-400">
                  {SHORT_DOMAIN}/
                </span>
                <input
                  className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-sm normal-case text-black dark:text-white outline-none placeholder:text-neutral-400 dark:placeholder:text-neutral-500"
                  placeholder="release-name"
                  required
                  value={draft.code}
                  onChange={(event) =>
                    onChange((current) => ({ ...current, code: event.target.value }))
                  }
                />
              </div>
              <span className="block text-[11px] font-mono normal-case text-neutral-500 dark:text-neutral-400">
                also at {previewHost}/s/{draft.code.trim() || 'code'}
              </span>
            </label>

            <div className="space-y-1.5 text-xs text-black dark:text-white">
              <span>link status</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => onChange((current) => ({ ...current, isActive: true }))}
                  className={`flex-1 border px-3 py-2.5 text-xs font-normal transition-colors cursor-pointer ${
                    draft.isActive
                      ? 'border-black dark:border-white bg-black dark:bg-white text-white dark:text-black'
                      : 'border-black/30 dark:border-white/35 bg-white dark:bg-black text-black dark:text-white'
                  }`}
                >
                  active
                </button>
                <button
                  type="button"
                  onClick={() => onChange((current) => ({ ...current, isActive: false }))}
                  className={`flex-1 border px-3 py-2.5 text-xs font-normal transition-colors cursor-pointer ${
                    !draft.isActive
                      ? 'border-black dark:border-white bg-black dark:bg-white text-white dark:text-black'
                      : 'border-black/30 dark:border-white/35 bg-white dark:bg-black text-black dark:text-white'
                  }`}
                >
                  paused
                </button>
              </div>
            </div>
          </div>

          <div className="border border-black/15 dark:border-white/25 bg-neutral-50 dark:bg-neutral-950 p-3 space-y-1">
            <div className="text-[11px] text-neutral-600 dark:text-neutral-400">
              resolved destination preview
            </div>
            <div className="text-xs font-mono normal-case break-all text-black dark:text-white">
              {resolvedPreviewUrl}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'metadata' && (() => {
        const effectiveTitle = draft.metaTitle.trim() || fallbackMeta?.title?.trim() || '';
        const effectiveDescription =
          draft.metaDescription.trim() || fallbackMeta?.description?.trim() || '';
        const effectiveImage = draft.metaImage.trim() || fallbackMeta?.image?.trim() || '';
        const hasAnyPreview = Boolean(effectiveTitle || effectiveDescription || effectiveImage);
        const isUsingFallbackOnly =
          !draft.metaTitle.trim() &&
          !draft.metaDescription.trim() &&
          !draft.metaImage.trim() &&
          Boolean(
            fallbackMeta?.title?.trim() ||
              fallbackMeta?.description?.trim() ||
              fallbackMeta?.image?.trim(),
          );

        return (
          <div className="space-y-4">
            {onRefreshPreview && (
              <div className="flex flex-wrap items-center justify-between gap-2 border border-black/15 dark:border-white/25 bg-white dark:bg-black px-3 py-2 text-[11px] text-neutral-600 dark:text-neutral-400">
                <span>
                  {fallbackMeta?.fetchedAt
                    ? `auto metadata fetched ${new Date(fallbackMeta.fetchedAt).toLocaleString()}`
                    : 'leave fields blank to auto-use destination page metadata when available.'}
                </span>
                <button
                  type="button"
                  onClick={onRefreshPreview}
                  disabled={refreshingPreview}
                  className="inline-flex items-center gap-1.5 border border-black dark:border-white bg-white dark:bg-black text-black dark:text-white hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black px-2.5 py-1 text-[11px] transition-colors cursor-pointer disabled:opacity-40"
                >
                  <RefreshCw
                    className={`w-3 h-3 ${refreshingPreview ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                  <span>{refreshingPreview ? 'refreshing…' : 'refresh preview'}</span>
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block space-y-1.5 text-xs text-black dark:text-white">
                <span>preview title (og:title)</span>
                <input
                  className={compactInputClass}
                  type="text"
                  placeholder={fallbackMeta?.title?.trim() || 'new single out now — drunk ponies'}
                  value={draft.metaTitle}
                  onChange={(event) =>
                    onChange((current) => ({ ...current, metaTitle: event.target.value }))
                  }
                />
              </label>

              <label className="block space-y-1.5 text-xs text-black dark:text-white">
                <span>preview image url (og:image)</span>
                <input
                  className={compactInputClass}
                  type="url"
                  placeholder={fallbackMeta?.image?.trim() || 'https://drunkponies.com/cover.jpg'}
                  value={draft.metaImage}
                  onChange={(event) =>
                    onChange((current) => ({ ...current, metaImage: event.target.value }))
                  }
                />
              </label>
            </div>

            <label className="block space-y-1.5 text-xs text-black dark:text-white">
              <span>preview description (og:description)</span>
              <textarea
                className={`${compactInputClass} min-h-[68px] resize-y`}
                placeholder={
                  fallbackMeta?.description?.trim() ||
                  'listen across all platforms, grab vinyl, and view tour dates.'
                }
                value={draft.metaDescription}
                onChange={(event) =>
                  onChange((current) => ({ ...current, metaDescription: event.target.value }))
                }
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block space-y-1.5 text-xs text-black dark:text-white">
                <span>internal notes</span>
                <input
                  className={compactInputClass}
                  type="text"
                  placeholder="bio link for fall tour announcement"
                  value={draft.notes}
                  onChange={(event) =>
                    onChange((current) => ({ ...current, notes: event.target.value }))
                  }
                />
              </label>

              <label className="block space-y-1.5 text-xs text-black dark:text-white">
                <span>tags (comma separated)</span>
                <input
                  className={compactInputClass}
                  type="text"
                  placeholder="release, press, merch"
                  value={draft.tagsText}
                  onChange={(event) =>
                    onChange((current) => ({ ...current, tagsText: event.target.value }))
                  }
                />
              </label>
            </div>

            {hasAnyPreview && (
              <div className="border border-black dark:border-white bg-neutral-50 dark:bg-neutral-950 p-3 space-y-2">
                <div className="flex items-center justify-between gap-2 text-[11px] text-neutral-600 dark:text-neutral-400">
                  <span>social preview card</span>
                  <span>
                    {isUsingFallbackOnly ? 'auto-fetched from destination' : 'custom + fallback'}
                  </span>
                </div>
                <div className="border border-black/25 dark:border-white/30 bg-white dark:bg-black overflow-hidden">
                  {isValidHttpUrl(effectiveImage) && (
                    <img
                      src={effectiveImage}
                      alt={effectiveTitle || 'link preview'}
                      className="w-full max-h-40 object-cover border-b border-black/20 dark:border-white/25"
                    />
                  )}
                  <div className="p-3 space-y-1">
                    <div className="text-[11px] font-mono normal-case text-neutral-500 dark:text-neutral-400">
                      {SHORT_DOMAIN}/{previewCode || 'code'}
                    </div>
                    <div className="text-xs sm:text-sm font-normal normal-case text-black dark:text-white">
                      {effectiveTitle || 'drunk ponies'}
                    </div>
                    {effectiveDescription && (
                      <div className="text-xs normal-case text-neutral-600 dark:text-neutral-400 line-clamp-2">
                        {effectiveDescription}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })()}

      {activeTab === 'variables' && (
        <div className="space-y-5">
          {/* UTM Variables */}
          <div className="space-y-2.5">
            <div className="text-xs text-black dark:text-white border-b border-black/15 dark:border-white/20 pb-1.5">
              utm tracking variables
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="block space-y-1 text-[11px] text-neutral-700 dark:text-neutral-300">
                <span className="font-mono normal-case">utm_source</span>
                <input
                  className={compactInputClass}
                  type="text"
                  placeholder="instagram"
                  value={draft.utmSource}
                  onChange={(event) =>
                    onChange((current) => ({ ...current, utmSource: event.target.value }))
                  }
                />
              </label>
              <label className="block space-y-1 text-[11px] text-neutral-700 dark:text-neutral-300">
                <span className="font-mono normal-case">utm_medium</span>
                <input
                  className={compactInputClass}
                  type="text"
                  placeholder="social"
                  value={draft.utmMedium}
                  onChange={(event) =>
                    onChange((current) => ({ ...current, utmMedium: event.target.value }))
                  }
                />
              </label>
              <label className="block space-y-1 text-[11px] text-neutral-700 dark:text-neutral-300">
                <span className="font-mono normal-case">utm_campaign</span>
                <input
                  className={compactInputClass}
                  type="text"
                  placeholder="autumn-drop"
                  value={draft.utmCampaign}
                  onChange={(event) =>
                    onChange((current) => ({ ...current, utmCampaign: event.target.value }))
                  }
                />
              </label>
              <label className="block space-y-1 text-[11px] text-neutral-700 dark:text-neutral-300">
                <span className="font-mono normal-case">utm_term</span>
                <input
                  className={compactInputClass}
                  type="text"
                  placeholder="vinyl"
                  value={draft.utmTerm}
                  onChange={(event) =>
                    onChange((current) => ({ ...current, utmTerm: event.target.value }))
                  }
                />
              </label>
              <label className="block space-y-1 text-[11px] text-neutral-700 dark:text-neutral-300 sm:col-span-2">
                <span className="font-mono normal-case">utm_content</span>
                <input
                  className={compactInputClass}
                  type="text"
                  placeholder="story-swipe"
                  value={draft.utmContent}
                  onChange={(event) =>
                    onChange((current) => ({ ...current, utmContent: event.target.value }))
                  }
                />
              </label>
            </div>
          </div>

          {/* Custom Query Variables */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between border-b border-black/15 dark:border-white/20 pb-1.5">
              <span className="text-xs text-black dark:text-white">custom url variables</span>
              <button
                type="button"
                className="inline-flex items-center gap-1 border border-black dark:border-white px-2.5 py-1 text-[11px] hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors cursor-pointer"
                onClick={() =>
                  onChange((current) => ({
                    ...current,
                    customParams: [...current.customParams, { key: '', value: '' }],
                  }))
                }
              >
                <Plus className="w-3 h-3" aria-hidden="true" />
                <span>add variable</span>
              </button>
            </div>

            {draft.customParams.length === 0 ? (
              <p className="text-xs text-neutral-600 dark:text-neutral-400">
                no custom query variables yet. click add variable to attach key=value parameters on redirect.
              </p>
            ) : (
              <div className="space-y-2">
                {draft.customParams.map((entry, idx) => (
                  <div key={idx} className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center">
                    <input
                      className={`${compactInputClass} font-mono`}
                      type="text"
                      placeholder="key (e.g. ref)"
                      value={entry.key}
                      onChange={(event) =>
                        onChange((current) => ({
                          ...current,
                          customParams: current.customParams.map((item, itemIdx) =>
                            itemIdx === idx ? { ...item, key: event.target.value } : item,
                          ),
                        }))
                      }
                    />
                    <input
                      className={compactInputClass}
                      type="text"
                      placeholder="value (e.g. newsletter)"
                      value={entry.value}
                      onChange={(event) =>
                        onChange((current) => ({
                          ...current,
                          customParams: current.customParams.map((item, itemIdx) =>
                            itemIdx === idx ? { ...item, value: event.target.value } : item,
                          ),
                        }))
                      }
                    />
                    <button
                      type="button"
                      className="inline-flex items-center justify-center border border-black/35 dark:border-white/40 px-2.5 py-2 text-xs hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors cursor-pointer"
                      aria-label="remove variable"
                      onClick={() =>
                        onChange((current) => ({
                          ...current,
                          customParams: current.customParams.filter((_, itemIdx) => itemIdx !== idx),
                        }))
                      }
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Redirect Behavior Variables */}
          <div className="space-y-3">
            <div className="text-xs text-black dark:text-white border-b border-black/15 dark:border-white/20 pb-1.5">
              redirect behavior
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block space-y-1 text-[11px] text-neutral-700 dark:text-neutral-300">
                <span>redirect status code</span>
                <select
                  className={compactInputClass}
                  value={draft.redirectType}
                  onChange={(event) =>
                    onChange((current) => ({
                      ...current,
                      redirectType: Number(event.target.value) as RedirectType,
                    }))
                  }
                >
                  <option value={302}>302 — temporary redirect (default)</option>
                  <option value={301}>301 — permanent redirect</option>
                  <option value={307}>307 — temporary (preserve method)</option>
                  <option value={308}>308 — permanent (preserve method)</option>
                </select>
              </label>

              <div className="space-y-1 text-[11px] text-neutral-700 dark:text-neutral-300">
                <span>expires at (optional)</span>
                <div className="flex gap-2">
                  <input
                    className={compactInputClass}
                    type="datetime-local"
                    value={draft.expiresAt}
                    onChange={(event) =>
                      onChange((current) => ({ ...current, expiresAt: event.target.value }))
                    }
                  />
                  {draft.expiresAt && (
                    <button
                      type="button"
                      className="border border-black/35 dark:border-white/40 px-2.5 text-xs hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors cursor-pointer"
                      onClick={() => onChange((current) => ({ ...current, expiresAt: '' }))}
                    >
                      clear
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <label className="inline-flex items-center gap-2 text-xs text-black dark:text-white cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.forwardParams}
                  onChange={(event) =>
                    onChange((current) => ({ ...current, forwardParams: event.target.checked }))
                  }
                  className="accent-black dark:accent-white"
                />
                <span>forward incoming query parameters</span>
              </label>

              {!allowCodeEdit && (
                <label className="inline-flex items-center gap-2 text-xs text-black dark:text-white cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.isActive}
                    onChange={(event) =>
                      onChange((current) => ({ ...current, isActive: event.target.checked }))
                    }
                    className="accent-black dark:accent-white"
                  />
                  <span>active immediately</span>
                </label>
              )}
            </div>
          </div>

          <div className="border border-black/15 dark:border-white/25 bg-neutral-50 dark:bg-neutral-950 p-3 space-y-1">
            <div className="text-[11px] text-neutral-600 dark:text-neutral-400">
              resolved destination preview
            </div>
            <div className="text-xs font-mono normal-case break-all text-black dark:text-white">
              {resolvedPreviewUrl}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function ShortLinksPage() {
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [isNewsletterModalOpen, setIsNewsletterModalOpen] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [links, setLinks] = useState<ShortLink[]>([]);
  const [supportsExtendedFields, setSupportsExtendedFields] = useState(true);
  const [schemaNotice, setSchemaNotice] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordFlow, setPasswordFlow] = useState<'invite' | 'recovery' | null>(authLinkType);
  const [isResettingPassword, setIsResettingPassword] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [captchaResetCount, setCaptchaResetCount] = useState(0);

  // Create form state
  const [createDraft, setCreateDraft] = useState<LinkDraft>(emptyDraft);
  const [codeMode, setCodeMode] = useState<'random' | 'custom'>('random');
  const [showCreateAdvanced, setShowCreateAdvanced] = useState(false);
  const [createAdvancedTab, setCreateAdvancedTab] = useState<EditorTab>('metadata');

  // Edit form state
  const [editingCode, setEditingCode] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<LinkDraft>(emptyDraft);
  const [editTab, setEditTab] = useState<EditorTab>('url');
  const [editError, setEditError] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);
  const [refreshingPreviewCode, setRefreshingPreviewCode] = useState<string | null>(null);

  // Search / filter
  const [searchQuery, setSearchQuery] = useState('');
  const [showDefaultLinks, setShowDefaultLinks] = useState(false);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [copied, setCopied] = useState('');

  useEffect(() => {
    return scheduleIdlePreload(SPINNING_LOGO_URL);
  }, []);

  useEffect(() => {
    if (!supabase) {
      setAuthReady(true);
      return;
    }
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      if (data.session && authLinkType()) setPasswordFlow(authLinkType());
      setAuthReady(true);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((event, nextSession) => {
      setSession(nextSession);
      if (nextSession && (event === 'SIGNED_IN' || event === 'PASSWORD_RECOVERY')) {
        const linkType = authLinkType();
        if (linkType) setPasswordFlow(linkType);
        else if (event === 'PASSWORD_RECOVERY') setPasswordFlow('recovery');
      }
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!supabase || !session) {
      setLinks([]);
      return;
    }
    let cancelled = false;
    supabase
      .from('short_links')
      .select(SHORT_LINK_FULL_SELECT)
      .order('created_at', { ascending: false })
      .then(async ({ data, error: queryError }) => {
        if (cancelled) return;
        if (queryError && isSchemaMissingColumnError(queryError)) {
          const fallback = await supabase
            .from('short_links')
            .select(SHORT_LINK_BASIC_SELECT)
            .order('created_at', { ascending: false });
          if (cancelled) return;
          if (fallback.error) {
            setError(fallback.error.message);
          } else {
            setSupportsExtendedFields(false);
            setSchemaNotice(
              'run the updated supabase/schema.sql in your supabase sql editor to unlock editing urls, metadata, and variables.',
            );
            setLinks((fallback.data ?? []) as unknown as ShortLink[]);
          }
        } else if (queryError) {
          setError(queryError.message);
        } else {
          setSupportsExtendedFields(true);
          setSchemaNotice('');
          setLinks((data ?? []) as unknown as ShortLink[]);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [session]);

  const filteredLinks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return links;
    return links.filter((link) => {
      const haystacks = [
        link.code,
        link.destination,
        link.meta_title ?? '',
        link.meta_description ?? '',
        link.fallback_meta_title ?? '',
        link.fallback_meta_description ?? '',
        link.notes ?? '',
        link.utm_campaign ?? '',
        ...(Array.isArray(link.tags) ? link.tags : []),
      ];
      return haystacks.some((val) => val.toLowerCase().includes(q));
    });
  }, [links, searchQuery]);

  function resetCaptcha() {
    setCaptchaToken(null);
    setCaptchaResetCount((count) => count + 1);
  }

  async function signIn(event: FormEvent) {
    event.preventDefault();
    if (!supabase) return;
    if (TURNSTILE_SITE_KEY && !captchaToken) {
      setError('complete the cloudflare verification first.');
      return;
    }
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
        ...(captchaToken ? { options: { captchaToken } } : {}),
      });
      if (signInError) {
        setError(formatAuthErrorMessage(signInError.message, Boolean(TURNSTILE_SITE_KEY)));
      } else {
        setSession(data.session);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'could not sign in. please try again.');
    } finally {
      setBusy(false);
      resetCaptcha();
    }
  }

  async function setInvitePassword(event: FormEvent) {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true);
    setError('');
    setNotice('');
    const { error: passwordError } = await supabase.auth.updateUser({ password: newPassword });
    if (passwordError) setError(passwordError.message);
    else {
      setPasswordFlow(null);
      setNewPassword('');
      window.history.replaceState({}, document.title, '/links');
      setNotice(passwordFlow === 'recovery' ? 'password reset successfully' : 'password set');
    }
    setBusy(false);
  }

  async function sendPasswordReset(event: FormEvent) {
    event.preventDefault();
    if (!supabase) return;
    if (TURNSTILE_SITE_KEY && !captchaToken) {
      setError('complete the cloudflare verification first.');
      return;
    }
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/links`,
        ...(captchaToken ? { captchaToken } : {}),
      });
      if (resetError) {
        setError(formatAuthErrorMessage(resetError.message, Boolean(TURNSTILE_SITE_KEY)));
      } else {
        setNotice('if an account exists for that email, a password reset link is on its way');
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'could not send the reset link. please try again.',
      );
    } finally {
      setBusy(false);
      resetCaptcha();
    }
  }

  function validateDraftFields(draft: LinkDraft, requireCode: boolean): string | null {
    let parsedDestination: URL;
    try {
      parsedDestination = new URL(draft.destination.trim());
    } catch {
      return 'enter a complete destination URL starting with https://';
    }
    if (!['http:', 'https:'].includes(parsedDestination.protocol)) {
      return 'only http and https destination links are supported';
    }

    if (requireCode && !/^[a-zA-Z0-9_-]{3,40}$/.test(draft.code.trim())) {
      return 'use 3–40 letters, numbers, hyphens, or underscores for the short code';
    }

    if (draft.metaImage.trim() && !isValidHttpUrl(draft.metaImage)) {
      return 'preview image URL must start with http:// or https://';
    }

    return null;
  }

  function draftToExtendedPayload(draft: LinkDraft) {
    return {
      meta_title: draft.metaTitle.trim() || null,
      meta_description: draft.metaDescription.trim() || null,
      meta_image: draft.metaImage.trim() || null,
      notes: draft.notes.trim() || null,
      tags: parseTags(draft.tagsText),
      utm_source: draft.utmSource.trim() || null,
      utm_medium: draft.utmMedium.trim() || null,
      utm_campaign: draft.utmCampaign.trim() || null,
      utm_term: draft.utmTerm.trim() || null,
      utm_content: draft.utmContent.trim() || null,
      custom_params: customParamsArrayToRecord(draft.customParams),
      forward_params: draft.forwardParams,
      redirect_type: draft.redirectType,
      is_active: draft.isActive,
      expires_at: localInputToIso(draft.expiresAt),
    };
  }

  async function createLink(event: FormEvent) {
    event.preventDefault();
    if (!supabase || !session?.user) return;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const validationError = validateDraftFields(createDraft, codeMode === 'custom');
      if (validationError) {
        setError(validationError);
        return;
      }

      const normalizedDestination = new URL(createDraft.destination.trim()).toString();
      const customCodeValue = createDraft.code.trim();
      const extendedPayload = supportsExtendedFields ? draftToExtendedPayload(createDraft) : {};

      let createdLink: ShortLink | null = null;
      let insertError: {
        code: string;
        message: string;
        details?: string | null;
        hint?: string | null;
      } | null = null;
      const attempts = codeMode === 'random' ? 5 : 1;

      for (let attempt = 0; attempt < attempts; attempt += 1) {
        const nextCode = codeMode === 'random' ? makeCode() : customCodeValue;
        const { data, error: dbError } = await supabase
          .from('short_links')
          .insert({
            code: nextCode,
            destination: normalizedDestination,
            user_id: session.user.id,
            ...extendedPayload,
          })
          .select(supportsExtendedFields ? SHORT_LINK_FULL_SELECT : SHORT_LINK_BASIC_SELECT)
          .single();

        if (dbError) {
          if (codeMode === 'random' && dbError.code === '23505') continue;
          insertError = dbError;
          break;
        }

        createdLink = data as unknown as ShortLink;
        break;
      }

      if (insertError) {
        if (insertError.code === '23505') setError('that short code is already taken');
        else {
          const diagnostic = [insertError.message, insertError.details, insertError.hint]
            .filter(Boolean)
            .join(' — ');
          setError(`could not create the link (${insertError.code}): ${diagnostic}`);
        }
      } else if (!createdLink) {
        setError('could not generate a unique short code. please try again.');
      } else {
        setLinks((current) => [createdLink!, ...current]);
        setCreateDraft(emptyDraft());
        setShowCreateAdvanced(false);
        setNotice('short link created');
      }
    } catch (createError) {
      setError(`could not create the link: ${formatError(createError)}`);
    } finally {
      setBusy(false);
    }
  }

  function startEditing(link: ShortLink) {
    if (editingCode === link.code) {
      setEditingCode(null);
      setEditError('');
      return;
    }
    setEditingCode(link.code);
    setEditDraft(linkToDraft(link));
    setEditTab('url');
    setEditError('');
    setNotice('');
  }

  async function saveEdit(event: FormEvent) {
    event.preventDefault();
    if (!supabase || !editingCode) return;

    const validationError = validateDraftFields(editDraft, true);
    if (validationError) {
      setEditError(validationError);
      return;
    }

    setSavingEdit(true);
    setEditError('');
    setError('');
    setNotice('');

    try {
      const normalizedDestination = new URL(editDraft.destination.trim()).toString();
      const nextCode = editDraft.code.trim();
      const payload = supportsExtendedFields
        ? {
            code: nextCode,
            destination: normalizedDestination,
            ...draftToExtendedPayload(editDraft),
          }
        : {
            code: nextCode,
            destination: normalizedDestination,
          };

      const { data, error: updateError } = await supabase
        .from('short_links')
        .update(payload)
        .eq('code', editingCode)
        .select(supportsExtendedFields ? SHORT_LINK_FULL_SELECT : SHORT_LINK_BASIC_SELECT)
        .single();

      if (updateError) {
        if (updateError.code === '23505') {
          setEditError('that short code is already taken');
        } else if (isSchemaMissingColumnError(updateError)) {
          setEditError(
            'your database table needs the latest supabase/schema.sql update before saving edits.',
          );
        } else {
          setEditError(updateError.message || 'could not update short link');
        }
        return;
      }

      if (!data) {
        setEditError(
          'update did not return a row. confirm the update policy in supabase/schema.sql is applied.',
        );
        return;
      }

      const updatedLink = data as unknown as ShortLink;
      setLinks((current) =>
        current.map((item) => (item.code === editingCode ? updatedLink : item)),
      );
      setEditingCode(null);
      setNotice(`updated ${SHORT_DOMAIN}/${updatedLink.code}`);
    } catch (saveError) {
      setEditError(formatError(saveError));
    } finally {
      setSavingEdit(false);
    }
  }

  async function refreshLinkPreview(code: string) {
    if (!supabase) return;
    setRefreshingPreviewCode(code);
    setEditError('');
    setNotice('');

    try {
      const { error: fnError } = await supabase.functions.invoke('sync-link-embed', {
        body: { code },
      });

      if (fnError) {
        setEditError(fnError.message || 'could not refresh destination preview');
        return;
      }

      const { data, error: fetchError } = await supabase
        .from('short_links')
        .select(SHORT_LINK_FULL_SELECT)
        .eq('code', code)
        .single();

      if (fetchError) {
        setEditError(fetchError.message || 'refreshed preview, but could not reload link');
        return;
      }

      if (data) {
        const refreshed = data as unknown as ShortLink;
        setLinks((current) =>
          current.map((item) => (item.code === code ? refreshed : item)),
        );
        setNotice(`refreshed preview for ${SHORT_DOMAIN}/${code}`);
      }
    } catch (refreshError) {
      setEditError(formatError(refreshError));
    } finally {
      setRefreshingPreviewCode(null);
    }
  }

  async function removeLink(code: string) {
    if (!supabase) return;
    const { error: deleteError } = await supabase.from('short_links').delete().eq('code', code);
    if (deleteError) setError(deleteError.message);
    else {
      setLinks((current) => current.filter((link) => link.code !== code));
      if (editingCode === code) setEditingCode(null);
    }
  }

  async function copyLink(code: string, target: 'short' | 'site' = 'short') {
    const value =
      target === 'short'
        ? `https://${SHORT_DOMAIN}/${code}`
        : `${window.location.origin}/s/${code}`;
    await navigator.clipboard.writeText(value);
    setCopied(`${target}:${code}`);
    window.setTimeout(() => setCopied(''), 1600);
  }

  async function signOut() {
    if (!supabase) return;
    await supabase.auth.signOut();
    setSession(null);
  }

  return (
    <div className="relative min-h-screen bg-white dark:bg-black text-black dark:text-white flex flex-col font-['Arial',sans-serif] lowercase selection:bg-black selection:text-white dark:selection:bg-white dark:selection:text-black overflow-hidden transition-colors duration-300">
      <PageMeta
        title="short links | drunk ponies"
        description="private short-link manager for drunk ponies staff and roster artists."
        canonicalPath="/links"
        noindex={true}
        nofollow={true}
        schemaType="WebPage"
        structuredData={{ isAccessibleForFree: false }}
      />
      <Header currentPath="/links" onNewsletterClick={() => setIsNewsletterModalOpen(true)} />

      {/* Subtle Grain / Zine Noise Texture Overlay */}
      <div className="fixed inset-0 pointer-events-none z-30 opacity-[0.14] mix-blend-multiply dark:opacity-[0.07] dark:mix-blend-screen">
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <filter id="noiseFilterLinks">
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch" />
          </filter>
          <rect width="100%" height="100%" filter="url(#noiseFilterLinks)" />
        </svg>
      </div>

      <motion.main
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 flex-1 w-full max-w-3xl mx-auto px-5 sm:px-8 pt-6 sm:pt-10 pb-10 sm:pb-16 flex flex-col space-y-8 text-left"
      >
        <Breadcrumb />

        {/* Top Back Navigation & Action Row */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <a href="/portal" className={buttonClass}>
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>portal</span>
          </a>
          {session && (
            <button type="button" className={buttonClass} onClick={signOut}>
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>sign out</span>
            </button>
          )}
        </div>

        {/* Header Title */}
        <header className="border-b border-black dark:border-white pb-4 space-y-2">
          <div className="inline-block border border-black dark:border-white px-2 py-0.5 text-[11px] font-normal tracking-wide bg-black dark:bg-white text-white dark:text-black">
            private dashboard
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-normal tracking-tight text-black dark:text-white">
            short links
          </h1>
          <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-300 font-normal">
            {session
              ? `create, edit destination urls, customize social metadata, and share links on ${SHORT_DOMAIN} and /s/.`
              : 'sign in with your approved drunk ponies account to manage short links.'}
          </p>
        </header>

        {schemaNotice && (
          <div className="border border-black dark:border-white bg-neutral-50 dark:bg-neutral-950 p-4 text-xs sm:text-sm leading-relaxed text-black dark:text-white">
            {schemaNotice}
          </div>
        )}

        {!supabase ? (
          <section className="border border-black dark:border-white bg-white dark:bg-black p-5 sm:p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)] text-xs sm:text-sm leading-relaxed">
            add <code className="font-mono normal-case">VITE_SUPABASE_URL</code> and{' '}
            <code className="font-mono normal-case">VITE_SUPABASE_PUBLISHABLE_KEY</code> to the
            project environment variables, then redeploy to enable sign-in.
          </section>
        ) : !authReady ? (
          <p className="border border-black/25 dark:border-white/30 p-5 text-xs sm:text-sm text-neutral-600 dark:text-neutral-300">
            checking your session…
          </p>
        ) : session && passwordFlow ? (
          <section className="max-w-md border border-black dark:border-white bg-white dark:bg-black p-5 sm:p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]">
            <form onSubmit={setInvitePassword} className="space-y-5">
              <p className="text-xs sm:text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
                {passwordFlow === 'recovery'
                  ? 'choose a new password for your account.'
                  : 'your invitation is confirmed. set a password to finish creating your account.'}
              </p>
              <label className="block space-y-2 text-xs text-black dark:text-white">
                <span>new password</span>
                <input
                  className={inputClass}
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  required
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                />
              </label>
              <button type="submit" className={primaryButtonClass} disabled={busy}>
                {busy
                  ? 'saving password…'
                  : passwordFlow === 'recovery'
                  ? 'reset password'
                  : 'set password'}
              </button>
            </form>
          </section>
        ) : !session ? (
          <section className="max-w-md border border-black dark:border-white bg-white dark:bg-black p-5 sm:p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]">
            <p className="mb-5 text-xs sm:text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
              {isResettingPassword
                ? "enter your account email and we'll send a password reset link."
                : 'sign in to create and manage short links.'}
            </p>
            <form
              onSubmit={isResettingPassword ? sendPasswordReset : signIn}
              className="space-y-4"
            >
              <label className="block space-y-1.5 text-xs text-black dark:text-white">
                <span>email</span>
                <input
                  className={inputClass}
                  type="email"
                  autoComplete="username"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
              </label>
              {!isResettingPassword && (
                <label className="block space-y-1.5 text-xs text-black dark:text-white">
                  <span>password</span>
                  <input
                    className={inputClass}
                    type="password"
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                  />
                </label>
              )}
              {TURNSTILE_SITE_KEY && (
                <TurnstileWidget
                  siteKey={TURNSTILE_SITE_KEY}
                  resetCounter={captchaResetCount}
                  onTokenChange={setCaptchaToken}
                />
              )}
              <button
                type="submit"
                className={primaryButtonClass}
                disabled={busy || (Boolean(TURNSTILE_SITE_KEY) && !captchaToken)}
              >
                {busy
                  ? isResettingPassword
                    ? 'sending link…'
                    : 'signing in…'
                  : isResettingPassword
                  ? 'send reset link'
                  : 'sign in'}
              </button>
            </form>
            {isResettingPassword ? (
              <button
                type="button"
                className="mt-5 block text-xs underline underline-offset-4 text-neutral-600 dark:text-neutral-300 hover:text-black dark:hover:text-white cursor-pointer"
                onClick={() => {
                  setIsResettingPassword(false);
                  setError('');
                  setNotice('');
                  resetCaptcha();
                }}
              >
                back to sign in
              </button>
            ) : (
              <>
                <button
                  type="button"
                  className="mt-5 block text-xs underline underline-offset-4 text-neutral-600 dark:text-neutral-300 hover:text-black dark:hover:text-white cursor-pointer"
                  onClick={() => {
                    setIsResettingPassword(true);
                    setError('');
                    setNotice('');
                    resetCaptcha();
                  }}
                >
                  forgot password?
                </button>
                <p className="mt-4 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
                  accounts are invite-only. to request access, email{' '}
                  <a
                    className="underline underline-offset-4 text-black dark:text-white hover:opacity-60"
                    href="mailto:support@drunkponies.com?subject=Short%20links%20dashboard%20access"
                  >
                    support@drunkponies.com
                  </a>
                  .
                </p>
              </>
            )}
          </section>
        ) : (
          <>
            {/* Create Short Link Card */}
            <form
              onSubmit={createLink}
              className="border border-black dark:border-white bg-white dark:bg-black p-5 sm:p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)] space-y-5"
            >
              <div className="flex items-center justify-between gap-3 border-b border-black/15 dark:border-white/25 pb-3">
                <div className="flex items-center gap-2 text-xs sm:text-sm font-normal text-black dark:text-white">
                  <Link2 className="w-4 h-4" aria-hidden="true" />
                  <span>create a short link</span>
                </div>
                {supportsExtendedFields && (
                  <button
                    type="button"
                    onClick={() => setShowCreateAdvanced((open) => !open)}
                    className="inline-flex items-center gap-1.5 text-xs underline underline-offset-4 text-neutral-600 dark:text-neutral-300 hover:text-black dark:hover:text-white cursor-pointer"
                  >
                    <span>metadata &amp; variables</span>
                    {showCreateAdvanced ? (
                      <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                  </button>
                )}
              </div>

              <label className="block space-y-1.5 text-xs text-black dark:text-white">
                <span>destination url</span>
                <input
                  className={inputClass}
                  type="url"
                  placeholder="https://example.com/page"
                  required
                  value={createDraft.destination}
                  onChange={(event) =>
                    setCreateDraft((current) => ({ ...current, destination: event.target.value }))
                  }
                />
              </label>

              <fieldset className="space-y-2.5">
                <legend className="text-xs text-black dark:text-white">short code</legend>
                <div className="flex flex-wrap gap-2">
                  <label
                    className={`${codeModeClass} ${
                      codeMode === 'random'
                        ? 'border-black dark:border-white bg-black dark:bg-white text-white dark:text-black'
                        : 'border-black/30 dark:border-white/35 bg-white dark:bg-black text-black dark:text-white hover:border-black dark:hover:border-white'
                    }`}
                  >
                    <input
                      type="radio"
                      name="code-mode"
                      value="random"
                      checked={codeMode === 'random'}
                      onChange={() => setCodeMode('random')}
                      className="sr-only"
                    />
                    <span>random code</span>
                  </label>
                  <label
                    className={`${codeModeClass} ${
                      codeMode === 'custom'
                        ? 'border-black dark:border-white bg-black dark:bg-white text-white dark:text-black'
                        : 'border-black/30 dark:border-white/35 bg-white dark:bg-black text-black dark:text-white hover:border-black dark:hover:border-white'
                    }`}
                  >
                    <input
                      type="radio"
                      name="code-mode"
                      value="custom"
                      checked={codeMode === 'custom'}
                      onChange={() => setCodeMode('custom')}
                      className="sr-only"
                    />
                    <span>custom code</span>
                  </label>
                </div>

                {codeMode === 'random' ? (
                  <p className="text-xs text-neutral-600 dark:text-neutral-400">
                    we&apos;ll generate a unique 8-character code using letters and numbers.
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    <div className="flex items-center border border-black/35 dark:border-white/40 bg-white dark:bg-black focus-within:border-black dark:focus-within:border-white transition-colors">
                      <span className="whitespace-nowrap border-r border-black/20 dark:border-white/25 px-3 py-2.5 text-xs font-mono normal-case text-neutral-600 dark:text-neutral-400">
                        {SHORT_DOMAIN}/
                      </span>
                      <input
                        className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-sm normal-case text-black dark:text-white outline-none placeholder:text-neutral-400 dark:placeholder:text-neutral-500"
                        placeholder="release-name"
                        value={createDraft.code}
                        onChange={(event) =>
                          setCreateDraft((current) => ({ ...current, code: event.target.value }))
                        }
                      />
                    </div>
                    <p className="text-[11px] font-mono normal-case text-neutral-500 dark:text-neutral-400">
                      also resolves at {window.location.host}/s/{createDraft.code.trim() || 'release-name'}
                    </p>
                  </div>
                )}
              </fieldset>

              {supportsExtendedFields && showCreateAdvanced && (
                <div className="border-t border-black/15 dark:border-white/25 pt-4">
                  <DraftFieldsSection
                    draft={createDraft}
                    onChange={setCreateDraft}
                    activeTab={createAdvancedTab === 'url' ? 'metadata' : createAdvancedTab}
                    onTabChange={setCreateAdvancedTab}
                    allowCodeEdit={false}
                    previewHost={window.location.host}
                    previewCode={codeMode === 'custom' ? createDraft.code.trim() || 'custom' : 'random8'}
                  />
                </div>
              )}

              <button type="submit" className={primaryButtonClass} disabled={busy}>
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{busy ? 'creating…' : 'create link'}</span>
              </button>
            </form>

            {/* Saved Links List & Editor */}
            <section className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-black dark:border-white pb-3">
                <div className="flex items-baseline gap-3">
                  <h2 className="text-lg sm:text-xl font-normal tracking-tight text-black dark:text-white">
                    your links
                  </h2>
                  <span className="text-[11px] font-mono tabular-nums text-neutral-600 dark:text-neutral-400">
                    {filteredLinks.length}
                    {searchQuery.trim() ? ` of ${links.length}` : ' total'}
                  </span>
                </div>

                {links.length > 0 && (
                  <div className="relative w-full sm:w-64">
                    <Search
                      className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-neutral-500 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(event) => setSearchQuery(event.target.value)}
                      placeholder="filter by code, url, tag…"
                      aria-label="filter links"
                      className="w-full border border-black/30 dark:border-white/35 bg-white dark:bg-black text-black dark:text-white pl-8 pr-3 py-1.5 text-xs normal-case outline-none focus:border-black dark:focus:border-white transition-colors placeholder:text-neutral-400 dark:placeholder:text-neutral-500"
                    />
                  </div>
                )}
              </div>

              {filteredLinks.length === 0 ? (
                <div className="border border-black/25 dark:border-white/30 bg-white dark:bg-black p-8 text-center text-xs sm:text-sm text-neutral-600 dark:text-neutral-400">
                  {links.length === 0 ? 'no links yet' : 'no matching links'}
                </div>
              ) : (
                <ul className="border border-black dark:border-white bg-white dark:bg-black divide-y divide-black/15 dark:divide-white/25 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]">
                  {filteredLinks.map((link) => {
                    const isEditing = editingCode === link.code;
                    const varCount = countLinkVariables(link);
                    const hasCustomMeta = Boolean(
                      link.meta_title?.trim() ||
                        link.meta_description?.trim() ||
                        link.meta_image?.trim(),
                    );
                    const hasFallbackMeta = Boolean(
                      link.fallback_meta_title?.trim() ||
                        link.fallback_meta_description?.trim() ||
                        link.fallback_meta_image?.trim(),
                    );
                    const effectiveTitle =
                      link.meta_title?.trim() || link.fallback_meta_title?.trim() || '';
                    const formattedExpiry = formatExpirationDate(link.expires_at);
                    const isExpired =
                      Boolean(link.expires_at) && Date.parse(link.expires_at!) <= Date.now();
                    const isPaused = link.is_active === false;
                    const resolvedUrl = buildResolvedDestination(link.destination, link);
                    const hasVariables = resolvedUrl !== link.destination;

                    return (
                      <li key={link.code} className="p-4 sm:p-5 space-y-4">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                          <div className="min-w-0 space-y-1.5">
                            <div className="flex flex-col items-start gap-1">
                              <a
                                href={`https://${SHORT_DOMAIN}/${encodeURIComponent(link.code)}`}
                                className="inline-flex items-center gap-1.5 text-xs sm:text-sm normal-case underline underline-offset-4 text-black dark:text-white hover:opacity-60 transition-opacity break-all"
                                target="_blank"
                                rel="noreferrer"
                              >
                                <span>
                                  {SHORT_DOMAIN}/{link.code}
                                </span>
                                <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              </a>

                              <a
                                href={`/s/${encodeURIComponent(link.code)}`}
                                className="inline-flex items-center gap-1 text-[11px] font-mono normal-case text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white underline underline-offset-4 transition-colors break-all"
                                target="_blank"
                                rel="noreferrer"
                              >
                                <span>
                                  {window.location.host}/s/{link.code}
                                </span>
                                <ArrowUpRight className="w-3 h-3 shrink-0" aria-hidden="true" />
                              </a>

                              {(isPaused ||
                                isExpired ||
                                (link.redirect_type && link.redirect_type !== 302) ||
                                hasCustomMeta ||
                                hasFallbackMeta ||
                                varCount > 0) && (
                                <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                                  {isPaused && (
                                    <span className="border border-black dark:border-white bg-black dark:bg-white text-white dark:text-black px-1.5 py-0.5 text-[10px]">
                                      paused
                                    </span>
                                  )}
                                  {isExpired && (
                                    <span className="border border-red-600 dark:border-red-400 text-red-700 dark:text-red-300 px-1.5 py-0.5 text-[10px]">
                                      expired
                                    </span>
                                  )}
                                  {link.redirect_type && link.redirect_type !== 302 && (
                                    <span className="border border-black/40 dark:border-white/40 px-1.5 py-0.5 text-[10px] font-mono">
                                      {link.redirect_type}
                                    </span>
                                  )}
                                  {hasCustomMeta ? (
                                    <span className="border border-black/40 dark:border-white/40 px-1.5 py-0.5 text-[10px]">
                                      meta
                                    </span>
                                  ) : (
                                    hasFallbackMeta && (
                                      <span className="border border-black/25 dark:border-white/30 px-1.5 py-0.5 text-[10px] text-neutral-600 dark:text-neutral-400">
                                        auto meta
                                      </span>
                                    )
                                  )}
                                  {varCount > 0 && (
                                    <span className="border border-black/40 dark:border-white/40 px-1.5 py-0.5 text-[10px]">
                                      +{varCount} {varCount === 1 ? 'var' : 'vars'}
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>

                            <p className="truncate text-xs normal-case text-neutral-600 dark:text-neutral-400">
                              {hasVariables ? resolvedUrl : link.destination}
                            </p>

                            {formattedExpiry && (
                              <p
                                className={`inline-flex items-center gap-1.5 text-[11px] ${
                                  isExpired
                                    ? 'text-red-700 dark:text-red-300'
                                    : 'text-neutral-600 dark:text-neutral-400'
                                }`}
                              >
                                <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />
                                <span>
                                  {isExpired ? 'expired' : 'expires at'} {formattedExpiry}
                                </span>
                              </p>
                            )}

                            {(effectiveTitle || link.notes?.trim() || (link.tags && link.tags.length > 0)) && (
                              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-0.5 text-[11px] text-neutral-600 dark:text-neutral-400">
                                {effectiveTitle && (
                                  <span className="normal-case text-black dark:text-neutral-200 truncate max-w-xs">
                                    {effectiveTitle}
                                  </span>
                                )}
                                {link.notes?.trim() && (
                                  <span className="normal-case italic truncate max-w-xs">
                                    {link.notes.trim()}
                                  </span>
                                )}
                                {Array.isArray(link.tags) &&
                                  link.tags.map((tag) => (
                                    <span
                                      key={tag}
                                      className="inline-flex items-center gap-1 border border-black/25 dark:border-white/30 px-1.5 py-0.5 text-[10px] normal-case"
                                    >
                                      <Tag className="w-2.5 h-2.5" aria-hidden="true" />
                                      <span>{tag}</span>
                                    </span>
                                  ))}
                              </div>
                            )}
                          </div>

                          <div className="flex flex-wrap shrink-0 items-center gap-2">
                            <button
                              type="button"
                              className={buttonClass}
                              onClick={() => copyLink(link.code, 'short')}
                              aria-label={`copy ${SHORT_DOMAIN} short link`}
                            >
                              {copied === `short:${link.code}` ? (
                                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                              )}
                              <span className="normal-case">
                                {copied === `short:${link.code}` ? 'copied' : SHORT_DOMAIN}
                              </span>
                            </button>
                            <button
                              type="button"
                              className={buttonClass}
                              onClick={() => copyLink(link.code, 'site')}
                              aria-label="copy /s/ short link"
                            >
                              {copied === `site:${link.code}` ? (
                                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                              )}
                              <span>{copied === `site:${link.code}` ? 'copied' : '/s/'}</span>
                            </button>
                            <button
                              type="button"
                              className={`${buttonClass} ${
                                isEditing
                                  ? '!bg-black !text-white dark:!bg-white dark:!text-black'
                                  : ''
                              }`}
                              onClick={() => startEditing(link)}
                              aria-label={isEditing ? 'close short link editor' : 'edit short link'}
                              aria-expanded={isEditing}
                            >
                              <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{isEditing ? 'editing' : 'edit'}</span>
                            </button>
                            <button
                              type="button"
                              className={buttonClass}
                              onClick={() => removeLink(link.code)}
                              aria-label="delete short link"
                              title="delete link"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </div>

                        {isEditing && (
                          <form
                            onSubmit={saveEdit}
                            className="border border-black dark:border-white bg-neutral-50/60 dark:bg-neutral-950 p-4 sm:p-5 space-y-5"
                          >
                            <div className="flex items-center justify-between gap-3 border-b border-black/15 dark:border-white/25 pb-3">
                              <div className="text-xs sm:text-sm font-normal normal-case text-black dark:text-white">
                                editing <span className="font-mono">{SHORT_DOMAIN}/{link.code}</span>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingCode(null);
                                  setEditError('');
                                }}
                                aria-label="close editor"
                                className="inline-flex items-center justify-center border border-black/30 dark:border-white/35 p-1 text-black dark:text-white hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                            </div>

                            <DraftFieldsSection
                              draft={editDraft}
                              onChange={setEditDraft}
                              activeTab={editTab}
                              onTabChange={setEditTab}
                              allowCodeEdit={true}
                              previewHost={window.location.host}
                              previewCode={editDraft.code.trim() || link.code}
                              fallbackMeta={{
                                title: link.fallback_meta_title,
                                description: link.fallback_meta_description,
                                image: link.fallback_meta_image,
                                fetchedAt: link.meta_fetched_at,
                              }}
                              onRefreshPreview={() => refreshLinkPreview(link.code)}
                              refreshingPreview={refreshingPreviewCode === link.code}
                            />

                            {editError && (
                              <p
                                role="alert"
                                className="border border-red-600 dark:border-red-400 bg-red-50/60 dark:bg-red-950/30 p-3 text-xs text-red-700 dark:text-red-300"
                              >
                                {editError}
                              </p>
                            )}

                            <div className="flex flex-wrap items-center gap-2.5 border-t border-black/15 dark:border-white/25 pt-4">
                              <button type="submit" className={primaryButtonClass} disabled={savingEdit}>
                                <Save className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>{savingEdit ? 'saving…' : 'save changes'}</span>
                              </button>
                              <button
                                type="button"
                                className={buttonClass}
                                onClick={() => {
                                  setEditingCode(null);
                                  setEditError('');
                                }}
                              >
                                cancel
                              </button>
                            </div>
                          </form>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            {/* Built-in Default dponi.es Links */}
            <section className="border border-black dark:border-white bg-white dark:bg-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]">
              <button
                type="button"
                onClick={() => setShowDefaultLinks((open) => !open)}
                aria-expanded={showDefaultLinks}
                className="w-full p-4 sm:p-5 flex items-center justify-between gap-3 text-left hover:bg-neutral-50 dark:hover:bg-neutral-950 transition-colors cursor-pointer"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2 text-xs sm:text-sm font-normal text-black dark:text-white">
                    <span>default {SHORT_DOMAIN} social &amp; label links</span>
                    <span className="text-[11px] font-mono tabular-nums text-neutral-600 dark:text-neutral-400">
                      {DEFAULT_BRAND_SHORT_LINKS.length}
                    </span>
                  </div>
                  <p className="text-[11px] text-neutral-600 dark:text-neutral-400">
                    built-in shortcuts redirecting to drunkponies.com defaults unless customized above.
                  </p>
                </div>
                {showDefaultLinks ? (
                  <ChevronUp className="w-4 h-4 shrink-0 text-black dark:text-white" aria-hidden="true" />
                ) : (
                  <ChevronDown className="w-4 h-4 shrink-0 text-black dark:text-white" aria-hidden="true" />
                )}
              </button>

              {showDefaultLinks && (
                <ul className="border-t border-black/15 dark:border-white/25 divide-y divide-black/15 dark:divide-white/25 sm:grid sm:grid-cols-2 sm:divide-y-0">
                  {DEFAULT_BRAND_SHORT_LINKS.map((item, idx) => {
                    const isOverridden = links.some(
                      (saved) => saved.code.toLowerCase() === item.code.toLowerCase(),
                    );
                    return (
                      <li
                        key={item.code}
                        className={`p-3.5 sm:p-4 flex items-center justify-between gap-3 border-black/15 dark:border-white/25 ${
                          idx % 2 === 0 ? 'sm:border-r' : ''
                        } ${idx < DEFAULT_BRAND_SHORT_LINKS.length - 1 ? 'sm:border-b' : ''}`}
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <a
                              href={`https://${SHORT_DOMAIN}/${encodeURIComponent(item.code)}`}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-xs normal-case underline underline-offset-4 text-black dark:text-white hover:opacity-60 transition-opacity break-all"
                            >
                              <span>
                                {SHORT_DOMAIN}/{item.code}
                              </span>
                              <ArrowUpRight className="w-3 h-3 shrink-0" aria-hidden="true" />
                            </a>
                            {isOverridden && (
                              <span className="border border-black/30 dark:border-white/35 px-1.5 py-0.5 text-[10px] text-neutral-700 dark:text-neutral-300">
                                custom
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] normal-case text-neutral-500 dark:text-neutral-400 break-all">
                            → {item.destination}
                          </div>
                        </div>

                        <button
                          type="button"
                          className={buttonClass}
                          onClick={() => copyLink(item.code, 'short')}
                          aria-label={`copy ${SHORT_DOMAIN}/${item.code}`}
                        >
                          {copied === `short:${item.code}` ? (
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                          <span>{copied === `short:${item.code}` ? 'copied' : 'copy'}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </>
        )}

        {(error || notice) && (
          <p
            role="status"
            className={`border p-3.5 text-xs sm:text-sm ${
              error
                ? 'border-red-600 dark:border-red-400 text-red-700 dark:text-red-300 bg-red-50/60 dark:bg-red-950/30'
                : 'border-black dark:border-white bg-neutral-50 dark:bg-neutral-950 text-black dark:text-white'
            }`}
          >
            {error || notice}
          </p>
        )}

        {/* Support Footer Note */}
        <div className="border border-black/25 dark:border-white/40 bg-neutral-50/70 dark:bg-neutral-950 p-4 text-xs text-neutral-700 dark:text-neutral-300 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-left">
          <span>need help or account provisioning?</span>
          <a
            href="mailto:support@drunkponies.com"
            className="underline underline-offset-4 text-black dark:text-white hover:opacity-50 transition-opacity font-normal"
          >
            support@drunkponies.com
          </a>
        </div>
      </motion.main>

      <Footer
        onEmailClick={() => setIsEmailModalOpen(true)}
        onNewsletterClick={() => setIsNewsletterModalOpen(true)}
        currentPath="/links"
      />

      <EmailModal
        isOpen={isEmailModalOpen}
        onClose={() => setIsEmailModalOpen(false)}
        email="contact@drunkponies.com"
      />

      <NewsletterModal
        isOpen={isNewsletterModalOpen}
        onClose={() => setIsNewsletterModalOpen(false)}
      />
    </div>
  );
}
