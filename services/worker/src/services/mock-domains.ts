export const MOCK_DOMAINS: Map<string, { trustScore: number; reportCount: number }> = new Map([
  ['wikipedia.org', { trustScore: 92, reportCount: 0 }],
  ['nasa.gov', { trustScore: 98, reportCount: 0 }],
  ['who.int', { trustScore: 95, reportCount: 0 }],
  ['factcheck.org', { trustScore: 90, reportCount: 0 }],
  ['fake-news-site.com', { trustScore: 15, reportCount: 45 }],
  ['conspiracy-blog.net', { trustScore: 10, reportCount: 120 }],
  ['viral-hoax.org', { trustScore: 8, reportCount: 89 }],
]);
