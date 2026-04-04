// Core Types for Astacut

export interface Source {
  id: string;
  name: string;
  url: string | null;
  reliabilityScore: number;
  publishedAt: string | null;
}

export interface Claim {
  id: string;
  textContent: string;
  category: string | null;
  verifiedStatus: 'true' | 'false' | 'unknown' | 'misleading';
  confidenceScore: number;
  firstSeenAt: string;
  updatedAt: string;
  sources: Source[];
}

export interface CheckTextRequest {
  text: string;
  language?: string;
}

export interface CheckTextResponse {
  claimId: string;
  score: number;
  status: 'verified' | 'false' | 'unknown' | 'misleading';
  explanation: string;
  sources: Source[];
  similarClaims: Claim[];
}

export interface CheckImageRequest {
  imageUrl?: string;
  imageBase64?: string;
}

export interface CheckImageResponse {
  imageId: string;
  score: number;
  status: 'known_fake' | 'known_real' | 'unknown' | 'modified';
  explanation: string;
  originalContext?: string;
  firstSeen?: string;
  sources: Source[];
}

export interface CheckLinkRequest {
  url: string;
}

export interface CheckLinkResponse {
  domain: string;
  domainScore: number;
  pageTitle?: string;
  pageDescription?: string;
  warning: boolean;
  explanation: string;
}

export interface ResolveLinkRequest {
  url: string;
}

export interface InspectLinkRequest {
  url: string;
}

export type SocialPlatform =
  | 'instagram'
  | 'tiktok'
  | 'x'
  | 'youtube'
  | 'facebook'
  | 'unknown';

export type SocialPostType =
  | 'post'
  | 'reel'
  | 'video'
  | 'status'
  | 'watch'
  | 'short'
  | 'unknown';

export type AccountResolvedVia = 'url' | 'metadata' | null;

export interface ResolveLinkResponse {
  rawUrl: string;
  finalUrl: string;
  canonicalUrl: string;
  domain: string;
  platform: SocialPlatform;
  postType: SocialPostType;
  postId: string | null;
  accountHandle: string | null;
  accountResolvedVia: AccountResolvedVia;
  isSocialPost: boolean;
  warnings: string[];
}

export interface LinkMetadata {
  title: string | null;
  description: string | null;
  siteName: string | null;
  author: string | null;
  imageUrl: string | null;
  canonicalUrl: string | null;
}

export type LinkInspectionCacheStatus = 'hit' | 'miss';

export interface InspectedLinkResult {
  requestUrl: string;
  redirected: boolean;
  fetchSucceeded: boolean;
  fetchError: string | null;
  fetchedAt: string;
  cacheStatus: LinkInspectionCacheStatus;
  cacheExpiresAt: string | null;
  metadata: LinkMetadata | null;
  resolution: ResolveLinkResponse;
  trustCheck: CheckLinkResponse;
}

export type TrustLevel = 'low' | 'medium' | 'high' | 'unknown';

export const getTrustLevel = (score: number): TrustLevel => {
  if (score >= 70) return 'high';
  if (score >= 30) return 'medium';
  if (score >= 0) return 'low';
  return 'unknown';
};
