// Enhanced Cloudflare Worker for Astacut API
// With Account Rating and Tooltips

import type {
  CheckTextRequest,
  CheckTextResponse,
  CheckImageRequest,
  CheckImageResponse,
  CheckLinkRequest,
  CheckLinkResponse,
  Claim,
  Source
} from '@astacut/shared';
import {
  hashText,
  sanitizeText,
  extractDomain,
  calculateTextScore,
  calculateDomainScore,
  getScoreExplanation,
  getTrustLevelLabel,
  getScoreColor
} from '@astacut/shared';
import { AccountService } from './services/accounts';
import { TooltipService } from './services/tooltips';

// Mock data store
const MOCK_CLAIMS: Map<string, Claim> = new Map([
  ['00004f9138c7', {
    id: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    textContent: 'Die Erde ist eine Kugel',
    category: 'science',
    verifiedStatus: 'true',
    confidenceScore: 99,
    firstSeenAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    sources: [{
      id: 'src1',
      name: 'Wikipedia',
      url: 'https://en.wikipedia.org/wiki/Earth',
      reliabilityScore: 95,
      publishedAt: '2024-01-01T00:00:00Z'
    }]
  }],
  ['0000651376a8', {
    id: 'c3d4e5f6-g7h8-9012-ijkl-mn3456789012',
    textContent: 'Impfungen verursachen Autismus',
    category: 'health',
    verifiedStatus: 'false',
    confidenceScore: 5,
    firstSeenAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    sources: [{
      id: 'src2',
      name: 'WHO',
      url: 'https://www.who.int/news-room/fact-sheets/detail/vaccines-and-autism',
      reliabilityScore: 95,
      publishedAt: '2024-01-01T00:00:00Z'
    }]
  }]
]);

const MOCK_DOMAINS: Map<string, { trustScore: number; reportCount: number }> = new Map([
  ['wikipedia.org', { trustScore: 92, reportCount: 0 }],
  ['nasa.gov', { trustScore: 98, reportCount: 0 }],
  ['who.int', { trustScore: 95, reportCount: 0 }],
  ['fake-news-site.com', { trustScore: 15, reportCount: 45 }],
  ['conspiracy-blog.net', { trustScore: 10, reportCount: 120 }]
]);

export interface Env {
  DB?: D1Database;
}

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    const pathname = url.pathname;

    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    try {
      if (pathname === '/check-post' && request.method === 'POST') {
        return await handleCheckPost(request);
      }

      if (pathname === '/check-text' && request.method === 'POST') {
        return await handleCheckText(request);
      }

      if (pathname === '/check-link' && request.method === 'POST') {
        return await handleCheckLink(request);
      }

      if (pathname === '/tooltips') {
        return await handleGetTooltips(request);
      }

      if (pathname === '/health') {
        return jsonResponse({ status: 'ok', timestamp: new Date().toISOString() });
      }

      return jsonResponse({ error: 'Not found' }, 404);
    } catch (error) {
      console.error('Error:', error);
      return jsonResponse({ error: 'Internal server error' }, 500);
    }
  },
};

async function handleCheckPost(request: Request): Promise<Response> {
  const body = await request.json() as any;
  const { text, platform, accountHandle, postUrl } = body;
  
  if (!text || text.length < 10) {
    return jsonResponse({ error: 'Text too short' }, 400);
  }

  const sanitizedText = sanitizeText(text);
  const textHash = hashText(sanitizedText);
  
  // Look up in mock database
  const knownClaim = MOCK_CLAIMS.get(textHash);
  const similarClaims: Claim[] = knownClaim ? [knownClaim] : [];
  
  // Calculate score
  const scoring = calculateTextScore(sanitizedText, similarClaims);
  
  // Get account info if platform and handle provided
  let accountInfo = null;
  let accountTooltip = null;
  if (platform && accountHandle) {
    accountInfo = AccountService.getAccount(platform, accountHandle);
    if (accountInfo) {
      accountTooltip = TooltipService.getAccountTooltip(accountInfo.trustScore, accountInfo.flagged);
    }
  }
  
  // Get score tooltip
  const scoreTooltip = TooltipService.getScoreTooltip(scoring.score);
  
  // Get all tooltips
  const tooltips = TooltipService.getTooltipsForResult(
    scoring.score, 
    platform, 
    accountInfo?.trustScore, 
    accountInfo?.flagged
  );

  const response = {
    claimId: knownClaim?.id || crypto.randomUUID(),
    score: scoring.score,
    status: scoring.score >= 70 ? 'verified' : scoring.score <= 30 ? 'false' : 'unknown',
    explanation: getScoreExplanation(scoring.score),
    platform: platform || null,
    account: accountInfo ? {
      handle: accountInfo.accountHandle,
      name: accountInfo.accountName,
      platform: accountInfo.platform,
      trustScore: accountInfo.trustScore,
      flagged: accountInfo.flagged,
      totalPosts: accountInfo.totalPosts,
      falsePosts: accountInfo.falsePosts
    } : null,
    sources: knownClaim?.sources || [],
    tooltips: tooltips.map(t => ({
      key: t.key,
      title: t.title,
      shortText: t.shortExplanation,
      icon: t.icon
    })),
    detailedTooltips: tooltips.map(t => ({
      key: t.key,
      title: t.title,
      explanation: t.detailedExplanation
    }))
  };

  return jsonResponse(response);
}

async function handleCheckText(request: Request): Promise<Response> {
  const body = await request.json() as CheckTextRequest;
  
  if (!body.text || body.text.length < 10) {
    return jsonResponse({ error: 'Text too short' }, 400);
  }

  const sanitizedText = sanitizeText(body.text);
  const textHash = hashText(sanitizedText);
  
  const knownClaim = MOCK_CLAIMS.get(textHash);
  const similarClaims: Claim[] = knownClaim ? [knownClaim] : [];
  
  const scoring = calculateTextScore(sanitizedText, similarClaims);
  const scoreTooltip = TooltipService.getScoreTooltip(scoring.score);

  const response: CheckTextResponse & { tooltips: any[] } = {
    claimId: knownClaim?.id || crypto.randomUUID(),
    score: scoring.score,
    status: scoring.score >= 70 ? 'verified' : scoring.score <= 30 ? 'false' : 'unknown',
    explanation: getScoreExplanation(scoring.score),
    sources: knownClaim?.sources || [],
    similarClaims: similarClaims.slice(0, 3),
    tooltips: [{
      key: scoreTooltip.key,
      title: scoreTooltip.title,
      shortText: scoreTooltip.shortExplanation,
      icon: scoreTooltip.icon
    }]
  };

  return jsonResponse(response);
}

async function handleCheckLink(request: Request): Promise<Response> {
  const body = await request.json() as CheckLinkRequest;
  
  if (!body.url) {
    return jsonResponse({ error: 'URL required' }, 400);
  }

  // Check if it's a social media link
  const socialInfo = AccountService.parseSocialUrl(body.url);
  let accountInfo = null;
  
  if (socialInfo) {
    accountInfo = AccountService.getAccount(socialInfo.platform, socialInfo.handle);
  }

  const domain = extractDomain(body.url);
  
  if (!domain) {
    return jsonResponse({ error: 'Invalid URL' }, 400);
  }

  const scoring = calculateDomainScore(domain, MOCK_DOMAINS);

  const response: CheckLinkResponse & { account: any; accountExplanation: string | null } = {
    domain,
    domainScore: scoring.score,
    pageTitle: undefined,
    pageDescription: undefined,
    warning: scoring.score < 30,
    explanation: scoring.reasons.join('. '),
    account: accountInfo ? {
      platform: accountInfo.platform,
      handle: accountInfo.accountHandle,
      name: accountInfo.accountName,
      trustScore: accountInfo.trustScore,
      flagged: accountInfo.flagged
    } : null,
    accountExplanation: accountInfo ? AccountService.getAccountExplanation(accountInfo) : null
  };

  return jsonResponse(response);
}

async function handleGetTooltips(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const key = url.searchParams.get('key');
  
  if (key) {
    const tooltip = TooltipService.getTooltip(key);
    if (!tooltip) {
      return jsonResponse({ error: 'Tooltip not found' }, 404);
    }
    return jsonResponse(tooltip);
  }
  
  // Return all tooltips
  const allTooltips = [
    'score_verified',
    'score_warning',
    'score_false',
    'account_flagged',
    'account_trusted',
    'platform_badge',
    'source_reliability'
  ].map(k => TooltipService.getTooltip(k));
  
  return jsonResponse({ tooltips: allTooltips });
}

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...corsHeaders
    }
  });
}
