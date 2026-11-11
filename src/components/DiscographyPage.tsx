import React, { useId, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown, SlidersHorizontal, ArrowUpDown } from 'lucide-react';
import { Header } from './Header';
import { Footer } from './Footer';
import { EmailModal } from './EmailModal';
import { NewsletterModal } from './NewsletterModal';
import { DISCOGRAPHY_RELEASES, ReleaseItem } from '../data/discography';

export type SortMode = 'newest' | 'oldest' | 'year' | 'title';
export type FilterType = 'all' | 'albums' | 'eps' | 'singles' | 'etc';

const SORT_YEARS = [2026, 2025, 2024] as const;

interface ReleaseFiltersProps {
  sortMode: SortMode;
  onSortModeChange: (mode: SortMode) => void;
  selectedYear: number | null;
  onYearChange: (year: number | null) => void;
  filterType: FilterType;
  onFilterTypeChange: (filter: FilterType) => void;
  totalCount: number;
}

export const ReleaseControls: React.FC<ReleaseFiltersProps> = ({
  sortMode,
  onSortModeChange,
  selectedYear,
  onYearChange,
  filterType,
  onFilterTypeChange,
  totalCount,
}) => {
  const sortSelectId = useId();
  const filterSelectId = useId();

  return (
    <div className="w-full border border-black bg-white p-3.5 sm:p-4 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] flex flex-col gap-3 font-['Arial',sans-serif] lowercase text-black text-xs">
      {/* Top Bar: Dropdowns */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/10 pb-3">
        {/* Sort & Filter Dropdowns */}
        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          {/* Sort Dropdown */}
          <div className="flex items-center gap-1.5">
            <label htmlFor={sortSelectId} className="flex items-center gap-1 font-normal text-neutral-600">
              <ArrowUpDown className="w-3.5 h-3.5 text-black" />
              <span>sort:</span>
            </label>
            <div className="relative inline-flex items-center">
              <select
                id={sortSelectId}
                value={sortMode}
                onChange={(e) => {
                  const val = e.target.value as SortMode;
                  onSortModeChange(val);
                  if (val === 'year' && selectedYear === null) {
                    onYearChange(2026);
                  }
                }}
                className="appearance-none bg-white border border-black px-2.5 py-1 pr-6 text-xs text-black cursor-pointer rounded-none focus-visible:outline-2 focus-visible:outline-black"
              >
                <option value="newest">newest first</option>
                <option value="oldest">oldest first</option>
                <option value="year">sort by year</option>
                <option value="title">alphabetical</option>
              </select>
              <ChevronDown className="w-3 h-3 text-black pointer-events-none absolute right-1.5" />
            </div>
          </div>

          {/* Filter Dropdown */}
          <div className="flex items-center gap-1.5">
            <label htmlFor={filterSelectId} className="flex items-center gap-1 font-normal text-neutral-600">
              <SlidersHorizontal className="w-3.5 h-3.5 text-black" />
              <span>filter:</span>
            </label>
            <div className="relative inline-flex items-center">
              <select
                id={filterSelectId}
                value={filterType}
                onChange={(e) => onFilterTypeChange(e.target.value as FilterType)}
                className="appearance-none bg-white border border-black px-2.5 py-1 pr-6 text-xs text-black cursor-pointer rounded-none focus-visible:outline-2 focus-visible:outline-black"
              >
                <option value="all">all releases</option>
                <option value="albums">albums</option>
                <option value="eps">eps</option>
                <option value="singles">singles</option>
                <option value="etc">etc. (compilations & more)</option>
              </select>
              <ChevronDown className="w-3 h-3 text-black pointer-events-none absolute right-1.5" />
            </div>
          </div>
        </div>

        {/* Counter */}
        <div className="text-[11px] text-neutral-500 font-normal">
          showing {totalCount} {totalCount === 1 ? 'release' : 'releases'}
        </div>
      </div>

      {/* Slash-separated Secondary Options */}
      <div className="flex flex-col gap-2 pt-0.5">
        {/* When Sort By Year is selected: slash-separated years ending at 2024 */}
        {sortMode === 'year' && (
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
            <span className="text-neutral-500 font-normal">select year:</span>
            {SORT_YEARS.map((year, idx) => {
              const isSelected = selectedYear === year;
              return (
                <React.Fragment key={year}>
                  <button
                    type="button"
                    onClick={() => onYearChange(year)}
                    className={`cursor-pointer transition-colors ${
                      isSelected
                        ? 'font-bold underline underline-offset-4 text-black'
                        : 'text-neutral-600 hover:text-black'
                    }`}
                  >
                    {year}
                  </button>
                  {idx < SORT_YEARS.length - 1 && (
                    <span aria-hidden="true" className="text-black/30 font-light select-none">
                      /
                    </span>
                  )}
                </React.Fragment>
              );
            })}
            <span aria-hidden="true" className="text-black/20 select-none">·</span>
            <button
              type="button"
              onClick={() => onYearChange(null)}
              className={`cursor-pointer transition-colors text-[11px] ${
                selectedYear === null
                  ? 'font-bold underline text-black'
                  : 'text-neutral-500 hover:text-black'
              }`}
            >
              all years
            </button>
          </div>
        )}

        {/* Slash-separated Filter Types (albums / eps / singles / etc.) */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
          <span className="text-neutral-500 font-normal">format:</span>
          {(
            [
              { id: 'all', label: 'all' },
              { id: 'albums', label: 'albums' },
              { id: 'eps', label: 'eps' },
              { id: 'singles', label: 'singles' },
              { id: 'etc', label: 'etc.' },
            ] as const
          ).map((item, idx, arr) => {
            const isSelected = filterType === item.id;
            return (
              <React.Fragment key={item.id}>
                <button
                  type="button"
                  onClick={() => onFilterTypeChange(item.id)}
                  className={`cursor-pointer transition-colors ${
                    isSelected
                      ? 'font-bold underline underline-offset-4 text-black'
                      : 'text-neutral-600 hover:text-black'
                  }`}
                >
                  {item.label}
                </button>
                {idx < arr.length - 1 && (
                  <span aria-hidden="true" className="text-black/30 font-light select-none">
                    /
                  </span>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export function filterAndSortReleases(
  releases: ReleaseItem[],
  sortMode: SortMode,
  selectedYear: number | null,
  filterType: FilterType
): ReleaseItem[] {
  return releases
    .filter((release) => {
      // Format Filter
      if (filterType === 'albums') {
        if (release.type !== 'album' && release.type !== 'deluxe') return false;
      } else if (filterType === 'eps') {
        if (release.type !== 'ep') return false;
      } else if (filterType === 'singles') {
        if (release.type !== 'single') return false;
      } else if (filterType === 'etc') {
        if (release.type === 'album' || release.type === 'ep' || release.type === 'single') return false;
      }

      // Year Filter when active
      if (sortMode === 'year' && selectedYear !== null) {
        if (release.year !== selectedYear) return false;
      }

      return true;
    })
    .sort((a, b) => {
      if (sortMode === 'newest') {
        return b.year - a.year || b.releaseDate.localeCompare(a.releaseDate);
      }
      if (sortMode === 'oldest') {
        return a.year - b.year || a.releaseDate.localeCompare(b.releaseDate);
      }
      if (sortMode === 'title') {
        return a.title.localeCompare(b.title);
      }
      if (sortMode === 'year') {
        return b.year - a.year || a.title.localeCompare(b.title);
      }
      return 0;
    });
}

/**
 * DiscographySection: embedded on home page with fluid animations
 */
export const DiscographySection: React.FC = () => {
  const [sortMode, setSortMode] = useState<SortMode>('newest');
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const [filterType, setFilterType] = useState<FilterType>('all');

  const filteredReleases = useMemo(() => {
    return filterAndSortReleases(DISCOGRAPHY_RELEASES, sortMode, selectedYear, filterType);
  }, [sortMode, selectedYear, filterType]);

  const filterKey = `${sortMode}-${selectedYear}-${filterType}`;

  return (
    <section
      aria-label="drunk ponies discography"
      className="w-full max-w-xl border border-black bg-white p-5 sm:p-7 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] text-center flex flex-col items-center space-y-4"
    >
      <div className="flex items-center gap-2 text-xs font-normal text-black">
        <span className="border border-black px-2 py-0.5 bg-black text-white text-[11px]">
          catalog
        </span>
        <span aria-hidden="true" className="text-black/40">/</span>
        <span className="text-neutral-600">discography</span>
      </div>

      <div className="space-y-1">
        <h2 className="text-xl sm:text-2xl md:text-3xl font-normal tracking-tight text-black">
          releases & discography
        </h2>
        <p className="text-xs sm:text-sm font-normal text-neutral-600">
          official releases from drunk ponies artists
        </p>
      </div>

      {/* Sorting & Filtering Controls */}
      <ReleaseControls
        sortMode={sortMode}
        onSortModeChange={setSortMode}
        selectedYear={selectedYear}
        onYearChange={setSelectedYear}
        filterType={filterType}
        onFilterTypeChange={setFilterType}
        totalCount={filteredReleases.length}
      />

      {/* Releases List with Fluid Cross-fade transition */}
      <div className="w-full min-h-[140px] relative">
        <AnimatePresence mode="wait" initial={false}>
          {filteredReleases.length > 0 ? (
            <motion.div
              key={filterKey}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25, ease: 'easeInOut' }}
              className="w-full grid grid-cols-1 gap-4 pt-1"
            >
              {filteredReleases.map((release) => (
                <div
                  key={release.id}
                  className="border border-black bg-white p-4 flex flex-col sm:flex-row items-center gap-4 text-left shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-shadow duration-200"
                >
                  <a
                    href={`/release/${release.slug}`}
                    className="w-28 h-28 sm:w-32 sm:h-32 border border-black bg-neutral-100 overflow-hidden shrink-0 group/cover block relative hover:opacity-90 transition-opacity"
                    title={`view ${release.title} details`}
                  >
                    <img
                      src={release.coverUrl}
                      alt={`${release.artist} - ${release.title}`}
                      width={300}
                      height={300}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover group-hover/cover:scale-102 transition-transform duration-200"
                    />
                  </a>
                  <div className="flex-1 min-w-0 space-y-1.5 text-center sm:text-left">
                    <div className="flex items-center justify-center sm:justify-start gap-2 text-[11px] text-neutral-500">
                      <span className="border border-black/20 px-1.5 py-0.2 bg-neutral-50">{release.type}</span>
                      <span>{release.releaseDate}</span>
                    </div>
                    <a
                      href={`/release/${release.slug}`}
                      className="block hover:underline"
                      title={`view ${release.title} details`}
                    >
                      <h3 className="text-base sm:text-lg font-normal text-black truncate">
                        {release.title}
                      </h3>
                    </a>
                    <p className="text-xs text-neutral-600 truncate">{release.artist}</p>
                    {release.description && (
                      <p className="text-[11px] text-neutral-500 line-clamp-2 leading-relaxed">
                        {release.description}
                      </p>
                    )}
                    <div className="pt-1 flex flex-wrap items-center gap-2">
                      <a
                        href={`/release/${release.slug}`}
                        className="inline-flex items-center justify-center gap-1 border border-black px-3 py-1 text-xs text-black bg-white hover:bg-black hover:text-white transition-colors"
                      >
                        <span>view release</span>
                        <span aria-hidden="true">→</span>
                      </a>
                      {release.streaming?.etcPresave && (
                        <a
                          href={release.streaming.etcPresave}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-1.5 border border-black px-3 py-1 text-xs text-black bg-white hover:bg-black hover:text-white transition-colors shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:shadow-none"
                        >
                          <span>{new Date() >= new Date('2026-11-20T00:00:00') ? 'stream' : 'presave'}</span>
                          <span aria-hidden="true">↗</span>
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </motion.div>
          ) : (
            <motion.div
              key={`empty-${filterKey}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25, ease: 'easeInOut' }}
              className="border border-dashed border-black/30 p-8 text-center text-xs text-neutral-500 space-y-2 mt-1"
            >
              <p>no releases match the selected filters.</p>
              <button
                type="button"
                onClick={() => {
                  setSortMode('newest');
                  setSelectedYear(null);
                  setFilterType('all');
                }}
                className="underline text-black font-normal hover:opacity-70 cursor-pointer"
              >
                reset filters
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* More releases coming soon banner */}
      <div className="w-full border border-dashed border-black/30 bg-neutral-50/70 p-3 sm:p-4 text-center mt-3 shadow-[1px_1px_0px_0px_rgba(0,0,0,0.4)]">
        <p className="text-xs sm:text-sm font-normal text-black tracking-wide">
          more releases coming soon!
        </p>
      </div>
    </section>
  );
};

/**
 * DiscographyPage: dedicated page view with fluid transitions
 */
export const DiscographyPage: React.FC = () => {
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [isNewsletterModalOpen, setIsNewsletterModalOpen] = useState(false);

  const [sortMode, setSortMode] = useState<SortMode>('newest');
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const [filterType, setFilterType] = useState<FilterType>('all');

  React.useEffect(() => {
    document.title = 'discography | drunk ponies';
  }, []);

  const filteredReleases = useMemo(() => {
    return filterAndSortReleases(DISCOGRAPHY_RELEASES, sortMode, selectedYear, filterType);
  }, [sortMode, selectedYear, filterType]);

  const filterKey = `${sortMode}-${selectedYear}-${filterType}`;

  return (
    <div className="relative min-h-screen bg-white text-black flex flex-col font-['Arial',sans-serif] lowercase selection:bg-black selection:text-white overflow-hidden">
      <Header currentPath="/discography" onNewsletterClick={() => setIsNewsletterModalOpen(true)} />

      {/* Subtle Grain / Zine Noise Texture Overlay */}
      <div className="fixed inset-0 pointer-events-none z-30 opacity-[0.14] mix-blend-multiply">
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <filter id="noiseFilterDisco">
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch" />
          </filter>
          <rect width="100%" height="100%" filter="url(#noiseFilterDisco)" />
        </svg>
      </div>

      <motion.main
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 flex-1 w-full max-w-4xl mx-auto px-5 sm:px-8 py-10 sm:py-16 flex flex-col items-center space-y-6"
      >
        {/* Header Title */}
        <div className="w-full border-b border-black pb-4 space-y-2 text-center">
          <div className="inline-block border border-black px-2 py-0.5 text-[11px] font-normal tracking-wide bg-black text-white">
            catalog
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-normal tracking-tight">
            discography
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500 font-normal">
            official releases & discography · drunk ponies
          </p>
        </div>

        {/* Sorting & Filtering Controls */}
        <div className="w-full">
          <ReleaseControls
            sortMode={sortMode}
            onSortModeChange={setSortMode}
            selectedYear={selectedYear}
            onYearChange={setSelectedYear}
            filterType={filterType}
            onFilterTypeChange={setFilterType}
            totalCount={filteredReleases.length}
          />
        </div>

        {/* Releases Grid with Fluid Cross-fade transition */}
        <div className="w-full min-h-[160px] relative">
          <AnimatePresence mode="wait" initial={false}>
            {filteredReleases.length > 0 ? (
              <motion.div
                key={filterKey}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25, ease: 'easeInOut' }}
                className="w-full grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 pt-2"
              >
                {filteredReleases.map((release) => (
                  <div
                    key={release.id}
                    className="border border-black bg-white p-4 flex flex-col space-y-3 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-0.5 hover:shadow-[5px_5px_0px_0px_rgba(0,0,0,1)] transition-all duration-200"
                  >
                    <a
                      href={`/release/${release.slug}`}
                      className="aspect-square w-full border border-black bg-neutral-100 overflow-hidden group/cover block relative hover:opacity-90 transition-opacity"
                      title={`view ${release.title} details`}
                    >
                      <img
                        src={release.coverUrl}
                        alt={`${release.artist} - ${release.title}`}
                        width={300}
                        height={300}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover group-hover/cover:scale-102 transition-transform duration-200"
                      />
                    </a>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] text-neutral-500">
                        <span className="border border-black/20 px-1 py-0.2 bg-neutral-50">{release.type}</span>
                        <span>{release.releaseDate}</span>
                      </div>
                      <a
                        href={`/release/${release.slug}`}
                        className="block hover:underline"
                        title={`view ${release.title} details`}
                      >
                        <h2 className="text-base font-normal text-black truncate">
                          {release.title}
                        </h2>
                      </a>
                      <p className="text-xs text-neutral-600 truncate">{release.artist}</p>
                    </div>
                    <div className="pt-2 mt-auto flex flex-col gap-1.5">
                      <a
                        href={`/release/${release.slug}`}
                        className="inline-flex items-center justify-center gap-1.5 w-full border border-black px-3 py-1.5 text-xs text-black bg-white hover:bg-black hover:text-white transition-colors"
                      >
                        <span>view release details</span>
                        <span aria-hidden="true">→</span>
                      </a>
                      {release.streaming?.etcPresave && (
                        <a
                          href={release.streaming.etcPresave}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-1.5 w-full border border-black px-3 py-1.5 text-xs text-black bg-neutral-50 hover:bg-black hover:text-white transition-colors shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] active:shadow-none"
                        >
                          <span>{new Date() >= new Date('2026-11-20T00:00:00') ? 'stream' : 'presave'}</span>
                          <span aria-hidden="true">↗</span>
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </motion.div>
            ) : (
              <motion.div
                key={`empty-${filterKey}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25, ease: 'easeInOut' }}
                className="w-full border border-dashed border-black/30 p-12 text-center text-xs text-neutral-500 space-y-2 mt-2"
              >
                <p>no releases match the selected filters.</p>
                <button
                  type="button"
                  onClick={() => {
                    setSortMode('newest');
                    setSelectedYear(null);
                    setFilterType('all');
                  }}
                  className="underline text-black font-normal hover:opacity-70 cursor-pointer"
                >
                  reset filters
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* More releases coming soon banner */}
        <div className="w-full border border-dashed border-black/40 bg-neutral-50/80 p-5 sm:p-6 text-center shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
          <p className="text-xs sm:text-sm font-normal text-black tracking-wider">
            more releases coming soon!
          </p>
        </div>
      </motion.main>

      <Footer
        onEmailClick={() => setIsEmailModalOpen(true)}
        onNewsletterClick={() => setIsNewsletterModalOpen(true)}
        currentPath="/discography"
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
};
