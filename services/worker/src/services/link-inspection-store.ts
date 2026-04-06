import { Client } from 'pg';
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

interface PostgresStoreConfig {
  connectionString: string;
}

interface JoinedInspectionRow {
  request_url: string;
  redirected: boolean;
  fetch_succeeded: boolean;
  fetch_error: string | null;
  domain_score: number;
  warning: boolean;
  explanation: string;
  warnings: unknown;
  fetched_at: string;
  expires_at: string | null;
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

function buildMetadata(row: JoinedInspectionRow): LinkMetadata | null {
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

function normalizeWarnings(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.filter((entry): entry is string => typeof entry === 'string');
  }

  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value) as unknown;
      return Array.isArray(parsed)
        ? parsed.filter((entry): entry is string => typeof entry === 'string')
        : [];
    } catch {
      return [];
    }
  }

  return [];
}

function composeResult(row: JoinedInspectionRow): InspectedLinkResult {
  return {
    requestUrl: row.request_url,
    redirected: row.redirected,
    fetchSucceeded: row.fetch_succeeded,
    fetchError: row.fetch_error,
    fetchedAt: row.fetched_at,
    cacheStatus: 'hit',
    cacheExpiresAt: row.expires_at,
    metadata: buildMetadata(row),
    resolution: {
      rawUrl: row.raw_url,
      finalUrl: row.final_url,
      canonicalUrl: row.canonical_url,
      domain: row.domain,
      platform: row.platform,
      postType: row.post_type,
      postId: row.post_id,
      accountHandle: row.account_handle,
      accountResolvedVia: row.account_resolved_via,
      isSocialPost: row.is_social_post,
      warnings: normalizeWarnings(row.warnings),
    },
    trustCheck: {
      domain: row.domain,
      domainScore: row.domain_score,
      pageTitle: row.metadata_title || undefined,
      pageDescription: row.metadata_description || undefined,
      warning: row.warning,
      explanation: row.explanation,
    },
  };
}

async function withClient<T>(
  connectionString: string,
  operation: (client: Client) => Promise<T>
): Promise<T> {
  const client = new Client({ connectionString });
  await client.connect();

  try {
    return await operation(client);
  } finally {
    try {
      await client.end();
    } catch {
      // Ignore close errors during cleanup.
    }
  }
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

    const canonicalCandidate = resolveSocialLink(normalizedCandidate).canonicalUrl;
    const canonicalEntry = this.byCanonical.get(canonicalCandidate);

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

class PostgresLinkInspectionStore implements LinkInspectionStore {
  constructor(private readonly connectionString: string) {}

  async get(rawUrl: string): Promise<InspectedLinkResult | null> {
    const rawCandidate = rawUrl.trim();
    const normalizedCandidate = normalizeCandidateUrl(rawUrl);

    return withClient(this.connectionString, async (client) => {
      const requestCandidates = [rawCandidate, normalizedCandidate].filter(
        (value, index, values) => value && values.indexOf(value) === index
      );

      for (const candidate of requestCandidates) {
        const requestMatch = await client.query<JoinedInspectionRow>(
          `
            SELECT
              li.request_url,
              li.redirected,
              li.fetch_succeeded,
              li.fetch_error,
              li.domain_score,
              li.warning,
              li.explanation,
              li.warnings,
              li.fetched_at::text AS fetched_at,
              li.expires_at::text AS expires_at,
              sp.raw_url,
              sp.final_url,
              sp.canonical_url,
              sp.domain,
              sp.platform,
              sp.post_type,
              sp.post_id,
              sp.account_handle,
              sp.account_resolved_via,
              sp.is_social_post,
              sp.metadata_title,
              sp.metadata_description,
              sp.metadata_site_name,
              sp.metadata_author,
              sp.metadata_image_url,
              sp.metadata_canonical_url
            FROM link_inspections li
            INNER JOIN social_posts sp ON sp.id = li.social_post_id
            WHERE li.request_url = $1
              AND (li.expires_at IS NULL OR li.expires_at > NOW())
            ORDER BY li.fetched_at DESC
            LIMIT 1
          `,
          [candidate]
        );

        if (requestMatch.rows[0]) {
          return composeResult(requestMatch.rows[0]);
        }
      }

      const canonicalCandidate = resolveSocialLink(normalizedCandidate).canonicalUrl;
      const canonicalMatch = await client.query<JoinedInspectionRow>(
        `
          SELECT
            li.request_url,
            li.redirected,
            li.fetch_succeeded,
            li.fetch_error,
            li.domain_score,
            li.warning,
            li.explanation,
            li.warnings,
            li.fetched_at::text AS fetched_at,
            li.expires_at::text AS expires_at,
            sp.raw_url,
            sp.final_url,
            sp.canonical_url,
            sp.domain,
            sp.platform,
            sp.post_type,
            sp.post_id,
            sp.account_handle,
            sp.account_resolved_via,
            sp.is_social_post,
            sp.metadata_title,
            sp.metadata_description,
            sp.metadata_site_name,
            sp.metadata_author,
            sp.metadata_image_url,
            sp.metadata_canonical_url
          FROM social_posts sp
          INNER JOIN link_inspections li ON li.social_post_id = sp.id
          WHERE sp.canonical_url = $1
            AND (li.expires_at IS NULL OR li.expires_at > NOW())
          ORDER BY li.fetched_at DESC
          LIMIT 1
        `,
        [canonicalCandidate]
      );

      return canonicalMatch.rows[0] ? composeResult(canonicalMatch.rows[0]) : null;
    });
  }

  async save(result: InspectedLinkResult): Promise<void> {
    await withClient(this.connectionString, async (client) => {
      const socialPostResult = await client.query<{ id: string }>(
        `
          INSERT INTO social_posts (
            raw_url,
            final_url,
            canonical_url,
            domain,
            platform,
            post_type,
            post_id,
            account_handle,
            account_resolved_via,
            is_social_post,
            metadata_title,
            metadata_description,
            metadata_site_name,
            metadata_author,
            metadata_image_url,
            metadata_canonical_url
          ) VALUES (
            $1, $2, $3, $4, $5, $6, $7, $8, $9, $10,
            $11, $12, $13, $14, $15, $16
          )
          ON CONFLICT (canonical_url) DO UPDATE SET
            raw_url = EXCLUDED.raw_url,
            final_url = EXCLUDED.final_url,
            domain = EXCLUDED.domain,
            platform = EXCLUDED.platform,
            post_type = EXCLUDED.post_type,
            post_id = EXCLUDED.post_id,
            account_handle = EXCLUDED.account_handle,
            account_resolved_via = EXCLUDED.account_resolved_via,
            is_social_post = EXCLUDED.is_social_post,
            metadata_title = EXCLUDED.metadata_title,
            metadata_description = EXCLUDED.metadata_description,
            metadata_site_name = EXCLUDED.metadata_site_name,
            metadata_author = EXCLUDED.metadata_author,
            metadata_image_url = EXCLUDED.metadata_image_url,
            metadata_canonical_url = EXCLUDED.metadata_canonical_url
          RETURNING id
        `,
        [
          result.resolution.rawUrl,
          result.resolution.finalUrl,
          result.resolution.canonicalUrl,
          result.resolution.domain,
          result.resolution.platform,
          result.resolution.postType,
          result.resolution.postId,
          result.resolution.accountHandle,
          result.resolution.accountResolvedVia,
          result.resolution.isSocialPost,
          result.metadata?.title || null,
          result.metadata?.description || null,
          result.metadata?.siteName || null,
          result.metadata?.author || null,
          result.metadata?.imageUrl || null,
          result.metadata?.canonicalUrl || null,
        ]
      );

      const socialPostId = socialPostResult.rows[0]?.id;
      if (!socialPostId) {
        return;
      }

      await client.query(
        `
          INSERT INTO link_inspections (
            social_post_id,
            request_url,
            final_url,
            redirected,
            fetch_succeeded,
            fetch_error,
            domain,
            domain_score,
            warning,
            explanation,
            warnings,
            fetched_at,
            expires_at
          ) VALUES (
            $1, $2, $3, $4, $5, $6, $7, $8, $9, $10,
            $11::jsonb, $12::timestamptz, $13::timestamptz
          )
        `,
        [
          socialPostId,
          result.requestUrl,
          result.resolution.finalUrl,
          result.redirected,
          result.fetchSucceeded,
          result.fetchError,
          result.trustCheck.domain,
          result.trustCheck.domainScore,
          result.trustCheck.warning,
          result.trustCheck.explanation,
          JSON.stringify(result.resolution.warnings),
          result.fetchedAt,
          result.cacheExpiresAt,
        ]
      );
    });
  }
}

interface LinkInspectionStoreConfig {
  connectionString?: string;
}

export function createLinkInspectionStore(
  config?: LinkInspectionStoreConfig
): LinkInspectionStore {
  if (config?.connectionString) {
    return new PostgresLinkInspectionStore(config.connectionString);
  }

  return new MemoryLinkInspectionStore();
}
