import type {
  CheckTextRequest,
  CheckTextResponse,
  CheckImageRequest,
  CheckImageResponse,
  CheckLinkRequest,
  CheckLinkResponse,
  Claim,
  InspectLinkRequest,
  ResolveLinkRequest,
  ResolveLinkResponse
} from '@astacut/shared';
import {
  hashText,
  sanitizeText,
  calculateTextScore,
  getScoreExplanation,
  resolveSocialLink
} from '@astacut/shared';
import { inspectLink, buildTrustCheck } from './services/link-inspection';
import { MOCK_DOMAINS } from './services/mock-domains';
import { createLinkInspectionStore } from './services/link-inspection-store';

// Mock data store (in production this would be D1 database)
const MOCK_CLAIMS: Map<string, Claim> = new Map([
  ['a1b2c3d4e5f6', {
    id: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    textContent: 'Die Erde ist eine Kugel und nicht flach',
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
  ['c3d4e5f6g7h8', {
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
  }],
  ['d4e5f6g7h8i9', {
    id: 'd4e5f6g7-h8i9-0123-jklm-no4567890123',
    textContent: '5G-Technologie verbreitet Viren',
    category: 'technology',
    verifiedStatus: 'false',
    confidenceScore: 3,
    firstSeenAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    sources: [{
      id: 'src3',
      name: 'Bundesnetzagentur',
      url: 'https://www.bundesnetzagentur.de',
      reliabilityScore: 92,
      publishedAt: '2024-01-01T00:00:00Z'
    }]
  }]
]);

export interface Env {
  DB?: D1Database;
  SUPABASE_URL?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
  SUPABASE_SECRET_KEY?: string;
}

const fallbackLinkInspectionStore = createLinkInspectionStore();

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    const pathname = url.pathname;

    // Handle CORS preflight
    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    try {
      if (pathname === '/check-text' && request.method === 'POST') {
        return await handleCheckText(request);
      }

      if (pathname === '/check-link' && request.method === 'POST') {
        return await handleCheckLink(request);
      }

      if (pathname === '/resolve-link' && request.method === 'POST') {
        return await handleResolveLink(request);
      }

      if (pathname === '/inspect-link' && request.method === 'POST') {
        return await handleInspectLink(request, env);
      }

      if (pathname === '/check-image' && request.method === 'POST') {
        return await handleCheckImage(request);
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

async function handleCheckText(request: Request): Promise<Response> {
  const body = await request.json() as CheckTextRequest;
  
  if (!body.text || body.text.length < 10) {
    return jsonResponse({ error: 'Text too short' }, 400);
  }

  const sanitizedText = sanitizeText(body.text);
  const textHash = hashText(sanitizedText);
  
  // Look up in mock database
  const knownClaim = MOCK_CLAIMS.get(textHash);
  const similarClaims: Claim[] = knownClaim ? [knownClaim] : [];
  
  // Calculate score
  const scoring = calculateTextScore(sanitizedText, similarClaims);
  
  const response: CheckTextResponse = {
    claimId: knownClaim?.id || crypto.randomUUID(),
    score: scoring.score,
    status: scoring.score >= 70 ? 'verified' : scoring.score <= 30 ? 'false' : 'unknown',
    explanation: getScoreExplanation(scoring.score),
    sources: knownClaim?.sources || [],
    similarClaims: similarClaims.slice(0, 3)
  };

  return jsonResponse(response);
}

async function handleCheckLink(request: Request): Promise<Response> {
  const body = await request.json() as CheckLinkRequest;
  
  if (!body.url) {
    return jsonResponse({ error: 'URL required' }, 400);
  }

  try {
    const response: CheckLinkResponse = buildTrustCheck(body.url, MOCK_DOMAINS);
    return jsonResponse(response);
  } catch {
    return jsonResponse({ error: 'Invalid URL' }, 400);
  }
}

async function handleCheckImage(request: Request): Promise<Response> {
  const body = await request.json() as CheckImageRequest;
  
  if (!body.imageUrl && !body.imageBase64) {
    return jsonResponse({ error: 'Image URL or base64 required' }, 400);
  }

  // Mock image check
  const response: CheckImageResponse = {
    imageId: crypto.randomUUID(),
    score: 50,
    status: 'unknown',
    explanation: 'Bildanalyse in MVP noch nicht implementiert. Verwende Text- oder Link-Check.',
    sources: []
  };

  return jsonResponse(response);
}

async function handleResolveLink(request: Request): Promise<Response> {
  const body = await request.json() as ResolveLinkRequest;

  if (!body.url) {
    return jsonResponse({ error: 'URL required' }, 400);
  }

  try {
    const response: ResolveLinkResponse = resolveSocialLink(body.url);
    return jsonResponse(response);
  } catch {
    return jsonResponse({ error: 'Invalid URL' }, 400);
  }
}

function getLinkInspectionStore(env?: Env) {
  const supabaseUrl = env?.SUPABASE_URL;
  const supabaseKey = env?.SUPABASE_SERVICE_ROLE_KEY || env?.SUPABASE_SECRET_KEY;

  if (supabaseUrl && supabaseKey) {
    return createLinkInspectionStore({
      supabaseUrl,
      supabaseKey,
      fetcher: fetch,
    });
  }

  return fallbackLinkInspectionStore;
}

async function handleInspectLink(request: Request, env?: Env): Promise<Response> {
  const body = await request.json() as InspectLinkRequest;

  if (!body.url) {
    return jsonResponse({ error: 'URL required' }, 400);
  }

  try {
    const response = await inspectLink(body.url, {
      domains: MOCK_DOMAINS,
      fetcher: fetch,
      store: getLinkInspectionStore(env),
    });

    return jsonResponse(response);
  } catch {
    return jsonResponse({ error: 'Invalid URL' }, 400);
  }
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
