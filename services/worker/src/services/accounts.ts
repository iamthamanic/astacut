// Account Rating Service

export interface AccountInfo {
  id: string;
  platform: string;
  accountHandle: string;
  accountName: string | null;
  profileUrl: string | null;
  trustScore: number;
  totalPosts: number;
  falsePosts: number;
  misleadingPosts: number;
  verifiedPosts: number;
  flagged: boolean;
  flagReason: string | null;
}

// Mock database - in production this would be Supabase
const ACCOUNTS_DB: Map<string, AccountInfo> = new Map([
  ['twitter:elonmusk', {
    id: 'acc-1',
    platform: 'twitter',
    accountHandle: 'elonmusk',
    accountName: 'Elon Musk',
    profileUrl: 'https://twitter.com/elonmusk',
    trustScore: 65,
    totalPosts: 100,
    falsePosts: 20,
    misleadingPosts: 15,
    verifiedPosts: 65,
    flagged: false,
    flagReason: null
  }],
  ['twitter:realDonaldTrump', {
    id: 'acc-2',
    platform: 'twitter',
    accountHandle: 'realDonaldTrump',
    accountName: 'Donald Trump',
    profileUrl: 'https://twitter.com/realDonaldTrump',
    trustScore: 25,
    totalPosts: 500,
    falsePosts: 300,
    misleadingPosts: 100,
    verifiedPosts: 100,
    flagged: true,
    flagReason: 'Häufige Verbreitung von Falschinformationen'
  }],
  ['facebook:conspiracy.hunter', {
    id: 'acc-3',
    platform: 'facebook',
    accountHandle: 'conspiracy.hunter',
    accountName: 'Conspiracy Hunter',
    profileUrl: null,
    trustScore: 10,
    totalPosts: 50,
    falsePosts: 40,
    misleadingPosts: 5,
    verifiedPosts: 5,
    flagged: true,
    flagReason: 'Bekannt für Verschwörungstheorien'
  }]
]);

export class AccountService {
  /**
   * Get or create account info
   */
  static getAccount(platform: string, handle: string): AccountInfo | null {
    const key = `${platform}:${handle.toLowerCase()}`;
    return ACCOUNTS_DB.get(key) || null;
  }

  /**
   * Calculate account trust level
   */
  static getAccountTrustLevel(account: AccountInfo): 'trusted' | 'neutral' | 'suspicious' | 'flagged' {
    if (account.flagged) return 'flagged';
    if (account.trustScore >= 70) return 'trusted';
    if (account.trustScore >= 40) return 'neutral';
    return 'suspicious';
  }

  /**
   * Get account rating explanation
   */
  static getAccountExplanation(account: AccountInfo): string {
    const level = this.getAccountTrustLevel(account);
    
    switch (level) {
      case 'flagged':
        return `🚩 Dieser Account ist markiert: ${account.flagReason || 'Häufige Falschinformationen'}`;
      case 'trusted':
        return `⭐ Vertrauenswürdiger Account (${account.verifiedPosts}/${account.totalPosts} Posts verifiziert)`;
      case 'suspicious':
        return `⚠️ Vorsicht: ${account.falsePosts} falsche Posts von ${account.totalPosts} insgesamt`;
      default:
        return `Account-Score: ${account.trustScore}%`;
    }
  }

  /**
   * Extract platform and handle from URL
   */
  static parseSocialUrl(url: string): { platform: string; handle: string } | null {
    // Twitter/X
    const twitterMatch = url.match(/twitter\.com\/([^\/\?]+)/i);
    if (twitterMatch) return { platform: 'twitter', handle: twitterMatch[1] };
    
    const xMatch = url.match(/x\.com\/([^\/\?]+)/i);
    if (xMatch) return { platform: 'twitter', handle: xMatch[1] };

    // Facebook
    const fbMatch = url.match(/facebook\.com\/([^\/\?]+)/i);
    if (fbMatch) return { platform: 'facebook', handle: fbMatch[1] };

    // Instagram
    const igMatch = url.match(/instagram\.com\/([^\/\?]+)/i);
    if (igMatch) return { platform: 'instagram', handle: igMatch[1] };

    // TikTok
    const ttMatch = url.match(/tiktok\.com\/@([^\/\?]+)/i);
    if (ttMatch) return { platform: 'tiktok', handle: ttMatch[1] };

    return null;
  }
}
