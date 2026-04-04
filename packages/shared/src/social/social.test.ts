import { describe, expect, it } from 'vitest';
import { resolveSocialLink, detectSocialPlatform } from './index';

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
});
