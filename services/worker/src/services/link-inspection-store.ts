import {
  normalizeCandidateUrl,
  resolveSocialLink,
  type InspectedLinkResult,
  type LinkMetadata,
  type ResolveLinkResponse,
} from '@astacut/shared';

export const DEFAULT_LINK_CACHE_TTL_MS = 24 * 60 * 60 * 1000;

export interface LinkInspectionStore {
  get(rawUrl: string): Promise<InspectedLinkResult | null>;
  save(result: InspectedLinkResult): Promise<void>;
}

interface SupabaseStoreConfig {
  supabaseUrl: string;
  supabaseKey: string;
  fetcher: typeof fetch;
}

interface SocialPostRow {
  id: string;
  raw_url: string;
  final_url: string;
  canonical_url: string;
  domain: string;
  platform: ResolveLinkResponse['platform'];
  post_type: ResolveLinkResponse['postType'];
  post_id: string | null;
  account_handle: string | null;
  account_resolved_via: ResolveLinkResponse['accountResolvedVia'];
  is_social_post: boolean;
  metadata_title: string | null;
  metadata_description: string | null;
  metadata_site_name: string | null;
  metadata_author: string | null;
  metadata_image_url: string | null;
  metadata_canonical_url: string | null;
}

interface LinkInspectionRow {
  request_url: string;
  redirected: boolean;
  fetch_succeeded: boolean;
  fetch_error: string | null;
  final_url: string;
  domain: string;
  domain_score: number;
  warning: boolean;
  explanation: string;
  warnings: string[] | null;
  fetched_at: string;
  expires_at: string | null;
}

function cloneResult(result: InspectedLinkResult): InspectedLinkResult {
  return JSON.parse(JSON.stringify(result)) as InspectedLinkResult;
}

function isExpired(expiresAt: string | null): boolean {
  if (!expiresAt) {
    return false;
  }

  return new Date(expiresAt).getTime() <= Date.now();
}

function hydrateCachedResult(result: InspectedLinkResult): InspectedLinkResult {
  return {
    ...cloneResult(result),
    cacheStatus: 'hit',
  };
}

export class MemoryLinkInspectionStore implements LinkInspectionStore {
  private byRequest = new Map<string, InspectedLinkResult>();
  private byCanonical = new Map<string, InspectedLinkResult>();

  async get(rawUrl: string): Promise<InspectedLinkResult | null> {
    const rawCandidate = rawUrl.trim();
    const normalizedCandidate = normalizeCandidateUrl(rawUrl);

    const requestCandidates = [rawCandidate, normalizedCandidate].filter(
      (value, index, values) => value && values.indexOf(value) === index
    );

    for (const candidate of requestCandidates) {
      const entry = this.byRequest.get(candidate);
      if (entry && !isExpired(entry.cacheExpiresAt)) {
        return hydrateCachedResult(entry);
      }
    }

    const resolution = resolveSocialLink(normalizedCandidate);
    const canonicalEntry = this.byCanonical.get(resolution.canonicalUrl);

    if (canonicalEntry && !isExpired(canonicalEntry.cacheExpiresAt)) {
      return hydrateCachedResult(canonicalEntry);
    }

    return null;
  }

  async save(result: InspectedLinkResult): Promise<void> {
    const snapshot = cloneResult({ ...result, cacheStatus: 'miss' });
    this.byRequest.set(snapshot.requestUrl, snapshot);
    this.byRequest.set(normalizeCandidateUrl(snapshot.requestUrl), snapshot);
    this.byCanonical.set(snapshot.resolution.canonicalUrl, snapshot);
  }
}

function mapMetadata(metadata: LinkMetadata | null) {
  return {
    metadata_title: metadata?.title || null,
    metadata_description: metadata?.description || null,
    metadata_site_name: metadata?.siteName || null,
    metadata_author: metadata?.author || null,
    metadata_image_url: metadata?.imageUrl || null,
    metadata_canonical_url: metadata?.canonicalUrl || null,
  };
}

function buildMetadata(row: SocialPostRow): LinkMetadata | null {
  if (
    !row.metadata_title &&
    !row.metadata_description &&
    !row.metadata_site_name &&
    !row.metadata_author &&
    !row.metadata_image_url &&
    !row.metadata_canonical_url
  ) {
    return null;
  }

  return {
    title: row.metadata_title,
    description: row.metadata_description,
    siteName: row.metadata_site_name,
    author: row.metadata_author,
    imageUrl: row.metadata_image_url,
    canonicalUrl: row.metadata_canonical_url,
  };
}

function composeResult(
  inspectionRow: LinkInspectionRow,
  socialPostRow: SocialPostRow
): InspectedLinkResult {
  return {
    requestUrl: inspectionRow.request_url,
    redirected: inspectionRow.redirected,
    fetchSucceeded: inspectionRow.fetch_succeeded,
    fetchError: inspectionRow.fetch_error,
    fetchedAt: inspectionRow.fetched_at,
    cacheStatus: 'hit',
    cacheExpiresAt: inspectionRow.expires_at,
    metadata: buildMetadata(socialPostRow),
    resolution: {
      rawUrl: socialPostRow.raw_url,
      finalUrl: socialPostRow.final_url,
      canonicalUrl: socialPostRow.canonical_url,
      domain: socialPostRow.domain,
      platform: socialPostRow.platform,
      postType: socialPostRow.post_type,
      postId: socialPostRow.post_id,
      accountHandle: socialPostRow.account_handle,
      accountResolvedVia: socialPostRow.account_resolved_via,
      isSocialPost: socialPostRow.is_social_post,
      warnings: inspectionRow.warnings || [],
    },
    trustCheck: {
      domain: inspectionRow.domain,
      domainScore: inspectionRow.domain_score,
      pageTitle: socialPostRow.metadata_title || undefined,
      pageDescription: socialPostRow.metadata_description || undefined,
      warning: inspectionRow.warning,
      explanation: inspectionRow.explanation,
    },
  };
}

class SupabaseRestLinkInspectionStore implements LinkInspectionStore {
  private readonly restBaseUrl: string;
  private readonly supabaseKey: string;
  private readonly fetcher: typeof fetch;

  constructor(config: SupabaseStoreConfig) {
    this.restBaseUrl = `${config.supabaseUrl.replace(/\/+$/, '')}/rest/v1`;
    this.supabaseKey = config.supabaseKey;
    this.fetcher = config.fetcher;
  }

  async get(rawUrl: string): Promise<InspectedLinkResult | null> {
    const requestUrls = [rawUrl.trim(), normalizeCandidateUrl(rawUrl)].filter(
      (value, index, values) => value && values.indexOf(value) === index
    );

    for (const requestUrl of requestUrls) {
      const inspectionRow = await this.fetchLatestInspectionByRequestUrl(requestUrl);
      if (!inspectionRow) {
        continue;
      }

      const socialPostRow = await this.fetchSocialPostByFinalUrl(inspectionRow.final_url);
      if (socialPostRow) {
        return composeResult(inspectionRow, socialPostRow);
      }
    }

    const resolution = resolveSocialLink(rawUrl);
    const socialPostRow = await this.fetchSocialPostByCanonicalUrl(resolution.canonicalUrl);

    if (!socialPostRow) {
      return null;
    }

    const inspectionRow = await this.fetchLatestInspectionBySocialPostId(socialPostRow.id);
    return inspectionRow ? composeResult(inspectionRow, socialPostRow) : null;
  }

  async save(result: InspectedLinkResult): Promise<void> {
    const socialPostPayload = {
      id: crypto.randomUUID(),
      raw_url: result.resolution.rawUrl,
      final_url: result.resolution.finalUrl,
      canonical_url: result.resolution.canonicalUrl,
      domain: result.resolution.domain,
      platform: result.resolution.platform,
      post_type: result.resolution.postType,
      post_id: result.resolution.postId,
      account_handle: result.resolution.accountHandle,
      account_resolved_via: result.resolution.accountResolvedVia,
      is_social_post: result.resolution.isSocialPost,
      ...mapMetadata(result.metadata),
    };

    const socialPostRows = await this.request<SocialPostRow[]>(
      `/social_posts?on_conflict=canonical_url&select=*`,
      {
        method: 'POST',
        headers: this.createHeaders('resolution=merge-duplicates,return=representation'),
        body: JSON.stringify(socialPostPayload),
      }
    );

    const socialPostId =
      socialPostRows[0]?.id ||
      (await this.fetchSocialPostByCanonicalUrl(result.resolution.canonicalUrl))?.id;

    if (!socialPostId) {
      return;
    }

    await this.request(
      '/link_inspections',
      {
        method: 'POST',
        headers: this.createHeaders('return=minimal'),
        body: JSON.stringify({
          id: crypto.randomUUID(),
          social_post_id: socialPostId,
          request_url: result.requestUrl,
          final_url: result.resolution.finalUrl,
          redirected: result.redirected,
          fetch_succeeded: result.fetchSucceeded,
          fetch_error: result.fetchError,
          domain: result.trustCheck.domain,
          domain_score: result.trustCheck.domainScore,
          warning: result.trustCheck.warning,
          explanation: result.trustCheck.explanation,
          warnings: result.resolution.warnings,
          fetched_at: result.fetchedAt,
          expires_at: result.cacheExpiresAt,
        }),
      }
    );
  }

  private createHeaders(prefer?: string): HeadersInit {
    return {
      apikey: this.supabaseKey,
      Authorization: `Bearer ${this.supabaseKey}`,
      'Content-Type': 'application/json',
      ...(prefer ? { Prefer: prefer } : {}),
    };
  }

  private async request<T = unknown>(path: string, init: RequestInit): Promise<T> {
    const response = await this.fetcher(`${this.restBaseUrl}${path}`, init);

    if (!response.ok) {
      throw new Error(`Supabase REST ${response.status}`);
    }

    if (response.status === 204) {
      return undefined as T;
    }

    return response.json() as Promise<T>;
  }

  private async fetchLatestInspectionByRequestUrl(requestUrl: string): Promise<LinkInspectionRow | null> {
    const query = new URLSearchParams({
      select: '*',
      request_url: `eq.${requestUrl}`,
      expires_at: `gt.${new Date().toISOString()}`,
      order: 'fetched_at.desc',
      limit: '1',
    });

    const rows = await this.request<LinkInspectionRow[]>(
      `/link_inspections?${query.toString()}`,
      {
        method: 'GET',
        headers: this.createHeaders(),
      }
    );

    return rows[0] || null;
  }

  private async fetchLatestInspectionBySocialPostId(socialPostId: string): Promise<LinkInspectionRow | null> {
    const query = new URLSearchParams({
      select: '*',
      social_post_id: `eq.${socialPostId}`,
      expires_at: `gt.${new Date().toISOString()}`,
      order: 'fetched_at.desc',
      limit: '1',
    });

    const rows = await this.request<LinkInspectionRow[]>(
      `/link_inspections?${query.toString()}`,
      {
        method: 'GET',
        headers: this.createHeaders(),
      }
    );

    return rows[0] || null;
  }

  private async fetchSocialPostByCanonicalUrl(canonicalUrl: string): Promise<SocialPostRow | null> {
    const query = new URLSearchParams({
      select: '*',
      canonical_url: `eq.${canonicalUrl}`,
      limit: '1',
    });

    const rows = await this.request<SocialPostRow[]>(
      `/social_posts?${query.toString()}`,
      {
        method: 'GET',
        headers: this.createHeaders(),
      }
    );

    return rows[0] || null;
  }

  private async fetchSocialPostByFinalUrl(finalUrl: string): Promise<SocialPostRow | null> {
    const query = new URLSearchParams({
      select: '*',
      final_url: `eq.${finalUrl}`,
      limit: '1',
    });

    const rows = await this.request<SocialPostRow[]>(
      `/social_posts?${query.toString()}`,
      {
        method: 'GET',
        headers: this.createHeaders(),
      }
    );

    return rows[0] || null;
  }
}

export function createLinkInspectionStore(config?: Partial<SupabaseStoreConfig>): LinkInspectionStore {
  if (config?.supabaseUrl && config.supabaseKey && config.fetcher) {
    return new SupabaseRestLinkInspectionStore({
      supabaseUrl: config.supabaseUrl,
      supabaseKey: config.supabaseKey,
      fetcher: config.fetcher,
    });
  }

  return new MemoryLinkInspectionStore();
}
