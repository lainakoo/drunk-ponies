export const clerkPublishableKey: string | undefined =
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY ||
  import.meta.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ||
  undefined;

function decodeClerkProductionDomain(publishableKey?: string): string | null {
  if (!publishableKey || !publishableKey.startsWith('pk_live_')) {
    return null;
  }

  try {
    const encoded = publishableKey
      .slice('pk_live_'.length)
      .replace(/-/g, '+')
      .replace(/_/g, '/');
    const padded = encoded.padEnd(Math.ceil(encoded.length / 4) * 4, '=');
    const decoded = atob(padded).replace(/\$$/, '').trim().toLowerCase();
    if (!decoded) {
      return null;
    }
    return decoded.startsWith('clerk.') ? decoded.slice('clerk.'.length) : decoded;
  } catch {
    return null;
  }
}

function isClerkOriginAuthorized(publishableKey?: string, productionDomain?: string | null): boolean {
  if (!publishableKey) {
    return false;
  }

  if (!publishableKey.startsWith('pk_live_')) {
    return true;
  }

  if (typeof window === 'undefined') {
    return false;
  }

  const hostname = window.location.hostname.toLowerCase();

  if (productionDomain) {
    return hostname === productionDomain || hostname.endsWith(`.${productionDomain}`);
  }

  return (
    hostname !== 'localhost' &&
    hostname !== '127.0.0.1' &&
    !hostname.endsWith('.run.app')
  );
}

export const clerkProductionDomain: string | null = decodeClerkProductionDomain(clerkPublishableKey);

export const hasClerkPublishableKey = Boolean(clerkPublishableKey);

const originAuthorized = isClerkOriginAuthorized(clerkPublishableKey, clerkProductionDomain);

export const isClerkDomainMismatch = hasClerkPublishableKey && !originAuthorized;

export const isClerkConfigured = hasClerkPublishableKey && originAuthorized;

