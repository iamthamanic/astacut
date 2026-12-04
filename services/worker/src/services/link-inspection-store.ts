/**
 * In-memory link inspection cache and store factory.
 * Postgres support lives in postgres-link-inspection-store.ts and is loaded
 * lazily so the Cloudflare Worker bundle never pulls in `pg`.
 */
import {
  normalizeCandidateUrl,
  resolveSocialLink,
  type InspectedLinkResult,
} from '@astacut/shared';

export const DEFAULT_LINK_CACHE_TTL_MS = 24 * 60 * 60 * 1000;

export interface LinkInspectionStore {
  get(rawUrl: string): Promise<InspectedLinkResult | null>;
  save(result: InspectedLinkResult): Promise<void>;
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

interface LinkInspectionStoreConfig {
  connectionString?: string;
}

/**
 * Sync factory used by the Worker entry. Always returns the in-memory store so
 * the platform-neutral bundle never statically imports `pg`.
 * For Node/Express with Postgres, use createLinkInspectionStoreAsync.
 */
export function createLinkInspectionStore(
  _config?: LinkInspectionStoreConfig
): LinkInspectionStore {
  return new MemoryLinkInspectionStore();
}

/**
 * Async factory that can attach Postgres when a connection string is present.
 * Dynamically imports the Postgres module so esbuild can tree-shake / omit it
 * from the Worker bundle when this path is unused.
 */
export async function createLinkInspectionStoreAsync(
  config?: LinkInspectionStoreConfig
): Promise<LinkInspectionStore> {
  if (config?.connectionString) {
    const { PostgresLinkInspectionStore } = await import(
      './postgres-link-inspection-store.js'
    );
    return new PostgresLinkInspectionStore(config.connectionString);
  }

  return new MemoryLinkInspectionStore();
}
