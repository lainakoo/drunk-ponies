import React, { useEffect } from 'react';
import { SPINNING_LOGO_URL } from '../lib/imageAssets';

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export interface PageMetaProps {
  title: string;
  description: string;
  canonicalPath: string;
  ogTitle?: string;
  ogDescription?: string;
  ogType?: 'website' | 'article';
  imageUrl?: string;
  noindex?: boolean;
  nofollow?: boolean;
  schemaType?: 'WebPage' | 'AboutPage' | 'ContactPage' | 'CollectionPage' | 'WebSite';
  breadcrumbs?: BreadcrumbItem[];
  structuredData?: Record<string, unknown>;
}

const CANONICAL_BASE_URL = 'https://drunkponies.com';

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel: string, href: string) {
  let el = document.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

/**
 * Hidden metadata & Schema.org JSON-LD injector component.
 * Renders null in the component tree while synchronizing <head> SEO tags,
 * OpenGraph/Twitter social cards, robots directives, and structured data.
 */
export const PageMeta: React.FC<PageMetaProps> = ({
  title,
  description,
  canonicalPath,
  ogTitle,
  ogDescription,
  ogType = 'website',
  imageUrl = SPINNING_LOGO_URL,
  noindex = false,
  nofollow = false,
  schemaType = 'WebPage',
  breadcrumbs,
  structuredData,
}) => {
  const breadcrumbsKey = breadcrumbs ? JSON.stringify(breadcrumbs) : '';
  const structuredDataKey = structuredData ? JSON.stringify(structuredData) : '';

  useEffect(() => {
    if (typeof document === 'undefined') return;

    document.title = title;

    const cleanPath = canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`;
    const canonicalUrl = `${CANONICAL_BASE_URL}${cleanPath === '/' ? '/' : cleanPath}`;
    const displayOgTitle = ogTitle || title;
    const displayOgDescription = ogDescription || description;

    const robotsDirective = `${noindex ? 'noindex' : 'index'}, ${nofollow ? 'nofollow' : 'follow'}, noimageindex`;

    upsertMeta('name', 'description', description);
    upsertMeta('name', 'robots', robotsDirective);
    upsertLink('canonical', canonicalUrl);

    // OpenGraph tags
    upsertMeta('property', 'og:type', ogType);
    upsertMeta('property', 'og:site_name', 'Drunk Ponies');
    upsertMeta('property', 'og:title', displayOgTitle);
    upsertMeta('property', 'og:description', displayOgDescription);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:image', imageUrl);
    upsertMeta('property', 'og:image:secure_url', imageUrl);
    upsertMeta('property', 'og:image:alt', 'Drunk Ponies spinning logo');

    // Twitter / X Card tags
    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:site', '@drunkponies');
    upsertMeta('name', 'twitter:creator', '@drunkponies');
    upsertMeta('name', 'twitter:title', displayOgTitle);
    upsertMeta('name', 'twitter:description', displayOgDescription);
    upsertMeta('name', 'twitter:url', canonicalUrl);
    upsertMeta('name', 'twitter:image', imageUrl);
    upsertMeta('name', 'twitter:image:alt', 'Drunk Ponies spinning logo');

    const parsedBreadcrumbs: BreadcrumbItem[] | undefined = breadcrumbsKey
      ? JSON.parse(breadcrumbsKey)
      : undefined;
    const parsedStructuredData: Record<string, unknown> | undefined = structuredDataKey
      ? JSON.parse(structuredDataKey)
      : undefined;

    // Schema.org JSON-LD structured data for current page
    const pageEntity: Record<string, unknown> = {
      '@type': schemaType,
      '@id': `${canonicalUrl}#webpage`,
      url: canonicalUrl,
      name: title,
      description,
      inLanguage: 'en',
      isPartOf: {
        '@type': 'WebSite',
        '@id': `${CANONICAL_BASE_URL}/#website`,
        name: 'Drunk Ponies',
        url: `${CANONICAL_BASE_URL}/`,
      },
      publisher: {
        '@type': 'MusicGroup',
        name: 'Drunk Ponies',
        url: `${CANONICAL_BASE_URL}/`,
      },
      ...parsedStructuredData,
    };

    const graph: Record<string, unknown>[] = [pageEntity];

    if (parsedBreadcrumbs && parsedBreadcrumbs.length > 0) {
      graph.push({
        '@type': 'BreadcrumbList',
        '@id': `${canonicalUrl}#breadcrumb`,
        itemListElement: parsedBreadcrumbs.map((crumb, index) => {
          const crumbPath = crumb.path.startsWith('/') ? crumb.path : `/${crumb.path}`;
          return {
            '@type': 'ListItem',
            position: index + 1,
            name: crumb.name,
            item: `${CANONICAL_BASE_URL}${crumbPath === '/' ? '/' : crumbPath}`,
          };
        }),
      });
    }

    const jsonLdPayload = {
      '@context': 'https://schema.org',
      '@graph': graph,
    };

    let scriptEl = document.querySelector(
      'script[type="application/ld+json"][data-page-meta="true"]'
    ) as HTMLScriptElement | null;

    if (!scriptEl) {
      scriptEl = document.createElement('script');
      scriptEl.type = 'application/ld+json';
      scriptEl.setAttribute('data-page-meta', 'true');
      document.head.appendChild(scriptEl);
    }
    scriptEl.textContent = JSON.stringify(jsonLdPayload);

    return () => {
      const existing = document.querySelector(
        'script[type="application/ld+json"][data-page-meta="true"]'
      );
      if (existing) {
        existing.remove();
      }
    };
  }, [
    title,
    description,
    canonicalPath,
    ogTitle,
    ogDescription,
    ogType,
    imageUrl,
    noindex,
    nofollow,
    schemaType,
    breadcrumbsKey,
    structuredDataKey,
  ]);

  return null;
};
