export interface TrackItem {
  number: number;
  title: string;
  featuredArtists?: string[];
  isExplicit?: boolean;
}

export interface ReleaseCredits {
  producedBy?: string[];
  writtenBy?: string[];
  mixedBy?: string[];
  masteredBy?: string[];
  artworkBy?: string[];
  executiveProducers?: string[];
  additionalNotes?: string;
}

export interface StreamingLinks {
  spotify?: string;
  appleMusic?: string;
  youtubeMusic?: string;
  youtube?: string;
  soundcloud?: string;
  bandcamp?: string;
  merch?: string;
  etcPresave?: string; // external presave page (e.g. https://vyd.co/BipolarDeluxe)
}

export interface ArtistSocials {
  instagram?: string;
  twitter?: string;
  tiktok?: string;
  youtube?: string;
  soundcloud?: string;
  spotify?: string;
}

export interface ReleaseItem {
  id: string;
  slug: string;
  title: string;
  artist: string;
  type: 'album' | 'ep' | 'single' | 'deluxe' | 'compilation' | 'remix' | 'etc';
  year: number;
  releaseDate: string;
  coverUrl: string;
  extraCovers?: string[]; // optional extra cover arts (hidden unless provided)
  dominantColor?: string; // most heavily used cover color fallback (e.g. #5a5f96)
  label?: string; // default to 'drunk ponies' if omitted
  description?: string;
  tracklist?: TrackItem[];
  credits?: ReleaseCredits;
  streaming?: StreamingLinks;
  artistSocials?: ArtistSocials;
  hideStreamingAndSocials?: boolean; // hides the bottom streaming & socials sections
  status: 'upcoming' | 'released';
}

export const DISCOGRAPHY_RELEASES: ReleaseItem[] = [
  {
    id: 'lainako-bipolar-deluxe',
    slug: 'bipolar-deluxe',
    title: 'bipolar (deluxe)',
    artist: 'lainako',
    type: 'deluxe',
    year: 2026,
    releaseDate: 'november 20, 2026',
    coverUrl: 'https://cdn.drunkponies.com/bipolardeluxe.jpg',
    dominantColor: '#5a5f96',
    label: 'drunk ponies',
    description: 'the deluxe edition featuring expanded tracks and unreleased recordings.',
    streaming: {
      etcPresave: 'https://vyd.co/BipolarDeluxe',
      merch: 'https://shop.drunkponies.com',
      soundcloud: 'https://soundcloud.com/drunkponies',
    },
    artistSocials: {
      instagram: 'https://www.instagram.com/forthedrunkest',
      twitter: 'https://twitter.com/drunkponies',
      soundcloud: 'https://soundcloud.com/drunkponies',
      youtube: 'https://youtube.com/@drunkponies',
    },
    hideStreamingAndSocials: true,
    status: 'upcoming',
  },
];
