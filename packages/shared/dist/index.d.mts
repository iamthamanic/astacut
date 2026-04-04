interface Source {
    id: string;
    name: string;
    url: string | null;
    reliabilityScore: number;
    publishedAt: string | null;
}
interface Claim {
    id: string;
    textContent: string;
    category: string | null;
    verifiedStatus: 'true' | 'false' | 'unknown' | 'misleading';
    confidenceScore: number;
    firstSeenAt: string;
    updatedAt: string;
    sources: Source[];
}
interface CheckTextRequest {
    text: string;
    language?: string;
}
interface CheckTextResponse {
    claimId: string;
    score: number;
    status: 'verified' | 'false' | 'unknown' | 'misleading';
    explanation: string;
    sources: Source[];
    similarClaims: Claim[];
}
interface CheckImageRequest {
    imageUrl?: string;
    imageBase64?: string;
}
interface CheckImageResponse {
    imageId: string;
    score: number;
    status: 'known_fake' | 'known_real' | 'unknown' | 'modified';
    explanation: string;
    originalContext?: string;
    firstSeen?: string;
    sources: Source[];
}
interface CheckLinkRequest {
    url: string;
}
interface CheckLinkResponse {
    domain: string;
    domainScore: number;
    pageTitle?: string;
    pageDescription?: string;
    warning: boolean;
    explanation: string;
}
interface ResolveLinkRequest {
    url: string;
}
interface InspectLinkRequest {
    url: string;
}
type SocialPlatform = 'instagram' | 'tiktok' | 'x' | 'youtube' | 'facebook' | 'unknown';
type SocialPostType = 'post' | 'reel' | 'video' | 'status' | 'watch' | 'short' | 'unknown';
type AccountResolvedVia = 'url' | 'metadata' | null;
interface ResolveLinkResponse {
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
interface LinkMetadata {
    title: string | null;
    description: string | null;
    siteName: string | null;
    author: string | null;
    imageUrl: string | null;
    canonicalUrl: string | null;
}
type LinkInspectionCacheStatus = 'hit' | 'miss';
interface InspectedLinkResult {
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
type TrustLevel = 'low' | 'medium' | 'high' | 'unknown';
declare const getTrustLevel: (score: number) => TrustLevel;

/**
 * Generate a hash from text for deduplication
 */
declare function hashText(text: string): string;
/**
 * Calculate a simple embedding similarity (cosine)
 * In production this would use proper vector embeddings
 */
declare function cosineSimilarity(a: number[], b: number[]): number;
/**
 * Extract domain from URL
 */
declare function extractDomain(url: string): string | null;
/**
 * Format score for display
 */
declare function formatScore(score: number): string;
/**
 * Get color for trust score
 */
declare function getScoreColor(score: number): string;
/**
 * Truncate text with ellipsis
 */
declare function truncate(text: string, maxLength: number): string;
/**
 * Sanitize text input
 */
declare function sanitizeText(text: string): string;
/**
 * Simple delay function
 */
declare function delay(ms: number): Promise<void>;
/**
 * Generate a deterministic embedding vector (mock for now)
 * In production: use sentence-transformers
 */
declare function generateEmbedding(text: string): number[];

interface ScoringResult {
    score: number;
    confidence: number;
    reasons: string[];
}
/**
 * Calculate trust score for a text claim
 */
declare function calculateTextScore(inputText: string, similarClaims: Claim[]): ScoringResult;
/**
 * Calculate domain trust score
 */
declare function calculateDomainScore(domain: string, knownDomains: Map<string, {
    trustScore: number;
    reportCount: number;
}>): ScoringResult;
/**
 * Calculate image score
 */
declare function calculateImageScore(phash: string | null, knownImages: Map<string, {
    status: string;
    firstSeen: string;
}>): ScoringResult;
/**
 * Get human-readable explanation
 */
declare function getScoreExplanation(score: number): string;
/**
 * Get emoji for score
 */
declare function getScoreEmoji(score: number): string;
/**
 * Get trust level label
 */
declare function getTrustLevelLabel(score: number): string;

declare const APP_NAME = "Astacut";
declare const APP_VERSION = "1.0.0";
declare const APP_DESCRIPTION = "Faktencheck-Tool gegen Falschinformationen";
declare const API_BASE_URL: string;
declare const API_TIMEOUT = 10000;
declare const CACHE_MAX_ITEMS = 100;
declare const CACHE_TTL_HOURS = 24;
declare const SCORE_THRESHOLDS: {
    readonly HIGH: 70;
    readonly MEDIUM: 30;
    readonly LOW: 0;
};
declare const MAX_TEXT_LENGTH = 5000;
declare const MIN_TEXT_LENGTH = 10;
declare const CLAIM_CATEGORIES: readonly ["politics", "health", "science", "social", "technology", "environment", "economy", "other"];
declare const SUPPORTED_LANGUAGES: readonly ["de", "en", "fr", "es", "it"];
declare const DEFAULT_LANGUAGE = "de";
declare const ERROR_MESSAGES: {
    readonly NETWORK_ERROR: "Netzwerkfehler. Bitte überprüfe deine Verbindung.";
    readonly TIMEOUT_ERROR: "Anfrage hat zu lange gedauert. Bitte versuche es erneut.";
    readonly INVALID_INPUT: "Ungültige Eingabe. Bitte überprüfe deine Daten.";
    readonly SERVER_ERROR: "Serverfehler. Bitte versuche es später erneut.";
    readonly UNKNOWN_ERROR: "Ein unbekannter Fehler ist aufgetreten.";
    readonly TOO_SHORT: "Text ist zu kurz. Mindestens 10 Zeichen erforderlich.";
    readonly TOO_LONG: "Text ist zu lang. Maximal 5000 Zeichen erlaubt.";
};
declare const UI: {
    readonly MAX_SOURCES_DISPLAYED: 5;
    readonly ANIMATION_DURATION_MS: 300;
    readonly DEBOUNCE_MS: 300;
    readonly SCORE_UPDATE_INTERVAL_MS: 100;
};
declare const FEATURES: {
    readonly ENABLE_ANALYTICS: false;
    readonly ENABLE_OFFLINE_MODE: true;
    readonly ENABLE_FEEDBACK: true;
    readonly ENABLE_DARK_MODE: false;
};
declare const TRUSTED_DOMAINS: readonly ["wikipedia.org", "bbc.com", "reuters.com", "apnews.com", "factcheck.org", "snopes.com", "politifact.com", "dpa-factchecking.com", "correctiv.org"];
declare const UNTRUSTED_DOMAIN_PATTERNS: readonly [RegExp, RegExp, RegExp, RegExp];

declare function resolveSocialLink(rawUrl: string): ResolveLinkResponse;
declare function normalizeCandidateUrl(rawUrl: string): string;
declare function extractLinkMetadata(html: string, baseUrl?: string): LinkMetadata | null;
declare function enrichResolvedLinkWithMetadata(resolution: ResolveLinkResponse, metadata: LinkMetadata | null): ResolveLinkResponse;
declare function detectSocialPlatform(rawUrl: string): SocialPlatform;
declare function getSocialPlatformLabel(platform: SocialPlatform): string;
declare function getSocialPostTypeLabel(postType: SocialPostType): string;

export { API_BASE_URL, API_TIMEOUT, APP_DESCRIPTION, APP_NAME, APP_VERSION, type AccountResolvedVia, CACHE_MAX_ITEMS, CACHE_TTL_HOURS, CLAIM_CATEGORIES, type CheckImageRequest, type CheckImageResponse, type CheckLinkRequest, type CheckLinkResponse, type CheckTextRequest, type CheckTextResponse, type Claim, DEFAULT_LANGUAGE, ERROR_MESSAGES, FEATURES, type InspectLinkRequest, type InspectedLinkResult, type LinkInspectionCacheStatus, type LinkMetadata, MAX_TEXT_LENGTH, MIN_TEXT_LENGTH, type ResolveLinkRequest, type ResolveLinkResponse, SCORE_THRESHOLDS, SUPPORTED_LANGUAGES, type ScoringResult, type SocialPlatform, type SocialPostType, type Source, TRUSTED_DOMAINS, type TrustLevel, UI, UNTRUSTED_DOMAIN_PATTERNS, calculateDomainScore, calculateImageScore, calculateTextScore, cosineSimilarity, delay, detectSocialPlatform, enrichResolvedLinkWithMetadata, extractDomain, extractLinkMetadata, formatScore, generateEmbedding, getScoreColor, getScoreEmoji, getScoreExplanation, getSocialPlatformLabel, getSocialPostTypeLabel, getTrustLevel, getTrustLevelLabel, hashText, normalizeCandidateUrl, resolveSocialLink, sanitizeText, truncate };
