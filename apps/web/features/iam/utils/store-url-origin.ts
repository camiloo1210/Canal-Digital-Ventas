const DEFAULT_PUBLIC_ORIGIN = 'https://canaldigital.com';

const LOCAL_HOST_PATTERN = /^(?:localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\]|::1)(?::\d+)?$/i;

/**
 * Resolves a user-facing storefront origin from request headers without exposing local dev hosts.
 */
export function resolvePublicStoreOrigin(
  host: string | null | undefined,
  protocol: string | null | undefined,
): string {
  const trimmedHost = host?.trim();
  if (!trimmedHost || LOCAL_HOST_PATTERN.test(trimmedHost)) {
    return DEFAULT_PUBLIC_ORIGIN;
  }
  const safeProtocol = protocol === 'http' ? 'http' : 'https';
  return `${safeProtocol}://${trimmedHost}`;
}
