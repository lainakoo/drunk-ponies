import React from 'react';
import { Home } from 'lucide-react';

export interface BreadcrumbItem {
  name: string;
  path?: string;
}

interface BreadcrumbProps {
  items?: BreadcrumbItem[];
  currentPath?: string;
  className?: string;
}

const SEGMENT_LABELS: Record<string, string> = {
  about: 'about us',
  'about-us': 'about us',
  terms: 'terms of service',
  'terms-of-service': 'terms of service',
  tos: 'terms of service',
  apply: 'applications',
  submissions: 'submissions',
  submit: 'submissions',
  application: 'application',
  join: 'join',
  form: 'form',
  distribution: 'distribution',
  distro: 'distribution',
  'music-distribution': 'music distribution',
  portal: 'portal',
  portals: 'portal',
  login: 'portal',
  logins: 'portal',
  links: 'short links',
  email: 'email',
  contact: 'contact',
  mail: 'email',
  success: 'submission received',
  submitted: 'submission received',
  'thank-you': 'thank you',
  thanks: 'thank you',
  featurefm: 'feature.fm',
  'feature-fm': 'feature.fm',
  ffm: 'feature.fm',
  privacy: 'privacy policy',
  'privacy-policy': 'privacy policy',
  'featurefm-terms': 'feature.fm terms of service',
  'featurefm-tos': 'feature.fm terms of service',
  'featurefm-privacy': 'feature.fm privacy policy',
  'feature-fm-terms': 'feature.fm terms of service',
  'feature-fm-privacy': 'feature.fm privacy policy',
};

const HIERARCHICAL_PARENTS: Record<string, BreadcrumbItem[]> = {
  links: [{ name: 'portal', path: '/portal' }],
};

function formatSegmentLabel(segment: string): string {
  const normalized = segment.toLowerCase();
  if (SEGMENT_LABELS[normalized]) {
    return SEGMENT_LABELS[normalized];
  }
  return decodeURIComponent(normalized).replace(/[-_]+/g, ' ');
}

export function buildBreadcrumbsFromPath(pathname: string): BreadcrumbItem[] {
  const cleaned = pathname.trim().replace(/\/+$/, '');
  const crumbs: BreadcrumbItem[] = [{ name: 'home', path: '/' }];

  if (!cleaned || cleaned === '/') {
    return crumbs;
  }

  const segments = cleaned.split('/').filter(Boolean);
  let accumulatedPath = '';

  segments.forEach((segment, index) => {
    const normalized = segment.toLowerCase();
    if (index === 0 && HIERARCHICAL_PARENTS[normalized]) {
      for (const parent of HIERARCHICAL_PARENTS[normalized]) {
        crumbs.push(parent);
      }
    }

    accumulatedPath += `/${segment}`;
    crumbs.push({
      name: formatSegmentLabel(segment),
      path: accumulatedPath,
    });
  });

  return crumbs;
}

export const Breadcrumb: React.FC<BreadcrumbProps> = ({
  items,
  currentPath,
  className = '',
}) => {
  const resolvedPath =
    currentPath ??
    (typeof window !== 'undefined' ? window.location.pathname : '/');

  const resolvedItems =
    items && items.length > 0 ? items : buildBreadcrumbsFromPath(resolvedPath);

  if (resolvedItems.length === 0) {
    return null;
  }

  return (
    <nav
      aria-label="breadcrumb"
      className={`w-full font-['Arial',sans-serif] lowercase ${className}`}
    >
      <ol className="inline-flex flex-wrap items-center gap-1.5 text-xs">
        {resolvedItems.map((item, index) => {
          const isFirst = index === 0;
          const isLast = index === resolvedItems.length - 1;

          return (
            <React.Fragment key={`${item.name}-${item.path ?? index}`}>
              {index > 0 && (
                <li
                  aria-hidden="true"
                  className="text-neutral-400 dark:text-neutral-600 select-none font-mono px-0.5"
                >
                  /
                </li>
              )}
              <li className="inline-flex items-center">
                {isLast || !item.path ? (
                  <span
                    aria-current="page"
                    className="inline-flex items-center gap-1.5 border border-black/25 dark:border-white/30 bg-neutral-50 dark:bg-neutral-950 px-2 py-0.5 text-black dark:text-white font-normal"
                  >
                    {isFirst && <Home className="w-3 h-3 shrink-0" aria-hidden="true" />}
                    <span>{item.name}</span>
                  </span>
                ) : (
                  <a
                    href={item.path}
                    className="inline-flex items-center gap-1.5 text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white underline-offset-4 hover:underline transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black dark:focus-visible:outline-white"
                  >
                    {isFirst && <Home className="w-3 h-3 shrink-0" aria-hidden="true" />}
                    <span>{item.name}</span>
                  </a>
                )}
              </li>
            </React.Fragment>
          );
        })}
      </ol>
    </nav>
  );
};
