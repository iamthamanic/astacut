import type {
  LinkMetadata,
  AccountResolvedVia,
  ResolveLinkResponse,
  SocialPlatform,
  SocialPostType,
} from '../types';

interface PlatformResolution {
  platform: SocialPlatform;
  postType: SocialPostType;
  postId: string | null;
  accountHandle: string | null;
  accountResolvedVia: AccountResolvedVia;
  canonicalUrl: string;
  warnings: string[];
}

interface PlatformResolver {
  platform: SocialPlatform;
  supports: (url: URL) => boolean;
  resolve: (url: URL) => PlatformResolution;
}

const platformHosts: Record<Exclude<SocialPlatform, 'unknown'>, string[]> = {
  instagram: ['instagram.com'],
  tiktok: ['tiktok.com', 'vm.tiktok.com', 'vt.tiktok.com'],
  x: ['x.com', 'twitter.com'],
  youtube: ['youtube.com', 'youtu.be'],
  facebook: ['facebook.com', 'fb.watch'],
};

function ensureUrl(rawUrl: string): URL {
  const candidate = rawUrl.trim();

  if (!candidate) {
    throw new Error('URL required');
  }

  const normalized = /^[a-z][a-z0-9+.-]*:\/\//i.test(candidate)
    ? candidate
    : `https://${candidate}`;

  const parsed = new URL(normalized);
  parsed.hash = '';

  return parsed;
}

function decodeHtmlValue(value: string): string {
  return value
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .trim();
}

function normalizeHostname(hostname: string): string {
  return hostname
    .toLowerCase()
    .replace(/^www\./, '')
    .replace(/^m\./, '');
}

function getPathSegments(url: URL): string[] {
  return url.pathname.split('/').filter(Boolean);
}

function cleanHandle(value?: string): string | null {
  if (!value) {
    return null;
  }

  const handle = decodeURIComponent(value).replace(/^@/, '').trim();
  return handle.length > 0 ? handle : null;
}

function cleanDisplayName(value?: string | null): string | null {
  if (!value) {
    return null;
  }

  const cleaned = decodeHtmlValue(value)
    .replace(/\s+/g, ' ')
    .replace(/^by\s+/i, '')
    .trim();

  if (!cleaned || cleaned.length > 80) {
    return null;
  }

  return cleaned;
}

function parseTagAttributes(tag: string): Record<string, string> {
  const attributes: Record<string, string> = {};
  const attributeRegex = /([^\s=/>]+)\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+))/g;

  for (const match of tag.matchAll(attributeRegex)) {
    const key = match[1]?.toLowerCase();
    const value = match[3] ?? match[4] ?? match[5] ?? '';

    if (key) {
      attributes[key] = decodeHtmlValue(value);
    }
  }

  return attributes;
}

function resolveMetadataUrl(value: string | null, baseUrl?: string): string | null {
  if (!value) {
    return null;
  }

  try {
    return new URL(value, baseUrl).toString();
  } catch {
    return value;
  }
}

function extractFirstMatch(value: string | null | undefined, patterns: RegExp[]): string | null {
  if (!value) {
    return null;
  }

  for (const pattern of patterns) {
    const match = value.match(pattern);
    const candidate = cleanHandle(match?.[1]);
    if (candidate) {
      return candidate;
    }
  }

  return null;
}

function deriveAccountHandleFromMetadata(
  metadata: LinkMetadata,
  platform: SocialPlatform
): string | null {
  const candidates = [metadata.author, metadata.title, metadata.description];

  if (platform === 'instagram' || platform === 'tiktok' || platform === 'x') {
    return candidates.reduce<string | null>((match, candidate) => {
      if (match) {
        return match;
      }

      return extractFirstMatch(candidate, [
        /@([a-z0-9._]{2,30})/i,
        /\(([a-z0-9._]{2,30})\)/i,
      ]);
    }, null);
  }

  if (platform === 'youtube' || platform === 'facebook') {
    return cleanDisplayName(metadata.author);
  }

  return null;
}

function buildCanonicalUrl(
  hostname: string,
  pathname: string,
  searchParams?: Record<string, string>
): string {
  const canonical = new URL(`https://${hostname}`);
  canonical.pathname = pathname;

  if (searchParams) {
    for (const [key, value] of Object.entries(searchParams)) {
      canonical.searchParams.set(key, value);
    }
  }

  return canonical.toString();
}

function createUnknownResolution(url: URL, warnings: string[] = []): PlatformResolution {
  const hostname = normalizeHostname(url.hostname);
  return {
    platform: 'unknown',
    postType: 'unknown',
    postId: null,
    accountHandle: null,
    accountResolvedVia: null,
    canonicalUrl: buildCanonicalUrl(hostname, url.pathname || '/', Object.fromEntries(url.searchParams.entries())),
    warnings,
  };
}

const instagramResolver: PlatformResolver = {
  platform: 'instagram',
  supports: (url) => platformHosts.instagram.includes(normalizeHostname(url.hostname)),
  resolve: (url) => {
    const segments = getPathSegments(url);
    const [prefix, id] = segments;

    if (prefix === 'p' && id) {
      return {
        platform: 'instagram',
        postType: 'post',
        postId: id,
        accountHandle: null,
        accountResolvedVia: null,
        canonicalUrl: buildCanonicalUrl('instagram.com', `/p/${id}/`),
        warnings: [],
      };
    }

    if ((prefix === 'reel' || prefix === 'reels' || prefix === 'tv') && id) {
      return {
        platform: 'instagram',
        postType: 'reel',
        postId: id,
        accountHandle: null,
        accountResolvedVia: null,
        canonicalUrl: buildCanonicalUrl('instagram.com', `/${prefix}/${id}/`),
        warnings: [],
      };
    }

    return {
      ...createUnknownResolution(url, ['Instagram URL erkannt, aber kein Post-Muster gefunden']),
      platform: 'instagram',
    };
  },
};

const tiktokResolver: PlatformResolver = {
  platform: 'tiktok',
  supports: (url) => platformHosts.tiktok.includes(normalizeHostname(url.hostname)),
  resolve: (url) => {
    const hostname = normalizeHostname(url.hostname);
    const segments = getPathSegments(url);
    const [accountSegment, maybeVideo, id] = segments;

    if (accountSegment?.startsWith('@') && maybeVideo === 'video' && id) {
      const accountHandle = cleanHandle(accountSegment);
      return {
        platform: 'tiktok',
        postType: 'video',
        postId: id,
        accountHandle,
        accountResolvedVia: accountHandle ? 'url' : null,
        canonicalUrl: buildCanonicalUrl('tiktok.com', `/${accountSegment}/video/${id}`),
        warnings: [],
      };
    }

    const isShortLink = hostname === 'vm.tiktok.com' || hostname === 'vt.tiktok.com' || segments[0] === 't';

    return {
      ...createUnknownResolution(
        url,
        isShortLink
          ? ['TikTok-Kurzlink erkannt. Redirect-Aufloesung fehlt noch']
          : ['TikTok URL erkannt, aber kein Video-Muster gefunden']
      ),
      platform: 'tiktok',
    };
  },
};

const xResolver: PlatformResolver = {
  platform: 'x',
  supports: (url) => platformHosts.x.includes(normalizeHostname(url.hostname)),
  resolve: (url) => {
    const segments = getPathSegments(url);
    const [accountSegment, maybeStatus, id] = segments;

    if (accountSegment && maybeStatus === 'status' && id) {
      const accountHandle = cleanHandle(accountSegment);
      return {
        platform: 'x',
        postType: 'status',
        postId: id,
        accountHandle,
        accountResolvedVia: accountHandle ? 'url' : null,
        canonicalUrl: buildCanonicalUrl('x.com', `/${accountSegment}/status/${id}`),
        warnings: [],
      };
    }

    return {
      ...createUnknownResolution(url, ['X/Twitter URL erkannt, aber kein Status-Muster gefunden']),
      platform: 'x',
    };
  },
};

const youtubeResolver: PlatformResolver = {
  platform: 'youtube',
  supports: (url) => platformHosts.youtube.includes(normalizeHostname(url.hostname)),
  resolve: (url) => {
    const hostname = normalizeHostname(url.hostname);
    const segments = getPathSegments(url);

    if (hostname === 'youtu.be' && segments[0]) {
      const id = segments[0];
      return {
        platform: 'youtube',
        postType: 'watch',
        postId: id,
        accountHandle: null,
        accountResolvedVia: null,
        canonicalUrl: buildCanonicalUrl('youtube.com', '/watch', { v: id }),
        warnings: [],
      };
    }

    if (segments[0] === 'watch') {
      const id = url.searchParams.get('v');
      if (id) {
        return {
          platform: 'youtube',
          postType: 'watch',
          postId: id,
          accountHandle: null,
          accountResolvedVia: null,
          canonicalUrl: buildCanonicalUrl('youtube.com', '/watch', { v: id }),
          warnings: [],
        };
      }
    }

    if (segments[0] === 'shorts' && segments[1]) {
      const id = segments[1];
      return {
        platform: 'youtube',
        postType: 'short',
        postId: id,
        accountHandle: null,
        accountResolvedVia: null,
        canonicalUrl: buildCanonicalUrl('youtube.com', `/shorts/${id}`),
        warnings: [],
      };
    }

    return {
      ...createUnknownResolution(url, ['YouTube URL erkannt, aber kein Video-Muster gefunden']),
      platform: 'youtube',
    };
  },
};

const facebookResolver: PlatformResolver = {
  platform: 'facebook',
  supports: (url) => platformHosts.facebook.includes(normalizeHostname(url.hostname)),
  resolve: (url) => {
    const hostname = normalizeHostname(url.hostname);
    const segments = getPathSegments(url);

    if (hostname === 'fb.watch' && segments[0]) {
      return {
        platform: 'facebook',
        postType: 'watch',
        postId: segments[0],
        accountHandle: null,
        accountResolvedVia: null,
        canonicalUrl: buildCanonicalUrl('fb.watch', `/${segments[0]}/`),
        warnings: ['Facebook-Kurzlink erkannt. Account muss spaeter aus Metadaten kommen'],
      };
    }

    if (segments[0] === 'watch') {
      const id = url.searchParams.get('v');
      if (id) {
        return {
          platform: 'facebook',
          postType: 'watch',
          postId: id,
          accountHandle: null,
          accountResolvedVia: null,
          canonicalUrl: buildCanonicalUrl('facebook.com', '/watch', { v: id }),
          warnings: [],
        };
      }
    }

    if ((segments[0] === 'reel' || segments[0] === 'reels') && segments[1]) {
      const id = segments[1];
      return {
        platform: 'facebook',
        postType: 'reel',
        postId: id,
        accountHandle: null,
        accountResolvedVia: null,
        canonicalUrl: buildCanonicalUrl('facebook.com', `/${segments[0]}/${id}`),
        warnings: [],
      };
    }

    if (segments.length >= 3 && segments[1] === 'posts') {
      const accountHandle = cleanHandle(segments[0]);
      const id = segments[2];
      return {
        platform: 'facebook',
        postType: 'post',
        postId: id,
        accountHandle,
        accountResolvedVia: accountHandle ? 'url' : null,
        canonicalUrl: buildCanonicalUrl('facebook.com', `/${segments[0]}/posts/${id}`),
        warnings: [],
      };
    }

    return {
      ...createUnknownResolution(url, ['Facebook URL erkannt, aber kein belastbares Post-Muster gefunden']),
      platform: 'facebook',
    };
  },
};

const resolvers: PlatformResolver[] = [
  instagramResolver,
  tiktokResolver,
  xResolver,
  youtubeResolver,
  facebookResolver,
];

const platformLabels: Record<SocialPlatform, string> = {
  instagram: 'Instagram',
  tiktok: 'TikTok',
  x: 'X',
  youtube: 'YouTube',
  facebook: 'Facebook',
  unknown: 'Unbekannt',
};

const postTypeLabels: Record<SocialPostType, string> = {
  post: 'Post',
  reel: 'Reel',
  video: 'Video',
  status: 'Status',
  watch: 'Watch',
  short: 'Short',
  unknown: 'Unbekannt',
};

export function resolveSocialLink(rawUrl: string): ResolveLinkResponse {
  const url = ensureUrl(rawUrl);
  const normalizedDomain = normalizeHostname(url.hostname);
  const resolver = resolvers.find((candidate) => candidate.supports(url));
  const resolution = resolver ? resolver.resolve(url) : createUnknownResolution(url);

  return {
    rawUrl: rawUrl.trim(),
    finalUrl: buildCanonicalUrl(normalizedDomain, url.pathname || '/', Object.fromEntries(url.searchParams.entries())),
    canonicalUrl: resolution.canonicalUrl,
    domain: normalizedDomain,
    platform: resolution.platform,
    postType: resolution.postType,
    postId: resolution.postId,
    accountHandle: resolution.accountHandle,
    accountResolvedVia: resolution.accountResolvedVia,
    isSocialPost:
      resolution.platform !== 'unknown' &&
      resolution.postType !== 'unknown' &&
      resolution.postId !== null,
    warnings: resolution.warnings,
  };
}

export function normalizeCandidateUrl(rawUrl: string): string {
  return ensureUrl(rawUrl).toString();
}

export function extractLinkMetadata(html: string, baseUrl?: string): LinkMetadata | null {
  if (!html.trim()) {
    return null;
  }

  const metaMap = new Map<string, string>();
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const canonicalMatch = html.match(/<link[^>]+rel=["']canonical["'][^>]*href=["']([^"']+)["'][^>]*>/i);

  for (const tag of html.match(/<meta\s+[^>]*>/gi) ?? []) {
    const attributes = parseTagAttributes(tag);
    const key = (attributes.property || attributes.name || attributes.itemprop || '').toLowerCase();
    const content = attributes.content;

    if (key && content) {
      metaMap.set(key, content);
    }
  }

  const title =
    metaMap.get('og:title') ||
    metaMap.get('twitter:title') ||
    (titleMatch ? decodeHtmlValue(titleMatch[1] || '') : null) ||
    null;

  const description =
    metaMap.get('og:description') ||
    metaMap.get('twitter:description') ||
    metaMap.get('description') ||
    null;

  const metadata: LinkMetadata = {
    title,
    description,
    siteName: metaMap.get('og:site_name') || null,
    author:
      metaMap.get('author') ||
      metaMap.get('article:author') ||
      metaMap.get('profile:username') ||
      null,
    imageUrl: resolveMetadataUrl(
      metaMap.get('og:image') || metaMap.get('twitter:image') || null,
      baseUrl
    ),
    canonicalUrl: resolveMetadataUrl(
      canonicalMatch?.[1] || metaMap.get('og:url') || null,
      baseUrl
    ),
  };

  if (
    !metadata.title &&
    !metadata.description &&
    !metadata.siteName &&
    !metadata.author &&
    !metadata.imageUrl &&
    !metadata.canonicalUrl
  ) {
    return null;
  }

  return metadata;
}

export function enrichResolvedLinkWithMetadata(
  resolution: ResolveLinkResponse,
  metadata: LinkMetadata | null
): ResolveLinkResponse {
  if (!metadata) {
    return resolution;
  }

  let nextResolution = { ...resolution };

  if (!nextResolution.accountHandle) {
    const derivedAccountHandle = deriveAccountHandleFromMetadata(metadata, nextResolution.platform);

    if (derivedAccountHandle) {
      nextResolution = {
        ...nextResolution,
        accountHandle: derivedAccountHandle,
        accountResolvedVia: 'metadata',
      };
    }
  }

  if (metadata.canonicalUrl) {
    try {
      const canonicalResolution = resolveSocialLink(metadata.canonicalUrl);

      if (
        canonicalResolution.platform === nextResolution.platform &&
        canonicalResolution.postType !== 'unknown' &&
        canonicalResolution.postId
      ) {
        nextResolution = {
          ...nextResolution,
          finalUrl: canonicalResolution.finalUrl,
          canonicalUrl: canonicalResolution.canonicalUrl,
          postType: canonicalResolution.postType,
          postId: canonicalResolution.postId,
          accountHandle: nextResolution.accountHandle || canonicalResolution.accountHandle,
          accountResolvedVia:
            nextResolution.accountResolvedVia ||
            canonicalResolution.accountResolvedVia,
          isSocialPost: canonicalResolution.isSocialPost,
        };
      }
    } catch {
      // Ignore broken canonical metadata and keep the parsed URL result.
    }
  }

  return nextResolution;
}

export function detectSocialPlatform(rawUrl: string): SocialPlatform {
  return resolveSocialLink(rawUrl).platform;
}

export function getSocialPlatformLabel(platform: SocialPlatform): string {
  return platformLabels[platform];
}

export function getSocialPostTypeLabel(postType: SocialPostType): string {
  return postTypeLabels[postType];
}
