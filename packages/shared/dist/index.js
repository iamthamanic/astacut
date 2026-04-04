"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var index_exports = {};
__export(index_exports, {
  API_BASE_URL: () => API_BASE_URL,
  API_TIMEOUT: () => API_TIMEOUT,
  APP_DESCRIPTION: () => APP_DESCRIPTION,
  APP_NAME: () => APP_NAME,
  APP_VERSION: () => APP_VERSION,
  CACHE_MAX_ITEMS: () => CACHE_MAX_ITEMS,
  CACHE_TTL_HOURS: () => CACHE_TTL_HOURS,
  CLAIM_CATEGORIES: () => CLAIM_CATEGORIES,
  DEFAULT_LANGUAGE: () => DEFAULT_LANGUAGE,
  ERROR_MESSAGES: () => ERROR_MESSAGES,
  FEATURES: () => FEATURES,
  MAX_TEXT_LENGTH: () => MAX_TEXT_LENGTH,
  MIN_TEXT_LENGTH: () => MIN_TEXT_LENGTH,
  SCORE_THRESHOLDS: () => SCORE_THRESHOLDS,
  SUPPORTED_LANGUAGES: () => SUPPORTED_LANGUAGES,
  TRUSTED_DOMAINS: () => TRUSTED_DOMAINS,
  UI: () => UI,
  UNTRUSTED_DOMAIN_PATTERNS: () => UNTRUSTED_DOMAIN_PATTERNS,
  calculateDomainScore: () => calculateDomainScore,
  calculateImageScore: () => calculateImageScore,
  calculateTextScore: () => calculateTextScore,
  cosineSimilarity: () => cosineSimilarity,
  delay: () => delay,
  detectSocialPlatform: () => detectSocialPlatform,
  enrichResolvedLinkWithMetadata: () => enrichResolvedLinkWithMetadata,
  extractDomain: () => extractDomain,
  extractLinkMetadata: () => extractLinkMetadata,
  formatScore: () => formatScore,
  generateEmbedding: () => generateEmbedding,
  getScoreColor: () => getScoreColor,
  getScoreEmoji: () => getScoreEmoji,
  getScoreExplanation: () => getScoreExplanation,
  getSocialPlatformLabel: () => getSocialPlatformLabel,
  getSocialPostTypeLabel: () => getSocialPostTypeLabel,
  getTrustLevel: () => getTrustLevel,
  getTrustLevelLabel: () => getTrustLevelLabel,
  hashText: () => hashText,
  normalizeCandidateUrl: () => normalizeCandidateUrl,
  resolveSocialLink: () => resolveSocialLink,
  sanitizeText: () => sanitizeText,
  truncate: () => truncate
});
module.exports = __toCommonJS(index_exports);

// src/types/index.ts
var getTrustLevel = (score) => {
  if (score >= 70) return "high";
  if (score >= 30) return "medium";
  if (score >= 0) return "low";
  return "unknown";
};

// src/utils/index.ts
function hashText(text) {
  let hash = 0;
  const normalized = text.toLowerCase().trim().replace(/\s+/g, " ");
  for (let i = 0; i < normalized.length; i++) {
    const char = normalized.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash;
  }
  return Math.abs(hash).toString(16).padStart(12, "0");
}
function cosineSimilarity(a, b) {
  if (a.length !== b.length) return 0;
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}
function extractDomain(url) {
  try {
    const urlObj = new URL(url.startsWith("http") ? url : `https://${url}`);
    return urlObj.hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}
function formatScore(score) {
  return `${Math.round(score)}%`;
}
function getScoreColor(score) {
  if (score >= 70) return "#10B981";
  if (score >= 30) return "#F59E0B";
  return "#EF4444";
}
function truncate(text, maxLength) {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - 3) + "...";
}
function sanitizeText(text) {
  return text.replace(/[<>]/g, "").trim().slice(0, 5e3);
}
function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
function generateEmbedding(text) {
  const normalized = text.toLowerCase().trim();
  const vector = new Array(384).fill(0);
  for (let i = 0; i < normalized.length; i++) {
    const char = normalized.charCodeAt(i) % 384;
    vector[char] += normalized.charCodeAt(i) / 1e3;
  }
  const magnitude = Math.sqrt(vector.reduce((sum, v) => sum + v * v, 0));
  if (magnitude > 0) {
    return vector.map((v) => v / magnitude);
  }
  return vector;
}

// src/scoring/index.ts
function calculateTextScore(inputText, similarClaims) {
  const reasons = [];
  if (similarClaims.length === 0) {
    return {
      score: 50,
      confidence: 0.2,
      reasons: ["Keine \xE4hnlichen Behauptungen in der Datenbank gefunden"]
    };
  }
  const topMatch = similarClaims[0];
  let score = topMatch.confidenceScore;
  switch (topMatch.verifiedStatus) {
    case "true":
      reasons.push("Behauptung ist in unserer Datenbank als wahr verifiziert");
      break;
    case "false":
      score = Math.max(0, score - 30);
      reasons.push("Behauptung ist als falsch/Falschmeldung eingestuft");
      break;
    case "misleading":
      score = Math.max(0, score - 20);
      reasons.push("Behauptung ist irref\xFChrend oder verzerrt");
      break;
    default:
      reasons.push("Teilweise bekannte Behauptung, aber nicht vollst\xE4ndig verifiziert");
  }
  const avgSourceReliability = topMatch.sources.length > 0 ? topMatch.sources.reduce((sum, s) => sum + s.reliabilityScore, 0) / topMatch.sources.length : 50;
  score = Math.round(score * 0.7 + avgSourceReliability * 0.3);
  if (topMatch.sources.length > 0) {
    reasons.push(`${topMatch.sources.length} Quelle(n) gefunden`);
  }
  return {
    score,
    confidence: similarClaims.length > 1 ? 0.8 : 0.5,
    reasons
  };
}
function calculateDomainScore(domain, knownDomains) {
  const domainData = knownDomains.get(domain);
  if (!domainData) {
    return {
      score: 40,
      confidence: 0.3,
      reasons: ["Unbekannte Domain", "Keine Reputationsdaten verf\xFCgbar"]
    };
  }
  const reasons = [];
  let score = domainData.trustScore;
  if (domainData.reportCount > 10) {
    score = Math.max(0, score - 20);
    reasons.push(`${domainData.reportCount} Nutzer haben diese Domain gemeldet`);
  }
  if (score < 30) {
    reasons.push("Domain hat schlechte Reputation");
  } else if (score > 70) {
    reasons.push("Domain ist vertrauensw\xFCrdig");
  }
  return {
    score,
    confidence: 0.7,
    reasons
  };
}
function calculateImageScore(phash, knownImages) {
  if (!phash || !knownImages.has(phash)) {
    return {
      score: 50,
      confidence: 0.2,
      reasons: ["Bild nicht in Datenbank bekannt"]
    };
  }
  const imageData = knownImages.get(phash);
  const reasons = [];
  let score = 50;
  switch (imageData.status) {
    case "known_fake":
      score = 15;
      reasons.push("Bekanntes gef\xE4lschtes Bild");
      if (imageData.firstSeen) {
        reasons.push(`Erstmals gesehen: ${imageData.firstSeen}`);
      }
      break;
    case "known_real":
      score = 85;
      reasons.push("Bekanntes authentisches Bild");
      break;
    case "modified":
      score = 30;
      reasons.push("Bild wurde manipuliert oder verf\xE4lscht");
      break;
    default:
      reasons.push("Bild bekannt, aber Status unklar");
  }
  return {
    score,
    confidence: 0.8,
    reasons
  };
}
function getScoreExplanation(score) {
  if (score >= 80) {
    return "Hoch vertrauensw\xFCrdig - Mehrere verifizierte Quellen best\xE4tigen diese Information";
  }
  if (score >= 60) {
    return "Wahrscheinlich korrekt - Einige Quellen best\xE4tigen, aber mit Einschr\xE4nkungen";
  }
  if (score >= 40) {
    return "Unsicher - Widerspr\xFCchliche Informationen oder unzureichende Daten";
  }
  if (score >= 20) {
    return "Wahrscheinlich falsch - Mehrere Anzeichen f\xFCr Fehlinformation";
  }
  return "Nicht vertrauensw\xFCrdig - Bekannte Falschinformation oder Desinformation";
}
function getScoreEmoji(score) {
  if (score >= 70) return "\u2705";
  if (score >= 30) return "\u26A0\uFE0F";
  return "\u{1F6AB}";
}
function getTrustLevelLabel(score) {
  if (score >= 70) return "HOCH";
  if (score >= 30) return "MITTEL";
  if (score >= 0) return "NIEDRIG";
  return "UNBEKANNT";
}

// src/constants/index.ts
var APP_NAME = "Astacut";
var APP_VERSION = "1.0.0";
var APP_DESCRIPTION = "Faktencheck-Tool gegen Falschinformationen";
var API_BASE_URL = process.env.ASTACUT_API_URL || "https://api.astacut.app";
var API_TIMEOUT = 1e4;
var CACHE_MAX_ITEMS = 100;
var CACHE_TTL_HOURS = 24;
var SCORE_THRESHOLDS = {
  HIGH: 70,
  MEDIUM: 30,
  LOW: 0
};
var MAX_TEXT_LENGTH = 5e3;
var MIN_TEXT_LENGTH = 10;
var CLAIM_CATEGORIES = [
  "politics",
  "health",
  "science",
  "social",
  "technology",
  "environment",
  "economy",
  "other"
];
var SUPPORTED_LANGUAGES = ["de", "en", "fr", "es", "it"];
var DEFAULT_LANGUAGE = "de";
var ERROR_MESSAGES = {
  NETWORK_ERROR: "Netzwerkfehler. Bitte \xFCberpr\xFCfe deine Verbindung.",
  TIMEOUT_ERROR: "Anfrage hat zu lange gedauert. Bitte versuche es erneut.",
  INVALID_INPUT: "Ung\xFCltige Eingabe. Bitte \xFCberpr\xFCfe deine Daten.",
  SERVER_ERROR: "Serverfehler. Bitte versuche es sp\xE4ter erneut.",
  UNKNOWN_ERROR: "Ein unbekannter Fehler ist aufgetreten.",
  TOO_SHORT: "Text ist zu kurz. Mindestens 10 Zeichen erforderlich.",
  TOO_LONG: "Text ist zu lang. Maximal 5000 Zeichen erlaubt."
};
var UI = {
  MAX_SOURCES_DISPLAYED: 5,
  ANIMATION_DURATION_MS: 300,
  DEBOUNCE_MS: 300,
  SCORE_UPDATE_INTERVAL_MS: 100
};
var FEATURES = {
  ENABLE_ANALYTICS: false,
  ENABLE_OFFLINE_MODE: true,
  ENABLE_FEEDBACK: true,
  ENABLE_DARK_MODE: false
  // Coming in Phase 4
};
var TRUSTED_DOMAINS = [
  "wikipedia.org",
  "bbc.com",
  "reuters.com",
  "apnews.com",
  "factcheck.org",
  "snopes.com",
  "politifact.com",
  "dpa-factchecking.com",
  "correctiv.org"
];
var UNTRUSTED_DOMAIN_PATTERNS = [
  /fake/i,
  /clickbait/i,
  /conspiracy/i,
  /hoax/i
];

// src/social/index.ts
var platformHosts = {
  instagram: ["instagram.com"],
  tiktok: ["tiktok.com", "vm.tiktok.com", "vt.tiktok.com"],
  x: ["x.com", "twitter.com"],
  youtube: ["youtube.com", "youtu.be"],
  facebook: ["facebook.com", "fb.watch"]
};
function ensureUrl(rawUrl) {
  const candidate = rawUrl.trim();
  if (!candidate) {
    throw new Error("URL required");
  }
  const normalized = /^[a-z][a-z0-9+.-]*:\/\//i.test(candidate) ? candidate : `https://${candidate}`;
  const parsed = new URL(normalized);
  parsed.hash = "";
  return parsed;
}
function decodeHtmlValue(value) {
  return value.replace(/&amp;/gi, "&").replace(/&quot;/gi, '"').replace(/&#39;/gi, "'").replace(/&apos;/gi, "'").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">").trim();
}
function normalizeHostname(hostname) {
  return hostname.toLowerCase().replace(/^www\./, "").replace(/^m\./, "");
}
function getPathSegments(url) {
  return url.pathname.split("/").filter(Boolean);
}
function cleanHandle(value) {
  if (!value) {
    return null;
  }
  const handle = decodeURIComponent(value).replace(/^@/, "").trim();
  return handle.length > 0 ? handle : null;
}
function cleanDisplayName(value) {
  if (!value) {
    return null;
  }
  const cleaned = decodeHtmlValue(value).replace(/\s+/g, " ").replace(/^by\s+/i, "").trim();
  if (!cleaned || cleaned.length > 80) {
    return null;
  }
  return cleaned;
}
function parseTagAttributes(tag) {
  const attributes = {};
  const attributeRegex = /([^\s=/>]+)\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+))/g;
  for (const match of tag.matchAll(attributeRegex)) {
    const key = match[1]?.toLowerCase();
    const value = match[3] ?? match[4] ?? match[5] ?? "";
    if (key) {
      attributes[key] = decodeHtmlValue(value);
    }
  }
  return attributes;
}
function resolveMetadataUrl(value, baseUrl) {
  if (!value) {
    return null;
  }
  try {
    return new URL(value, baseUrl).toString();
  } catch {
    return value;
  }
}
function extractFirstMatch(value, patterns) {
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
function deriveAccountHandleFromMetadata(metadata, platform) {
  const candidates = [metadata.author, metadata.title, metadata.description];
  if (platform === "instagram" || platform === "tiktok" || platform === "x") {
    return candidates.reduce((match, candidate) => {
      if (match) {
        return match;
      }
      return extractFirstMatch(candidate, [
        /@([a-z0-9._]{2,30})/i,
        /\(([a-z0-9._]{2,30})\)/i
      ]);
    }, null);
  }
  if (platform === "youtube" || platform === "facebook") {
    return cleanDisplayName(metadata.author);
  }
  return null;
}
function buildCanonicalUrl(hostname, pathname, searchParams) {
  const canonical = new URL(`https://${hostname}`);
  canonical.pathname = pathname;
  if (searchParams) {
    for (const [key, value] of Object.entries(searchParams)) {
      canonical.searchParams.set(key, value);
    }
  }
  return canonical.toString();
}
function createUnknownResolution(url, warnings = []) {
  const hostname = normalizeHostname(url.hostname);
  return {
    platform: "unknown",
    postType: "unknown",
    postId: null,
    accountHandle: null,
    accountResolvedVia: null,
    canonicalUrl: buildCanonicalUrl(hostname, url.pathname || "/", Object.fromEntries(url.searchParams.entries())),
    warnings
  };
}
var instagramResolver = {
  platform: "instagram",
  supports: (url) => platformHosts.instagram.includes(normalizeHostname(url.hostname)),
  resolve: (url) => {
    const segments = getPathSegments(url);
    const [prefix, id] = segments;
    if (prefix === "p" && id) {
      return {
        platform: "instagram",
        postType: "post",
        postId: id,
        accountHandle: null,
        accountResolvedVia: null,
        canonicalUrl: buildCanonicalUrl("instagram.com", `/p/${id}/`),
        warnings: []
      };
    }
    if ((prefix === "reel" || prefix === "reels" || prefix === "tv") && id) {
      return {
        platform: "instagram",
        postType: "reel",
        postId: id,
        accountHandle: null,
        accountResolvedVia: null,
        canonicalUrl: buildCanonicalUrl("instagram.com", `/${prefix}/${id}/`),
        warnings: []
      };
    }
    return {
      ...createUnknownResolution(url, ["Instagram URL erkannt, aber kein Post-Muster gefunden"]),
      platform: "instagram"
    };
  }
};
var tiktokResolver = {
  platform: "tiktok",
  supports: (url) => platformHosts.tiktok.includes(normalizeHostname(url.hostname)),
  resolve: (url) => {
    const hostname = normalizeHostname(url.hostname);
    const segments = getPathSegments(url);
    const [accountSegment, maybeVideo, id] = segments;
    if (accountSegment?.startsWith("@") && maybeVideo === "video" && id) {
      const accountHandle = cleanHandle(accountSegment);
      return {
        platform: "tiktok",
        postType: "video",
        postId: id,
        accountHandle,
        accountResolvedVia: accountHandle ? "url" : null,
        canonicalUrl: buildCanonicalUrl("tiktok.com", `/${accountSegment}/video/${id}`),
        warnings: []
      };
    }
    const isShortLink = hostname === "vm.tiktok.com" || hostname === "vt.tiktok.com" || segments[0] === "t";
    return {
      ...createUnknownResolution(
        url,
        isShortLink ? ["TikTok-Kurzlink erkannt. Redirect-Aufloesung fehlt noch"] : ["TikTok URL erkannt, aber kein Video-Muster gefunden"]
      ),
      platform: "tiktok"
    };
  }
};
var xResolver = {
  platform: "x",
  supports: (url) => platformHosts.x.includes(normalizeHostname(url.hostname)),
  resolve: (url) => {
    const segments = getPathSegments(url);
    const [accountSegment, maybeStatus, id] = segments;
    if (accountSegment && maybeStatus === "status" && id) {
      const accountHandle = cleanHandle(accountSegment);
      return {
        platform: "x",
        postType: "status",
        postId: id,
        accountHandle,
        accountResolvedVia: accountHandle ? "url" : null,
        canonicalUrl: buildCanonicalUrl("x.com", `/${accountSegment}/status/${id}`),
        warnings: []
      };
    }
    return {
      ...createUnknownResolution(url, ["X/Twitter URL erkannt, aber kein Status-Muster gefunden"]),
      platform: "x"
    };
  }
};
var youtubeResolver = {
  platform: "youtube",
  supports: (url) => platformHosts.youtube.includes(normalizeHostname(url.hostname)),
  resolve: (url) => {
    const hostname = normalizeHostname(url.hostname);
    const segments = getPathSegments(url);
    if (hostname === "youtu.be" && segments[0]) {
      const id = segments[0];
      return {
        platform: "youtube",
        postType: "watch",
        postId: id,
        accountHandle: null,
        accountResolvedVia: null,
        canonicalUrl: buildCanonicalUrl("youtube.com", "/watch", { v: id }),
        warnings: []
      };
    }
    if (segments[0] === "watch") {
      const id = url.searchParams.get("v");
      if (id) {
        return {
          platform: "youtube",
          postType: "watch",
          postId: id,
          accountHandle: null,
          accountResolvedVia: null,
          canonicalUrl: buildCanonicalUrl("youtube.com", "/watch", { v: id }),
          warnings: []
        };
      }
    }
    if (segments[0] === "shorts" && segments[1]) {
      const id = segments[1];
      return {
        platform: "youtube",
        postType: "short",
        postId: id,
        accountHandle: null,
        accountResolvedVia: null,
        canonicalUrl: buildCanonicalUrl("youtube.com", `/shorts/${id}`),
        warnings: []
      };
    }
    return {
      ...createUnknownResolution(url, ["YouTube URL erkannt, aber kein Video-Muster gefunden"]),
      platform: "youtube"
    };
  }
};
var facebookResolver = {
  platform: "facebook",
  supports: (url) => platformHosts.facebook.includes(normalizeHostname(url.hostname)),
  resolve: (url) => {
    const hostname = normalizeHostname(url.hostname);
    const segments = getPathSegments(url);
    if (hostname === "fb.watch" && segments[0]) {
      return {
        platform: "facebook",
        postType: "watch",
        postId: segments[0],
        accountHandle: null,
        accountResolvedVia: null,
        canonicalUrl: buildCanonicalUrl("fb.watch", `/${segments[0]}/`),
        warnings: ["Facebook-Kurzlink erkannt. Account muss spaeter aus Metadaten kommen"]
      };
    }
    if (segments[0] === "watch") {
      const id = url.searchParams.get("v");
      if (id) {
        return {
          platform: "facebook",
          postType: "watch",
          postId: id,
          accountHandle: null,
          accountResolvedVia: null,
          canonicalUrl: buildCanonicalUrl("facebook.com", "/watch", { v: id }),
          warnings: []
        };
      }
    }
    if ((segments[0] === "reel" || segments[0] === "reels") && segments[1]) {
      const id = segments[1];
      return {
        platform: "facebook",
        postType: "reel",
        postId: id,
        accountHandle: null,
        accountResolvedVia: null,
        canonicalUrl: buildCanonicalUrl("facebook.com", `/${segments[0]}/${id}`),
        warnings: []
      };
    }
    if (segments.length >= 3 && segments[1] === "posts") {
      const accountHandle = cleanHandle(segments[0]);
      const id = segments[2];
      return {
        platform: "facebook",
        postType: "post",
        postId: id,
        accountHandle,
        accountResolvedVia: accountHandle ? "url" : null,
        canonicalUrl: buildCanonicalUrl("facebook.com", `/${segments[0]}/posts/${id}`),
        warnings: []
      };
    }
    return {
      ...createUnknownResolution(url, ["Facebook URL erkannt, aber kein belastbares Post-Muster gefunden"]),
      platform: "facebook"
    };
  }
};
var resolvers = [
  instagramResolver,
  tiktokResolver,
  xResolver,
  youtubeResolver,
  facebookResolver
];
var platformLabels = {
  instagram: "Instagram",
  tiktok: "TikTok",
  x: "X",
  youtube: "YouTube",
  facebook: "Facebook",
  unknown: "Unbekannt"
};
var postTypeLabels = {
  post: "Post",
  reel: "Reel",
  video: "Video",
  status: "Status",
  watch: "Watch",
  short: "Short",
  unknown: "Unbekannt"
};
function resolveSocialLink(rawUrl) {
  const url = ensureUrl(rawUrl);
  const normalizedDomain = normalizeHostname(url.hostname);
  const resolver = resolvers.find((candidate) => candidate.supports(url));
  const resolution = resolver ? resolver.resolve(url) : createUnknownResolution(url);
  return {
    rawUrl: rawUrl.trim(),
    finalUrl: buildCanonicalUrl(normalizedDomain, url.pathname || "/", Object.fromEntries(url.searchParams.entries())),
    canonicalUrl: resolution.canonicalUrl,
    domain: normalizedDomain,
    platform: resolution.platform,
    postType: resolution.postType,
    postId: resolution.postId,
    accountHandle: resolution.accountHandle,
    accountResolvedVia: resolution.accountResolvedVia,
    isSocialPost: resolution.platform !== "unknown" && resolution.postType !== "unknown" && resolution.postId !== null,
    warnings: resolution.warnings
  };
}
function normalizeCandidateUrl(rawUrl) {
  return ensureUrl(rawUrl).toString();
}
function extractLinkMetadata(html, baseUrl) {
  if (!html.trim()) {
    return null;
  }
  const metaMap = /* @__PURE__ */ new Map();
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const canonicalMatch = html.match(/<link[^>]+rel=["']canonical["'][^>]*href=["']([^"']+)["'][^>]*>/i);
  for (const tag of html.match(/<meta\s+[^>]*>/gi) ?? []) {
    const attributes = parseTagAttributes(tag);
    const key = (attributes.property || attributes.name || attributes.itemprop || "").toLowerCase();
    const content = attributes.content;
    if (key && content) {
      metaMap.set(key, content);
    }
  }
  const title = metaMap.get("og:title") || metaMap.get("twitter:title") || (titleMatch ? decodeHtmlValue(titleMatch[1] || "") : null) || null;
  const description = metaMap.get("og:description") || metaMap.get("twitter:description") || metaMap.get("description") || null;
  const metadata = {
    title,
    description,
    siteName: metaMap.get("og:site_name") || null,
    author: metaMap.get("author") || metaMap.get("article:author") || metaMap.get("profile:username") || null,
    imageUrl: resolveMetadataUrl(
      metaMap.get("og:image") || metaMap.get("twitter:image") || null,
      baseUrl
    ),
    canonicalUrl: resolveMetadataUrl(
      canonicalMatch?.[1] || metaMap.get("og:url") || null,
      baseUrl
    )
  };
  if (!metadata.title && !metadata.description && !metadata.siteName && !metadata.author && !metadata.imageUrl && !metadata.canonicalUrl) {
    return null;
  }
  return metadata;
}
function enrichResolvedLinkWithMetadata(resolution, metadata) {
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
        accountResolvedVia: "metadata"
      };
    }
  }
  if (metadata.canonicalUrl) {
    try {
      const canonicalResolution = resolveSocialLink(metadata.canonicalUrl);
      if (canonicalResolution.platform === nextResolution.platform && canonicalResolution.postType !== "unknown" && canonicalResolution.postId) {
        nextResolution = {
          ...nextResolution,
          finalUrl: canonicalResolution.finalUrl,
          canonicalUrl: canonicalResolution.canonicalUrl,
          postType: canonicalResolution.postType,
          postId: canonicalResolution.postId,
          accountHandle: nextResolution.accountHandle || canonicalResolution.accountHandle,
          accountResolvedVia: nextResolution.accountResolvedVia || canonicalResolution.accountResolvedVia,
          isSocialPost: canonicalResolution.isSocialPost
        };
      }
    } catch {
    }
  }
  return nextResolution;
}
function detectSocialPlatform(rawUrl) {
  return resolveSocialLink(rawUrl).platform;
}
function getSocialPlatformLabel(platform) {
  return platformLabels[platform];
}
function getSocialPostTypeLabel(postType) {
  return postTypeLabels[postType];
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  API_BASE_URL,
  API_TIMEOUT,
  APP_DESCRIPTION,
  APP_NAME,
  APP_VERSION,
  CACHE_MAX_ITEMS,
  CACHE_TTL_HOURS,
  CLAIM_CATEGORIES,
  DEFAULT_LANGUAGE,
  ERROR_MESSAGES,
  FEATURES,
  MAX_TEXT_LENGTH,
  MIN_TEXT_LENGTH,
  SCORE_THRESHOLDS,
  SUPPORTED_LANGUAGES,
  TRUSTED_DOMAINS,
  UI,
  UNTRUSTED_DOMAIN_PATTERNS,
  calculateDomainScore,
  calculateImageScore,
  calculateTextScore,
  cosineSimilarity,
  delay,
  detectSocialPlatform,
  enrichResolvedLinkWithMetadata,
  extractDomain,
  extractLinkMetadata,
  formatScore,
  generateEmbedding,
  getScoreColor,
  getScoreEmoji,
  getScoreExplanation,
  getSocialPlatformLabel,
  getSocialPostTypeLabel,
  getTrustLevel,
  getTrustLevelLabel,
  hashText,
  normalizeCandidateUrl,
  resolveSocialLink,
  sanitizeText,
  truncate
});
