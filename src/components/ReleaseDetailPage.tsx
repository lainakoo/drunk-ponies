import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ExternalLink,
  ShoppingBag,
  Disc,
  Share2,
  Check,
  ChevronLeft,
  X,
  Maximize2,
} from 'lucide-react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faSpotify,
  faApple,
  faYoutube,
  faSoundcloud,
  faBandcamp,
  faTiktok,
  faTwitter,
  faInstagram,
} from '@fortawesome/free-brands-svg-icons';
import { faBagShopping, faLink } from '@fortawesome/free-solid-svg-icons';
import { Header } from './Header';
import { Footer } from './Footer';
import { EmailModal } from './EmailModal';
import { NewsletterModal } from './NewsletterModal';
import { ReleaseItem } from '../data/discography';
import { decodeImageElement, isImageDecoded } from '../lib/imageAssets';
import { extractDominantColor } from '../lib/colorExtractor';

interface ReleaseDetailPageProps {
  release: ReleaseItem;
}

export const ReleaseDetailPage: React.FC<ReleaseDetailPageProps> = ({ release }) => {
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [isNewsletterModalOpen, setIsNewsletterModalOpen] = useState(false);
  const [selectedCoverIndex, setSelectedCoverIndex] = useState<number>(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [hoveredStreaming, setHoveredStreaming] = useState<string | null>(null);
  const [hoveredSocial, setHoveredSocial] = useState<string | null>(null);
  const [dominantColor, setDominantColor] = useState<string>(release.dominantColor || '#5a5f96');

  // Collect all available covers (primary + extras if provided)
  const allCovers = React.useMemo(() => {
    const list = [release.coverUrl];
    if (release.extraCovers && release.extraCovers.length > 0) {
      list.push(...release.extraCovers);
    }
    return list;
  }, [release.coverUrl, release.extraCovers]);

  const activeCoverUrl = allCovers[selectedCoverIndex] || release.coverUrl;

  // Check if current date is on or after November 20th, 2026 (release date)
  const isReleased = React.useMemo(() => {
    if (release.status === 'released') return true;
    const targetDate = new Date('2026-11-20T00:00:00');
    return new Date() >= targetDate;
  }, [release.status]);

  const effectiveStatus = isReleased ? 'released' : release.status;

  // As of now hide the listen & stream and artist social media on the bipolar page
  const isBipolarPage = release.slug === 'bipolar-deluxe' || release.id === 'lainako-bipolar-deluxe';
  const shouldHideStreamingAndSocials = release.hideStreamingAndSocials || isBipolarPage;
  const showStreamingAndSocials =
    !shouldHideStreamingAndSocials && Boolean(release.streaming || release.artistSocials);

  const [isCoverLoaded, setIsCoverLoaded] = useState<boolean>(() =>
    isImageDecoded(activeCoverUrl)
  );
  const [hasCoverError, setHasCoverError] = useState(false);
  const coverImgRef = useRef<HTMLImageElement>(null);

  // SEO Update
  useEffect(() => {
    document.title = `${release.title} by ${release.artist} | drunk ponies`;
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [release.title, release.artist]);

  // Decode active cover image off-thread
  useEffect(() => {
    setIsCoverLoaded(isImageDecoded(activeCoverUrl));
    setHasCoverError(false);
    const img = coverImgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      decodeImageElement(img, activeCoverUrl).then(() => {
        setIsCoverLoaded(true);
      });
    }
  }, [activeCoverUrl]);

  // Dynamically extract the most heavily used color on the active cover art for the background
  useEffect(() => {
    let isMounted = true;
    if (activeCoverUrl === release.coverUrl && release.dominantColor) {
      setDominantColor(release.dominantColor);
    }
    extractDominantColor(activeCoverUrl, release.dominantColor || '#5a5f96')
      .then((hex) => {
        if (isMounted && hex) {
          setDominantColor(hex);
        }
      })
      .catch(() => {
        if (isMounted) {
          setDominantColor(release.dominantColor || '#5a5f96');
        }
      });

    return () => {
      isMounted = false;
    };
  }, [activeCoverUrl, release.coverUrl, release.dominantColor]);

  // Synchronize document, html, and body background colors
  // The header overscroll area matches the header color (#ffffff)
  // The footer overscroll area matches the footer color (#ffffff)
  useEffect(() => {
    const root = document.documentElement;
    const body = document.body;

    root.style.setProperty('--header-bg', '#ffffff');
    root.style.setProperty('--footer-bg', '#ffffff');
    root.style.setProperty('--page-bg', dominantColor);
    root.style.backgroundColor = '#ffffff';
    body.style.backgroundColor = 'transparent';

    let metaThemeColor = document.querySelector('meta[name="theme-color"]') as HTMLMetaElement | null;
    let createdMeta = false;
    if (!metaThemeColor) {
      metaThemeColor = document.createElement('meta');
      metaThemeColor.name = 'theme-color';
      document.head.appendChild(metaThemeColor);
      createdMeta = true;
    }
    const previousThemeColor = metaThemeColor.content;
    metaThemeColor.content = '#ffffff';

    return () => {
      root.style.setProperty('--header-bg', '#ffffff');
      root.style.setProperty('--footer-bg', '#ffffff');
      root.style.setProperty('--page-bg', '#ffffff');
      root.style.backgroundColor = '';
      body.style.backgroundColor = '';
      if (createdMeta && metaThemeColor) {
        metaThemeColor.remove();
      } else if (metaThemeColor) {
        metaThemeColor.content = previousThemeColor || '#ffffff';
      }
    };
  }, [dominantColor]);

  // Close lightbox on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsLightboxOpen(false);
      }
    };
    if (isLightboxOpen) {
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [isLightboxOpen]);

  const handleCopyLink = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const labelName = release.label || 'drunk ponies';

  return (
    <div
      className="relative min-h-screen text-black flex flex-col font-['Arial',sans-serif] lowercase selection:bg-black selection:text-white overflow-hidden transition-colors duration-700 ease-out"
      style={{
        backgroundColor: dominantColor,
        backgroundImage: `radial-gradient(circle at 50% 12%, rgba(255, 255, 255, 0.14) 0%, rgba(0, 0, 0, 0.22) 100%)`,
      }}
    >
      <Header
        currentPath="/discography"
        onNewsletterClick={() => setIsNewsletterModalOpen(true)}
        className="bg-white border-b border-black/15"
      />

      {/* Subtle Grain / Zine Noise Texture Overlay */}
      <div className="fixed inset-0 pointer-events-none z-30 opacity-[0.14] mix-blend-multiply">
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <filter id="noiseFilterRelease">
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch" />
          </filter>
          <rect width="100%" height="100%" filter="url(#noiseFilterRelease)" />
        </svg>
      </div>

      <motion.main
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 flex-1 w-full max-w-4xl mx-auto px-4 sm:px-8 py-8 sm:py-14 flex flex-col space-y-8"
      >
        {/* Navigation Breadcrumb & Back Link */}
        <div className="flex items-center justify-between pb-1">
          <a
            href="/discography"
            className="inline-flex items-center gap-1.5 text-xs font-normal text-black bg-white border border-black px-3.5 py-2 shadow-[2.5px_2.5px_0px_0px_rgba(0,0,0,1)] hover:bg-black hover:text-white transition-all active:translate-x-[1px] active:translate-y-[1px]"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>back to discography</span>
          </a>

          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1.5 text-xs font-normal text-black bg-white border border-black px-3.5 py-2 shadow-[2.5px_2.5px_0px_0px_rgba(0,0,0,1)] hover:bg-black hover:text-white transition-all active:translate-x-[1px] active:translate-y-[1px] cursor-pointer"
            title="copy release link"
          >
            {copiedLink ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>copied release link!</span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5" />
                <span>share release</span>
              </>
            )}
          </button>
        </div>

        {/* Hero Section: Bounded Responsive Cover Art + Release Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10 items-stretch">
          {/* Left Column: Bounded Cover Art (Optimized for Low-Signal Connections) */}
          <div className="flex flex-col items-center md:items-start space-y-3.5 w-full">
            <div className="relative w-full max-w-[340px] sm:max-w-[400px] aspect-square border border-black bg-neutral-100 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] overflow-hidden group">
              {/* Progressive skeleton placeholder */}
              {!isCoverLoaded && !hasCoverError && (
                <div className="absolute inset-0 bg-neutral-100 animate-pulse flex items-center justify-center select-none">
                  <span className="text-[11px] text-neutral-400">loading cover...</span>
                </div>
              )}

              {hasCoverError ? (
                <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center">
                  <span className="text-sm font-bold">{release.title}</span>
                  <span className="text-xs text-neutral-500">{release.artist}</span>
                </div>
              ) : (
                <img
                  ref={coverImgRef}
                  src={activeCoverUrl}
                  alt={`${release.artist} - ${release.title}`}
                  width={400}
                  height={400}
                  loading="eager"
                  decoding="async"
                  fetchPriority="high"
                  onLoad={(e) => {
                    decodeImageElement(e.currentTarget, activeCoverUrl).then(() => {
                      setIsCoverLoaded(true);
                    });
                  }}
                  onError={() => {
                    setHasCoverError(true);
                    setIsCoverLoaded(true);
                  }}
                  className={`w-full h-full object-cover transition-opacity duration-300 ${
                    isCoverLoaded ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              )}

              {/* Lightbox Trigger Overlay */}
              <button
                type="button"
                onClick={() => setIsLightboxOpen(true)}
                className="absolute bottom-2.5 right-2.5 p-1.5 border border-black bg-white/95 text-black hover:bg-black hover:text-white transition-colors cursor-pointer shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] opacity-0 group-hover:opacity-100 focus:opacity-100"
                title="view full cover artwork"
                aria-label="view full cover artwork"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Extra Cover Arts Strip: STRICTLY rendered ONLY if extra covers are provided */}
            {allCovers.length > 1 && (
              <div className="w-full max-w-[340px] sm:max-w-[400px] border border-black bg-white p-3 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] space-y-2">
                <span className="text-[11px] text-neutral-500 font-normal">
                  cover artworks ({allCovers.length}):
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  {allCovers.map((coverUrl, idx) => {
                    const isSelected = selectedCoverIndex === idx;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setSelectedCoverIndex(idx)}
                        className={`w-14 h-14 border transition-all cursor-pointer overflow-hidden ${
                          isSelected
                            ? 'border-black ring-2 ring-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
                            : 'border-black/30 hover:border-black opacity-70 hover:opacity-100'
                        }`}
                        title={`cover art ${idx + 1}`}
                      >
                        <img
                          src={coverUrl}
                          alt={`cover thumbnail ${idx + 1}`}
                          width={60}
                          height={60}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Release Metadata & Overview Card */}
          <div className="border border-black bg-white p-5 sm:p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col justify-between space-y-5 text-left h-full">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="border border-black px-2 py-0.5 bg-black text-white text-[11px]">
                  {release.type}
                </span>
                <span aria-hidden="true" className="text-black/30">/</span>
                <span className="text-neutral-600">{release.releaseDate}</span>
                <span aria-hidden="true" className="text-black/30">/</span>
                <span className="text-neutral-600">{labelName}</span>
              </div>

              <h1 className="text-3xl sm:text-4xl md:text-5xl font-normal tracking-tight text-black">
                {release.title}
              </h1>

              <p className="text-base sm:text-lg text-neutral-700 font-normal">
                {release.artist}
              </p>

              {release.description && (
                <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed max-w-prose pt-1">
                  {release.description}
                </p>
              )}
            </div>

            <div className="space-y-4 pt-2">
              {/* Release Status & Label Detail Box */}
              <div className="border border-black/20 bg-neutral-50/70 p-3.5 space-y-1.5 text-xs text-neutral-700">
                <div className="flex items-center justify-between">
                  <span className="text-neutral-500">label:</span>
                  <span className="font-normal text-black">{labelName}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-neutral-500">release date:</span>
                  <span className="font-normal text-black">{release.releaseDate}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-neutral-500">status:</span>
                  <span className="font-normal text-black">
                    {effectiveStatus === 'upcoming' ? 'upcoming release' : 'released'}
                  </span>
                </div>
              </div>

              {/* Presave / Stream Landing Page Button */}
              {release.streaming?.etcPresave && (
                <div>
                  <a
                    href={release.streaming.etcPresave}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 w-full border border-black bg-white hover:bg-black hover:text-white px-5 py-3 text-xs sm:text-sm font-normal text-black transition-all shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:shadow-none active:translate-x-[1px] active:translate-y-[1px]"
                  >
                    <span>{isReleased ? 'stream' : `presave ${release.title}`}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Streaming & Social Media Platform Icons Section (Hidden for bipolar as of now) */}
        {showStreamingAndSocials && (
          <section
            aria-label="listen, stream and social media"
            className="w-full border border-black bg-white p-5 sm:p-6 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] space-y-6 text-left"
          >
            {/* 1. Streaming & Stores Section */}
            {release.streaming && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black pb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs sm:text-sm font-normal text-black">
                      listen & stream
                    </span>
                    <span className="text-[10px] uppercase font-mono px-1.5 py-0.2 bg-black text-white">
                      music / store
                    </span>
                  </div>
                  <span className="text-[11px] text-neutral-600 font-normal transition-all">
                    {hoveredStreaming ? (
                      <span className="text-black font-medium">→ {hoveredStreaming}</span>
                    ) : (
                      'select platform'
                    )}
                  </span>
                </div>

                {/* Streaming Platform Icons */}
                <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-2">
                  {/* Spotify */}
                  {release.streaming.spotify && (
                    <a
                      href={release.streaming.spotify}
                      target="_blank"
                      rel="noopener noreferrer"
                      onMouseEnter={() => setHoveredStreaming('spotify')}
                      onMouseLeave={() => setHoveredStreaming(null)}
                      className="group relative w-10 h-10 sm:w-11 sm:h-11 border border-black bg-white text-black hover:bg-black hover:text-white hover:-translate-y-1 hover:shadow-[3.5px_3.5px_0px_0px_rgba(0,0,0,1)] active:translate-y-0 active:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all duration-200 ease-out flex items-center justify-center shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] cursor-pointer"
                      title="spotify"
                      aria-label="listen on spotify"
                    >
                      <FontAwesomeIcon icon={faSpotify} className="w-5 h-5 pointer-events-none transition-transform duration-200 ease-out group-hover:scale-115 group-hover:-rotate-3" />
                      <span className="absolute -top-7 sm:-top-8 left-1/2 -translate-x-1/2 pointer-events-none opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 ease-out z-30 bg-black text-white text-[10px] font-normal px-2 py-0.5 whitespace-nowrap border border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,0.3)]">
                        spotify
                      </span>
                    </a>
                  )}

                  {/* Apple Music */}
                  {release.streaming.appleMusic && (
                    <a
                      href={release.streaming.appleMusic}
                      target="_blank"
                      rel="noopener noreferrer"
                      onMouseEnter={() => setHoveredStreaming('apple music')}
                      onMouseLeave={() => setHoveredStreaming(null)}
                      className="group relative w-10 h-10 sm:w-11 sm:h-11 border border-black bg-white text-black hover:bg-black hover:text-white hover:-translate-y-1 hover:shadow-[3.5px_3.5px_0px_0px_rgba(0,0,0,1)] active:translate-y-0 active:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all duration-200 ease-out flex items-center justify-center shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] cursor-pointer"
                      title="apple music"
                      aria-label="listen on apple music"
                    >
                      <FontAwesomeIcon icon={faApple} className="w-5 h-5 pointer-events-none transition-transform duration-200 ease-out group-hover:scale-115 group-hover:-rotate-3" />
                      <span className="absolute -top-7 sm:-top-8 left-1/2 -translate-x-1/2 pointer-events-none opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 ease-out z-30 bg-black text-white text-[10px] font-normal px-2 py-0.5 whitespace-nowrap border border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,0.3)]">
                        apple music
                      </span>
                    </a>
                  )}

                  {/* YouTube Music / YouTube */}
                  {(release.streaming.youtubeMusic || release.streaming.youtube) && (
                    <a
                      href={release.streaming.youtubeMusic || release.streaming.youtube}
                      target="_blank"
                      rel="noopener noreferrer"
                      onMouseEnter={() =>
                        setHoveredStreaming(
                          release.streaming?.youtubeMusic ? 'youtube music' : 'youtube'
                        )
                      }
                      onMouseLeave={() => setHoveredStreaming(null)}
                      className="group relative w-10 h-10 sm:w-11 sm:h-11 border border-black bg-white text-black hover:bg-black hover:text-white hover:-translate-y-1 hover:shadow-[3.5px_3.5px_0px_0px_rgba(0,0,0,1)] active:translate-y-0 active:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all duration-200 ease-out flex items-center justify-center shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] cursor-pointer"
                      title={release.streaming.youtubeMusic ? 'youtube music' : 'youtube'}
                      aria-label="listen on youtube"
                    >
                      <FontAwesomeIcon icon={faYoutube} className="w-5 h-5 pointer-events-none transition-transform duration-200 ease-out group-hover:scale-115 group-hover:-rotate-3" />
                      <span className="absolute -top-7 sm:-top-8 left-1/2 -translate-x-1/2 pointer-events-none opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 ease-out z-30 bg-black text-white text-[10px] font-normal px-2 py-0.5 whitespace-nowrap border border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,0.3)]">
                        {release.streaming.youtubeMusic ? 'youtube music' : 'youtube'}
                      </span>
                    </a>
                  )}

                  {/* SoundCloud */}
                  {release.streaming.soundcloud && (
                    <a
                      href={release.streaming.soundcloud}
                      target="_blank"
                      rel="noopener noreferrer"
                      onMouseEnter={() => setHoveredStreaming('soundcloud')}
                      onMouseLeave={() => setHoveredStreaming(null)}
                      className="group relative w-10 h-10 sm:w-11 sm:h-11 border border-black bg-white text-black hover:bg-black hover:text-white hover:-translate-y-1 hover:shadow-[3.5px_3.5px_0px_0px_rgba(0,0,0,1)] active:translate-y-0 active:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all duration-200 ease-out flex items-center justify-center shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] cursor-pointer"
                      title="soundcloud"
                      aria-label="listen on soundcloud"
                    >
                      <FontAwesomeIcon icon={faSoundcloud} className="w-5 h-5 pointer-events-none transition-transform duration-200 ease-out group-hover:scale-115 group-hover:-rotate-3" />
                      <span className="absolute -top-7 sm:-top-8 left-1/2 -translate-x-1/2 pointer-events-none opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 ease-out z-30 bg-black text-white text-[10px] font-normal px-2 py-0.5 whitespace-nowrap border border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,0.3)]">
                        soundcloud
                      </span>
                    </a>
                  )}

                  {/* Bandcamp */}
                  {release.streaming.bandcamp && (
                    <a
                      href={release.streaming.bandcamp}
                      target="_blank"
                      rel="noopener noreferrer"
                      onMouseEnter={() => setHoveredStreaming('bandcamp')}
                      onMouseLeave={() => setHoveredStreaming(null)}
                      className="group relative w-10 h-10 sm:w-11 sm:h-11 border border-black bg-white text-black hover:bg-black hover:text-white hover:-translate-y-1 hover:shadow-[3.5px_3.5px_0px_0px_rgba(0,0,0,1)] active:translate-y-0 active:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all duration-200 ease-out flex items-center justify-center shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] cursor-pointer"
                      title="bandcamp"
                      aria-label="listen on bandcamp"
                    >
                      <FontAwesomeIcon icon={faBandcamp} className="w-5 h-5 pointer-events-none transition-transform duration-200 ease-out group-hover:scale-115 group-hover:-rotate-3" />
                      <span className="absolute -top-7 sm:-top-8 left-1/2 -translate-x-1/2 pointer-events-none opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 ease-out z-30 bg-black text-white text-[10px] font-normal px-2 py-0.5 whitespace-nowrap border border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,0.3)]">
                        bandcamp
                      </span>
                    </a>
                  )}

                  {/* Merchandise Button */}
                  {release.streaming.merch && (
                    <a
                      href={release.streaming.merch}
                      target="_blank"
                      rel="noopener noreferrer"
                      onMouseEnter={() => setHoveredStreaming('merchandise')}
                      onMouseLeave={() => setHoveredStreaming(null)}
                      className="group relative w-10 h-10 sm:w-11 sm:h-11 border border-black bg-white text-black hover:bg-black hover:text-white hover:-translate-y-1 hover:shadow-[3.5px_3.5px_0px_0px_rgba(0,0,0,1)] active:translate-y-0 active:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all duration-200 ease-out flex items-center justify-center shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] cursor-pointer"
                      title="official merchandise"
                      aria-label="shop merchandise"
                    >
                      <FontAwesomeIcon icon={faBagShopping} className="w-4 h-4 pointer-events-none transition-transform duration-200 ease-out group-hover:scale-115 group-hover:-rotate-3" />
                      <span className="absolute -top-7 sm:-top-8 left-1/2 -translate-x-1/2 pointer-events-none opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 ease-out z-30 bg-black text-white text-[10px] font-normal px-2 py-0.5 whitespace-nowrap border border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,0.3)]">
                        merchandise
                      </span>
                    </a>
                  )}

                  {/* Etc. Streaming / Presave Page */}
                  {release.streaming.etcPresave && (
                    <a
                      href={release.streaming.etcPresave}
                      target="_blank"
                      rel="noopener noreferrer"
                      onMouseEnter={() => setHoveredStreaming('presave page')}
                      onMouseLeave={() => setHoveredStreaming(null)}
                      className="group relative w-10 h-10 sm:w-11 sm:h-11 border border-black bg-white text-black hover:bg-black hover:text-white hover:-translate-y-1 hover:shadow-[3.5px_3.5px_0px_0px_rgba(0,0,0,1)] active:translate-y-0 active:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all duration-200 ease-out flex items-center justify-center shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] cursor-pointer"
                      title="presave page"
                      aria-label="open presave page"
                    >
                      <FontAwesomeIcon icon={faLink} className="w-4 h-4 pointer-events-none transition-transform duration-200 ease-out group-hover:scale-115 group-hover:-rotate-3" />
                      <span className="absolute -top-7 sm:-top-8 left-1/2 -translate-x-1/2 pointer-events-none opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 ease-out z-30 bg-black text-white text-[10px] font-normal px-2 py-0.5 whitespace-nowrap border border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,0.3)]">
                        presave page
                      </span>
                    </a>
                  )}
                </div>
              </div>
            )}

            {/* 2. Artist Social Media Section (Clearly separated with distinct header & styling) */}
            {release.artistSocials && (
              <div className="pt-4 border-t-2 border-black/15 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/20 pb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs sm:text-sm font-normal text-black">
                      artist social media
                    </span>
                    <span className="text-[10px] uppercase font-mono px-1.5 py-0.2 border border-black/30 text-neutral-600 bg-neutral-100">
                      {release.artist} profiles
                    </span>
                  </div>
                  <span className="text-[11px] text-neutral-600 font-normal transition-all">
                    {hoveredSocial ? (
                      <span className="text-black font-medium">→ {hoveredSocial}</span>
                    ) : (
                      'follow artist'
                    )}
                  </span>
                </div>

                {/* Artist Social Media Platform Icons */}
                <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-2">
                  {/* Instagram */}
                  {release.artistSocials.instagram && (
                    <a
                      href={release.artistSocials.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      onMouseEnter={() => setHoveredSocial('instagram')}
                      onMouseLeave={() => setHoveredSocial(null)}
                      className="group relative w-10 h-10 sm:w-11 sm:h-11 border border-black/40 hover:border-black bg-neutral-50 hover:bg-black hover:text-white hover:-translate-y-1 hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-y-0 active:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all duration-200 ease-out flex items-center justify-center shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)] cursor-pointer"
                      title="instagram"
                      aria-label="artist on instagram"
                    >
                      <FontAwesomeIcon icon={faInstagram} className="w-5 h-5 pointer-events-none transition-transform duration-200 ease-out group-hover:scale-115 group-hover:rotate-3" />
                      <span className="absolute -top-7 sm:-top-8 left-1/2 -translate-x-1/2 pointer-events-none opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 ease-out z-30 bg-black text-white text-[10px] font-normal px-2 py-0.5 whitespace-nowrap border border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,0.3)]">
                        instagram
                      </span>
                    </a>
                  )}

                  {/* Twitter / X */}
                  {release.artistSocials.twitter && (
                    <a
                      href={release.artistSocials.twitter}
                      target="_blank"
                      rel="noopener noreferrer"
                      onMouseEnter={() => setHoveredSocial('twitter / x')}
                      onMouseLeave={() => setHoveredSocial(null)}
                      className="group relative w-10 h-10 sm:w-11 sm:h-11 border border-black/40 hover:border-black bg-neutral-50 hover:bg-black hover:text-white hover:-translate-y-1 hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-y-0 active:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all duration-200 ease-out flex items-center justify-center shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)] cursor-pointer"
                      title="twitter / x"
                      aria-label="artist on twitter / x"
                    >
                      <FontAwesomeIcon icon={faTwitter} className="w-4 h-4 pointer-events-none transition-transform duration-200 ease-out group-hover:scale-115 group-hover:rotate-3" />
                      <span className="absolute -top-7 sm:-top-8 left-1/2 -translate-x-1/2 pointer-events-none opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 ease-out z-30 bg-black text-white text-[10px] font-normal px-2 py-0.5 whitespace-nowrap border border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,0.3)]">
                        twitter / x
                      </span>
                    </a>
                  )}

                  {/* TikTok */}
                  {release.artistSocials.tiktok && (
                    <a
                      href={release.artistSocials.tiktok}
                      target="_blank"
                      rel="noopener noreferrer"
                      onMouseEnter={() => setHoveredSocial('tiktok')}
                      onMouseLeave={() => setHoveredSocial(null)}
                      className="group relative w-10 h-10 sm:w-11 sm:h-11 border border-black/40 hover:border-black bg-neutral-50 hover:bg-black hover:text-white hover:-translate-y-1 hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-y-0 active:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all duration-200 ease-out flex items-center justify-center shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)] cursor-pointer"
                      title="tiktok"
                      aria-label="artist on tiktok"
                    >
                      <FontAwesomeIcon icon={faTiktok} className="w-4 h-4 pointer-events-none transition-transform duration-200 ease-out group-hover:scale-115 group-hover:rotate-3" />
                      <span className="absolute -top-7 sm:-top-8 left-1/2 -translate-x-1/2 pointer-events-none opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 ease-out z-30 bg-black text-white text-[10px] font-normal px-2 py-0.5 whitespace-nowrap border border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,0.3)]">
                        tiktok
                      </span>
                    </a>
                  )}

                  {/* YouTube */}
                  {release.artistSocials.youtube && (
                    <a
                      href={release.artistSocials.youtube}
                      target="_blank"
                      rel="noopener noreferrer"
                      onMouseEnter={() => setHoveredSocial('youtube channel')}
                      onMouseLeave={() => setHoveredSocial(null)}
                      className="group relative w-10 h-10 sm:w-11 sm:h-11 border border-black/40 hover:border-black bg-neutral-50 hover:bg-black hover:text-white hover:-translate-y-1 hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-y-0 active:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all duration-200 ease-out flex items-center justify-center shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)] cursor-pointer"
                      title="youtube channel"
                      aria-label="artist youtube channel"
                    >
                      <FontAwesomeIcon icon={faYoutube} className="w-5 h-5 pointer-events-none transition-transform duration-200 ease-out group-hover:scale-115 group-hover:rotate-3" />
                      <span className="absolute -top-7 sm:-top-8 left-1/2 -translate-x-1/2 pointer-events-none opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 ease-out z-30 bg-black text-white text-[10px] font-normal px-2 py-0.5 whitespace-nowrap border border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,0.3)]">
                        youtube channel
                      </span>
                    </a>
                  )}

                  {/* SoundCloud */}
                  {release.artistSocials.soundcloud && (
                    <a
                      href={release.artistSocials.soundcloud}
                      target="_blank"
                      rel="noopener noreferrer"
                      onMouseEnter={() => setHoveredSocial('soundcloud profile')}
                      onMouseLeave={() => setHoveredSocial(null)}
                      className="group relative w-10 h-10 sm:w-11 sm:h-11 border border-black/40 hover:border-black bg-neutral-50 hover:bg-black hover:text-white hover:-translate-y-1 hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-y-0 active:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all duration-200 ease-out flex items-center justify-center shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)] cursor-pointer"
                      title="soundcloud profile"
                      aria-label="artist soundcloud profile"
                    >
                      <FontAwesomeIcon icon={faSoundcloud} className="w-5 h-5 pointer-events-none transition-transform duration-200 ease-out group-hover:scale-115 group-hover:rotate-3" />
                      <span className="absolute -top-7 sm:-top-8 left-1/2 -translate-x-1/2 pointer-events-none opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 ease-out z-30 bg-black text-white text-[10px] font-normal px-2 py-0.5 whitespace-nowrap border border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,0.3)]">
                        soundcloud profile
                      </span>
                    </a>
                  )}

                  {/* Spotify Artist Profile */}
                  {release.artistSocials.spotify && (
                    <a
                      href={release.artistSocials.spotify}
                      target="_blank"
                      rel="noopener noreferrer"
                      onMouseEnter={() => setHoveredSocial('spotify artist profile')}
                      onMouseLeave={() => setHoveredSocial(null)}
                      className="group relative w-10 h-10 sm:w-11 sm:h-11 border border-black/40 hover:border-black bg-neutral-50 hover:bg-black hover:text-white hover:-translate-y-1 hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-y-0 active:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] transition-all duration-200 ease-out flex items-center justify-center shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)] cursor-pointer"
                      title="spotify artist profile"
                      aria-label="artist on spotify"
                    >
                      <FontAwesomeIcon icon={faSpotify} className="w-5 h-5 pointer-events-none transition-transform duration-200 ease-out group-hover:scale-115 group-hover:rotate-3" />
                      <span className="absolute -top-7 sm:-top-8 left-1/2 -translate-x-1/2 pointer-events-none opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 ease-out z-30 bg-black text-white text-[10px] font-normal px-2 py-0.5 whitespace-nowrap border border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,0.3)]">
                        spotify artist profile
                      </span>
                    </a>
                  )}
                </div>
              </div>
            )}
          </section>
        )}

        {/* Tracklist Section (Rendered strictly if tracklist is provided, no duration) */}
        {release.tracklist && release.tracklist.length > 0 && (
          <section
            aria-label="tracklist"
            className="w-full border border-black bg-white p-5 sm:p-6 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] space-y-4 text-left"
          >
            <div className="flex items-center justify-between border-b border-black/10 pb-2.5">
              <span className="text-xs sm:text-sm font-normal text-black">
                tracklist
              </span>
              <span className="text-[11px] text-neutral-500">
                {release.tracklist.length} tracks
              </span>
            </div>

            <ol className="divide-y divide-black/5 text-xs sm:text-sm">
              {release.tracklist.map((track) => (
                <li
                  key={track.number}
                  className="py-2.5 flex items-center justify-between hover:bg-neutral-50 px-1 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-neutral-400 font-mono text-xs w-6">
                      {String(track.number).padStart(2, '0')}.
                    </span>
                    <span className="text-black font-normal">
                      {track.title}
                    </span>
                    {track.featuredArtists && track.featuredArtists.length > 0 && (
                      <span className="text-neutral-500 text-xs">
                        feat. {track.featuredArtists.join(', ')}
                      </span>
                    )}
                  </div>
                  {track.isExplicit && (
                    <span className="text-[10px] uppercase font-mono px-1 border border-black/40 text-neutral-600">
                      e
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* Credits Section (Rendered strictly if credits are provided) */}
        {release.credits && (
          <section
            aria-label="credits"
            className="w-full border border-black bg-white p-5 sm:p-6 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] space-y-4 text-left"
          >
            <div className="flex items-center justify-between border-b border-black/10 pb-2.5">
              <span className="text-xs sm:text-sm font-normal text-black">
                credits
              </span>
              <span className="text-[11px] text-neutral-500">
                personnel & production
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {release.credits.producedBy && release.credits.producedBy.length > 0 && (
                <div className="border-b sm:border-b-0 border-black/5 pb-2 sm:pb-0">
                  <div className="text-neutral-500 text-[11px]">produced by</div>
                  <div className="text-black font-normal mt-0.5">
                    {release.credits.producedBy.join(', ')}
                  </div>
                </div>
              )}

              {release.credits.writtenBy && release.credits.writtenBy.length > 0 && (
                <div className="border-b sm:border-b-0 border-black/5 pb-2 sm:pb-0">
                  <div className="text-neutral-500 text-[11px]">written by</div>
                  <div className="text-black font-normal mt-0.5">
                    {release.credits.writtenBy.join(', ')}
                  </div>
                </div>
              )}

              {release.credits.mixedBy && release.credits.mixedBy.length > 0 && (
                <div className="border-b sm:border-b-0 border-black/5 pb-2 sm:pb-0">
                  <div className="text-neutral-500 text-[11px]">mixed by</div>
                  <div className="text-black font-normal mt-0.5">
                    {release.credits.mixedBy.join(', ')}
                  </div>
                </div>
              )}

              {release.credits.masteredBy && release.credits.masteredBy.length > 0 && (
                <div className="border-b sm:border-b-0 border-black/5 pb-2 sm:pb-0">
                  <div className="text-neutral-500 text-[11px]">mastered by</div>
                  <div className="text-black font-normal mt-0.5">
                    {release.credits.masteredBy.join(', ')}
                  </div>
                </div>
              )}

              {release.credits.artworkBy && release.credits.artworkBy.length > 0 && (
                <div className="border-b sm:border-b-0 border-black/5 pb-2 sm:pb-0">
                  <div className="text-neutral-500 text-[11px]">artwork by</div>
                  <div className="text-black font-normal mt-0.5">
                    {release.credits.artworkBy.join(', ')}
                  </div>
                </div>
              )}

              {release.credits.executiveProducers && release.credits.executiveProducers.length > 0 && (
                <div className="border-b sm:border-b-0 border-black/5 pb-2 sm:pb-0">
                  <div className="text-neutral-500 text-[11px]">executive producer(s)</div>
                  <div className="text-black font-normal mt-0.5">
                    {release.credits.executiveProducers.join(', ')}
                  </div>
                </div>
              )}
            </div>

            {release.credits.additionalNotes && (
              <div className="pt-2 border-t border-black/5 text-[11px] text-neutral-600 italic">
                {release.credits.additionalNotes}
              </div>
            )}
          </section>
        )}
      </motion.main>

      {/* Lightbox Modal for Cover Artwork */}
      <AnimatePresence>
        {isLightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsLightboxOpen(false)}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-lg w-full bg-white border-2 border-black p-3 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] space-y-2"
            >
              <div className="flex items-center justify-between border-b border-black/10 pb-2 text-xs">
                <span className="font-normal text-black truncate pr-4">
                  {release.artist} - {release.title}
                </span>
                <button
                  type="button"
                  onClick={() => setIsLightboxOpen(false)}
                  className="p-1 hover:bg-black hover:text-white transition-colors border border-black cursor-pointer"
                  title="close (esc)"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="aspect-square w-full border border-black bg-neutral-100 overflow-hidden">
                <img
                  src={activeCoverUrl}
                  alt={`${release.artist} - ${release.title} cover`}
                  width={500}
                  height={500}
                  loading="eager"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </div>

              {allCovers.length > 1 && (
                <div className="flex items-center justify-center gap-2 pt-1">
                  {allCovers.map((coverUrl, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedCoverIndex(idx)}
                      className={`w-10 h-10 border transition-all cursor-pointer overflow-hidden ${
                        selectedCoverIndex === idx
                          ? 'border-black ring-1 ring-black'
                          : 'border-black/30 opacity-60 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={coverUrl}
                        alt={`thumbnail ${idx + 1}`}
                        width={40}
                        height={40}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="bg-white border-t border-black/15 text-black mt-auto">
        <Footer
          onEmailClick={() => setIsEmailModalOpen(true)}
          onNewsletterClick={() => setIsNewsletterModalOpen(true)}
          currentPath="/discography"
        />
      </div>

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
