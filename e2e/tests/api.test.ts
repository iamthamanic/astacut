import { describe, it, expect, beforeAll } from 'vitest';

const API_URL = process.env.API_URL || 'http://localhost:3333';

let apiAvailable = false;

beforeAll(async () => {
  try {
    const response = await fetch(`${API_URL}/health`, {
      signal: AbortSignal.timeout(2000),
    });
    apiAvailable = response.ok;
  } catch {
    apiAvailable = false;
  }

  if (!apiAvailable) {
    console.warn(
      `Skipping Astacut API E2E tests: no server at ${API_URL}. Start the worker (pnpm --filter @astacut/worker dev) to run them.`
    );
  }
});

describe('Astacut API E2E Tests', () => {
  describe('Health Check', () => {
    it('should return healthy status', async ({ skip }) => {
      if (!apiAvailable) skip();

      const response = await fetch(`${API_URL}/health`);
      expect(response.status).toBe(200);
      
      const data = await response.json();
      expect(data.status).toBe('ok');
      expect(data.timestamp).toBeDefined();
    });
  });

  describe('Text Check', () => {
    it('should check verified claim', async ({ skip }) => {
      if (!apiAvailable) skip();

      const response = await fetch(`${API_URL}/check-text`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: 'Die Erde ist eine Kugel' }),
      });

      expect(response.status).toBe(200);
      const data = await response.json();
      
      expect(data.score).toBeGreaterThanOrEqual(0);
      expect(data.score).toBeLessThanOrEqual(100);
      expect(data.explanation).toBeDefined();
      expect(data.sources).toBeInstanceOf(Array);
    });

    it('should check false claim', async ({ skip }) => {
      if (!apiAvailable) skip();

      const response = await fetch(`${API_URL}/check-text`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: 'Impfungen verursachen Autismus' }),
      });

      expect(response.status).toBe(200);
      const data = await response.json();
      
      expect(data.score).toBeLessThan(50);
      expect(data.status).toBe('false');
    });

    it('should return error for empty text', async ({ skip }) => {
      if (!apiAvailable) skip();

      const response = await fetch(`${API_URL}/check-text`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: 'Hi' }),
      });

      expect(response.status).toBe(400);
    });

    it('should return error for missing text', async ({ skip }) => {
      if (!apiAvailable) skip();

      const response = await fetch(`${API_URL}/check-text`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });

      expect(response.status).toBe(400);
    });
  });

  describe('Link Check', () => {
    it('should check trusted domain', async ({ skip }) => {
      if (!apiAvailable) skip();

      const response = await fetch(`${API_URL}/check-link`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: 'https://wikipedia.org' }),
      });

      expect(response.status).toBe(200);
      const data = await response.json();
      
      expect(data.domain).toBe('wikipedia.org');
      expect(data.domainScore).toBeGreaterThan(50);
      expect(data.warning).toBe(false);
    });

    it('should check suspicious domain', async ({ skip }) => {
      if (!apiAvailable) skip();

      const response = await fetch(`${API_URL}/check-link`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: 'https://fake-news-site.com/article' }),
      });

      expect(response.status).toBe(200);
      const data = await response.json();
      
      expect(data.domainScore).toBeLessThan(30);
      expect(data.warning).toBe(true);
    });

    it('should return error for invalid URL', async ({ skip }) => {
      if (!apiAvailable) skip();

      // Bare hostnames like "not-a-url" are intentionally accepted (https:// is
      // prepended). Use a string that cannot form a valid URL.
      const response = await fetch(`${API_URL}/check-link`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: 'not a url' }),
      });

      expect(response.status).toBe(400);
    });
  });

  describe('Image Check', () => {
    it('should return not implemented for MVP', async ({ skip }) => {
      if (!apiAvailable) skip();

      const response = await fetch(`${API_URL}/check-image`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageUrl: 'https://example.com/image.jpg' }),
      });

      expect(response.status).toBe(200);
      const data = await response.json();
      
      expect(data.status).toBe('unknown');
    });

    it('should return error for missing image', async ({ skip }) => {
      if (!apiAvailable) skip();

      const response = await fetch(`${API_URL}/check-image`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });

      expect(response.status).toBe(400);
    });
  });

  describe('CORS', () => {
    it('should handle preflight requests', async ({ skip }) => {
      if (!apiAvailable) skip();

      const response = await fetch(`${API_URL}/check-text`, {
        method: 'OPTIONS',
        headers: {
          'Origin': 'http://localhost:3000',
          'Access-Control-Request-Method': 'POST',
        },
      });

      expect(response.status).toBe(200);
      expect(response.headers.get('access-control-allow-origin')).toBe('*');
    });
  });
});
