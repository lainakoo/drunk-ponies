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
    id: 'instagram',
    name: 'Instagram',
    handle: '@forthedrunkest',
    url: 'https://www.instagram.com/forthedrunkest',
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
    url: 'https://soundcloud.com/drunkponies',
    category: 'music',
    description: 'Demos, unreleased tracks & live sets',
    iconName: 'Radio',
  },
  {
    id: 'bandcamp',
    name: 'Bandcamp',
    handle: 'drunkponies.bandcamp.com',
    url: 'https://drunkponies.bandcamp.com',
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
    url: 'https://twitter.com/drunkponies',
    category: 'social',
    description: 'Real-time updates & commentary',
    iconName: 'Twitter',
  },
  {
    id: 'discord',
    name: 'Discord',
    handle: 'drunk ponies',
    url: 'https://discord.com/invite/ggwy7Y8EqJ',
    category: 'social',
    description: 'Official community server, updates & hangs',
    iconName: 'MessageCircle',
  },
  {
    id: 'contact',
    name: 'General / Demos',
    handle: 'contact@drunkponies.com',
    url: 'mailto:contact@drunkponies.com',
    category: 'contact',
    description: 'Booking, press inquiries & demo submissions',
    iconName: 'Mail',
  },
];
