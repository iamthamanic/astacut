import { describe, expect, it } from 'vitest';
import {
  detectSocialPlatform,
  enrichResolvedLinkWithMetadata,
  extractLinkMetadata,
  normalizeCandidateUrl,
  resolveSocialLink,
} from './index';

describe('Social URL Resolver', () => {
  it('resolves Instagram reel URLs', () => {
    const result = resolveSocialLink('https://www.instagram.com/reel/C8abc123/?igsh=tracking');

    expect(result.platform).toBe('instagram');
    expect(result.postType).toBe('reel');
    expect(result.postId).toBe('C8abc123');
    expect(result.accountHandle).toBeNull();
    expect(result.canonicalUrl).toBe('https://instagram.com/reel/C8abc123/');
    expect(result.isSocialPost).toBe(true);
  });

  it('resolves TikTok URLs with account handle in path', () => {
    const result = resolveSocialLink('https://www.tiktok.com/@astacut/video/7490012345678901234');

    expect(result.platform).toBe('tiktok');
    expect(result.postType).toBe('video');
    expect(result.postId).toBe('7490012345678901234');
    expect(result.accountHandle).toBe('astacut');
    expect(result.accountResolvedVia).toBe('url');
    expect(result.canonicalUrl).toBe('https://tiktok.com/@astacut/video/7490012345678901234');
  });

  it('resolves X status URLs', () => {
    const result = resolveSocialLink('https://x.com/openai/status/1911111111111111111?s=20');

    expect(result.platform).toBe('x');
    expect(result.postType).toBe('status');
    expect(result.postId).toBe('1911111111111111111');
    expect(result.accountHandle).toBe('openai');
    expect(result.canonicalUrl).toBe('https://x.com/openai/status/1911111111111111111');
  });

  it('normalizes YouTube short links to watch URLs', () => {
    const result = resolveSocialLink('https://youtu.be/dQw4w9WgXcQ');

    expect(result.platform).toBe('youtube');
    expect(result.postType).toBe('watch');
    expect(result.postId).toBe('dQw4w9WgXcQ');
    expect(result.canonicalUrl).toBe('https://youtube.com/watch?v=dQw4w9WgXcQ');
  });

  it('keeps unresolved TikTok short links explicit', () => {
    const result = resolveSocialLink('https://vm.tiktok.com/ZNdExample/');

    expect(result.platform).toBe('tiktok');
    expect(result.isSocialPost).toBe(false);
    expect(result.postId).toBeNull();
    expect(result.warnings[0]).toContain('Kurzlink');
  });

  it('returns unknown for unsupported URLs', () => {
    const result = resolveSocialLink('https://example.com/article?id=123');

    expect(result.platform).toBe('unknown');
    expect(result.isSocialPost).toBe(false);
  });

  it('detects platform for protocol-less URLs', () => {
    expect(detectSocialPlatform('instagram.com/p/C8abc123/')).toBe('instagram');
  });

  it('normalizes missing protocols before fetch-level inspection', () => {
    expect(normalizeCandidateUrl('instagram.com/p/C8abc123/#fragment')).toBe(
      'https://instagram.com/p/C8abc123/'
    );
  });

  it('extracts social metadata from html tags', () => {
    const metadata = extractLinkMetadata(
      `
        <html>
          <head>
            <title>OpenAI on X</title>
            <link rel="canonical" href="/openai/status/1911111111111111111" />
            <meta property="og:title" content="OpenAI (@openai) on X" />
            <meta property="og:description" content="Latest launch update" />
            <meta property="og:site_name" content="X" />
            <meta name="author" content="@openai" />
            <meta property="og:image" content="/image.png" />
          </head>
        </html>
      `,
      'https://x.com/openai/status/1911111111111111111'
    );

    expect(metadata).not.toBeNull();
    expect(metadata?.title).toBe('OpenAI (@openai) on X');
    expect(metadata?.author).toBe('@openai');
    expect(metadata?.canonicalUrl).toBe('https://x.com/openai/status/1911111111111111111');
    expect(metadata?.imageUrl).toBe('https://x.com/image.png');
  });

  it('fills missing instagram account data from metadata', () => {
    const resolution = resolveSocialLink('https://instagram.com/reel/C8abc123/');
    const metadata = extractLinkMetadata(
      `
        <meta property="og:title" content="AstaCut (@astacut) on Instagram: \\"Fact-checking social posts\\"" />
        <meta name="author" content="@astacut" />
      `
    );

    const enriched = enrichResolvedLinkWithMetadata(resolution, metadata);

    expect(enriched.accountHandle).toBe('astacut');
    expect(enriched.accountResolvedVia).toBe('metadata');
  });

  it('fills missing youtube account data from metadata author', () => {
    const resolution = resolveSocialLink('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
    const metadata = extractLinkMetadata(
      `
        <meta property="og:title" content="Never Gonna Give You Up" />
        <meta name="author" content="RickAstleyVEVO" />
      `
    );

    const enriched = enrichResolvedLinkWithMetadata(resolution, metadata);

    expect(enriched.accountHandle).toBe('RickAstleyVEVO');
    expect(enriched.accountResolvedVia).toBe('metadata');
  });
});
