// Simple Express server for local testing
// This mimics the Cloudflare Worker API

import express from 'express';
import cors from 'cors';
import {
  hashText,
  sanitizeText,
  calculateTextScore,
  getScoreExplanation,
  resolveSocialLink,
  type Claim
} from '@astacut/shared';
import { buildTrustCheck, inspectLink } from './services/link-inspection';
import { MOCK_DOMAINS } from './services/mock-domains';
import {
  createLinkInspectionStore,
  createLinkInspectionStoreAsync,
  type LinkInspectionStore,
} from './services/link-inspection-store';

const app = express();
// Keep 200 for OPTIONS so CORS preflight matches common client/test expectations
app.use(cors({ optionsSuccessStatus: 200 }));
app.use(express.json({ limit: '10mb' }));

let linkInspectionStore: LinkInspectionStore = createLinkInspectionStore();

// Mock data store - Keys are text hashes from hashText()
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
  }],
  ['0000149360fa', {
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

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Check text endpoint
app.post('/check-text', (req, res) => {
  const { text } = req.body;
  
  if (!text || text.length < 10) {
    return res.status(400).json({ error: 'Text too short' });
  }

  const sanitizedText = sanitizeText(text);
  const textHash = hashText(sanitizedText);
  
  // Look up in mock database
  const knownClaim = MOCK_CLAIMS.get(textHash);
  const similarClaims = knownClaim ? [knownClaim] : [];
  
  // Calculate score
  const scoring = calculateTextScore(sanitizedText, similarClaims);
  
  const response = {
    claimId: knownClaim?.id || crypto.randomUUID(),
    score: scoring.score,
    status: scoring.score >= 70 ? 'verified' : scoring.score <= 30 ? 'false' : 'unknown',
    explanation: getScoreExplanation(scoring.score),
    sources: knownClaim?.sources || [],
    similarClaims: similarClaims.slice(0, 3)
  };

  res.json(response);
});

// Check link endpoint
app.post('/check-link', (req, res) => {
  const { url } = req.body;
  
  if (!url) {
    return res.status(400).json({ error: 'URL required' });
  }

  try {
    const response = buildTrustCheck(url, MOCK_DOMAINS);
    return res.json(response);
  } catch {
    return res.status(400).json({ error: 'Invalid URL' });
  }
});

app.post('/resolve-link', (req, res) => {
  const { url } = req.body;

  if (!url) {
    return res.status(400).json({ error: 'URL required' });
  }

  try {
    const response = resolveSocialLink(url);
    return res.json(response);
  } catch {
    return res.status(400).json({ error: 'Invalid URL' });
  }
});

app.post('/inspect-link', async (req, res) => {
  const { url } = req.body;

  if (!url) {
    return res.status(400).json({ error: 'URL required' });
  }

  try {
    const response = await inspectLink(url, {
      domains: MOCK_DOMAINS,
      fetcher: globalThis.fetch,
      store: linkInspectionStore,
    });

    return res.json(response);
  } catch {
    return res.status(400).json({ error: 'Invalid URL' });
  }
});

// Check image endpoint
app.post('/check-image', (req, res) => {
  const { imageUrl, imageBase64 } = req.body;
  
  if (!imageUrl && !imageBase64) {
    return res.status(400).json({ error: 'Image URL or base64 required' });
  }

  // Mock image check
  const response = {
    imageId: crypto.randomUUID(),
    score: 50,
    status: 'unknown',
    explanation: 'Bildanalyse in MVP noch nicht implementiert. Verwende Text- oder Link-Check.',
    sources: []
  };

  res.json(response);
});

async function start() {
  try {
    linkInspectionStore = await createLinkInspectionStoreAsync({
      connectionString: process.env.POSTGRES_URL,
    });
  } catch (error) {
    console.error('Failed to initialize link inspection store, using memory fallback:', error);
    linkInspectionStore = createLinkInspectionStore();
  }

  const PORT = Number(process.env.PORT || 3333);
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Astacut API running on http://0.0.0.0:${PORT}`);
  });
}

start().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
