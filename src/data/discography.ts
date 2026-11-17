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
  etcPresave?: string; // external presave page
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
  dominantColor?: string; // most heavily used cover color fallback
  label?: string; // default to 'drunk ponies' if omitted
  description?: string;
  tracklist?: TrackItem[];
  credits?: ReleaseCredits;
  streaming?: StreamingLinks;
  artistSocials?: ArtistSocials;
  hideStreamingAndSocials?: boolean; // hides the bottom streaming & socials sections
  status: 'upcoming' | 'released';
}

export const DISCOGRAPHY_RELEASES: ReleaseItem[] = [];
