import {
  calculateDomainScore,
  enrichResolvedLinkWithMetadata,
  extractDomain,
  extractLinkMetadata,
  normalizeCandidateUrl,
  resolveSocialLink,
  type CheckLinkResponse,
  type InspectedLinkResult,
} from '@astacut/shared';
import {
  DEFAULT_LINK_CACHE_TTL_MS,
  type LinkInspectionStore,
} from './link-inspection-store';

interface DomainTrust {
  trustScore: number;
  reportCount: number;
}

interface InspectLinkOptions {
  domains: Map<string, DomainTrust>;
  fetcher?: typeof fetch;
  store?: LinkInspectionStore;
  cacheTtlMs?: number;
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }

  return 'Link konnte nicht geladen werden';
}

export function buildTrustCheck(
  url: string,
  domains: Map<string, DomainTrust>
): CheckLinkResponse {
  const domain = extractDomain(url);

  if (!domain) {
    throw new Error('Invalid URL');
  }

  const scoring = calculateDomainScore(domain, domains);

  return {
    domain,
    domainScore: scoring.score,
    pageTitle: undefined,
    pageDescription: undefined,
    warning: scoring.score < 30,
    explanation: scoring.reasons.join('. '),
  };
}

export async function inspectLink(
  rawUrl: string,
  options: InspectLinkOptions
): Promise<InspectedLinkResult> {
  const cacheTtlMs = options.cacheTtlMs ?? DEFAULT_LINK_CACHE_TTL_MS;

  if (options.store) {
    const cachedResult = await options.store.get(rawUrl);
    if (cachedResult) {
      return cachedResult;
    }
  }

  const normalizedUrl = normalizeCandidateUrl(rawUrl);
  let finalUrl = normalizedUrl;
  let metadata = null;
  let fetchError: string | null = null;

  if (options.fetcher) {
    try {
      const response = await options.fetcher(normalizedUrl, {
        method: 'GET',
        redirect: 'follow',
        headers: {
          Accept: 'text/html,application/xhtml+xml',
        },
      });

      finalUrl = response.url || normalizedUrl;

      if (response.ok) {
        const contentType = response.headers.get('content-type') || '';

        if (contentType.includes('text/html')) {
          const html = (await response.text()).slice(0, 250_000);
          metadata = extractLinkMetadata(html, finalUrl);
        }
      } else {
        fetchError = `HTTP ${response.status}`;
      }
    } catch (error) {
      fetchError = getErrorMessage(error);
    }
  }

  let resolution = resolveSocialLink(finalUrl);
  resolution = enrichResolvedLinkWithMetadata(resolution, metadata);
  const trustCheck = buildTrustCheck(finalUrl, options.domains);

  if (fetchError) {
    resolution = {
      ...resolution,
      warnings: [...resolution.warnings, 'Metadaten konnten nicht geladen werden'],
    };
  }

  const result: InspectedLinkResult = {
    requestUrl: rawUrl.trim(),
    redirected: finalUrl !== normalizedUrl,
    fetchSucceeded: fetchError === null,
    fetchError,
    fetchedAt: new Date().toISOString(),
    cacheStatus: 'miss',
    cacheExpiresAt: new Date(Date.now() + cacheTtlMs).toISOString(),
    metadata,
    resolution,
    trustCheck: {
      ...trustCheck,
      pageTitle: metadata?.title || undefined,
      pageDescription: metadata?.description || undefined,
    },
  };

  if (options.store) {
    await options.store.save(result);
  }

  return result;
}
