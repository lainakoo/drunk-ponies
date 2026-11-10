export interface SocialLink {
  id: string;
  name: string;
  handle: string;
  url: string;
  category: 'music' | 'social' | 'contact';
  description?: string;
  iconName: string;
}

export const DEFAULT_SOCIALS: SocialLink[] = [
  {
    id: 'lainako-bipolar-deluxe',
    name: "lainako - bipolar deluxe",
    handle: 'presave (out nov 20, 2026)',
    url: 'https://vyd.co/BipolarDeluxe',
    category: 'music',
    description: 'official presave link for bipolar deluxe by lainako',
    iconName: 'Disc',
  },
  {
    id: 'instagram',
    name: 'Instagram',
    handle: '@drunkponies',
    url: 'https://instagram.com/drunkponies',
    category: 'social',
    description: 'Official photos, releases & announcements',
    iconName: 'Instagram',
  },
  {
    id: 'spotify',
    name: 'Spotify',
    handle: 'Drunk Ponies Records',
    url: 'https://open.spotify.com',
    category: 'music',
    description: 'Official label discography & curated playlists',
    iconName: 'Music',
  },
  {
    id: 'apple-music',
    name: 'Apple Music',
    handle: 'Drunk Ponies',
    url: 'https://music.apple.com',
    category: 'music',
    description: 'Lossless audio catalog & artist releases',
    iconName: 'Disc',
  },
  {
    id: 'soundcloud',
    name: 'SoundCloud',
    handle: 'drunkponies',
    url: 'https://soundcloud.com',
    category: 'music',
    description: 'Demos, unreleased tracks & live sets',
    iconName: 'Radio',
  },
  {
    id: 'bandcamp',
    name: 'Bandcamp',
    handle: 'drunkponies.bandcamp.com',
    url: 'https://bandcamp.com',
    category: 'music',
    description: 'Merch, vinyl records & digital downloads',
    iconName: 'ShoppingBag',
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    handle: '@drunkponies',
    url: 'https://tiktok.com/@drunkponies',
    category: 'social',
    description: 'Behind the scenes & short clips',
    iconName: 'Video',
  },
  {
    id: 'youtube',
    name: 'YouTube',
    handle: '@drunkponies',
    url: 'https://youtube.com/@drunkponies',
    category: 'social',
    description: 'Music videos, visualizers & live performances',
    iconName: 'Youtube',
  },
  {
    id: 'twitter',
    name: 'X (Twitter)',
    handle: '@drunkponies',
    url: 'https://x.com/drunkponies',
    category: 'social',
    description: 'Real-time updates & commentary',
    iconName: 'Twitter',
  },
  {
    id: 'contact',
    name: 'General / Demos',
    handle: 'mgmt@drunkponies.com',
    url: 'mailto:mgmt@drunkponies.com',
    category: 'contact',
    description: 'Booking, press inquiries & demo submissions',
    iconName: 'Mail',
  },
];
