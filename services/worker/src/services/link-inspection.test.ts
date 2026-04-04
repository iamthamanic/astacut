import { describe, expect, it } from 'vitest';
import { inspectLink } from './link-inspection';
import { MOCK_DOMAINS } from './mock-domains';
import { MemoryLinkInspectionStore } from './link-inspection-store';

function createHtmlResponse(body: string, url: string): Response {
  const response = new Response(body, {
    status: 200,
    headers: {
      'content-type': 'text/html; charset=utf-8',
    },
  });

  Object.defineProperty(response, 'url', {
    value: url,
  });

  return response;
}

describe('inspectLink', () => {
  it('follows the final url, extracts metadata and enriches the account', async () => {
    const result = await inspectLink('https://vm.tiktok.com/ZNdExample/', {
      domains: MOCK_DOMAINS,
      fetcher: async () =>
        createHtmlResponse(
          `
            <html>
              <head>
                <link rel="canonical" href="https://www.tiktok.com/@astacut/video/7490012345678901234" />
                <meta property="og:title" content="Astacut (@astacut) on TikTok" />
                <meta name="author" content="@astacut" />
              </head>
            </html>
          `,
          'https://www.tiktok.com/@astacut/video/7490012345678901234'
        ),
    });

    expect(result.redirected).toBe(true);
    expect(result.fetchSucceeded).toBe(true);
    expect(result.resolution.platform).toBe('tiktok');
    expect(result.resolution.postId).toBe('7490012345678901234');
    expect(result.resolution.accountHandle).toBe('astacut');
    expect(result.metadata?.title).toBe('Astacut (@astacut) on TikTok');
  });

  it('keeps the url resolvable when metadata fetch fails', async () => {
    const result = await inspectLink('https://instagram.com/reel/C8abc123/', {
      domains: MOCK_DOMAINS,
      fetcher: async () => {
        throw new Error('network down');
      },
    });

    expect(result.fetchSucceeded).toBe(false);
    expect(result.fetchError).toBe('network down');
    expect(result.resolution.platform).toBe('instagram');
    expect(result.resolution.warnings).toContain('Metadaten konnten nicht geladen werden');
  });

  it('returns a cache hit on repeated inspections when a store is provided', async () => {
    const store = new MemoryLinkInspectionStore();
    let fetchCount = 0;

    const fetcher = async () => {
      fetchCount += 1;

      return createHtmlResponse(
        `
          <html>
            <head>
              <meta property="og:title" content="OpenAI (@openai) on X" />
              <meta name="author" content="@openai" />
            </head>
          </html>
        `,
        'https://x.com/openai/status/1911111111111111111'
      );
    };

    const first = await inspectLink('https://x.com/openai/status/1911111111111111111', {
      domains: MOCK_DOMAINS,
      fetcher,
      store,
    });

    const second = await inspectLink('https://x.com/openai/status/1911111111111111111', {
      domains: MOCK_DOMAINS,
      fetcher,
      store,
    });

    expect(first.cacheStatus).toBe('miss');
    expect(second.cacheStatus).toBe('hit');
    expect(fetchCount).toBe(1);
  });
});
