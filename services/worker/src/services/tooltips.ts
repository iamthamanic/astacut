// Tooltip Explanations Service

export interface TooltipInfo {
  key: string;
  title: string;
  shortExplanation: string;
  detailedExplanation: string;
  icon: string;
}

// Tooltip database
const TOOLTIPS: Map<string, TooltipInfo> = new Map([
  ['score_verified', {
    key: 'score_verified',
    title: 'Verifiziert',
    shortExplanation: 'Diese Information ist vertrauenswürdig',
    detailedExplanation: 'Der Score liegt bei 70-100%. Mehrere unabhängige, vertrauenswürdige Quellen bestätigen diese Information. Die Aussage entspricht den wissenschaftlichen Erkenntnissen oder offiziellen Daten.',
    icon: '✅'
  }],
  ['score_warning', {
    key: 'score_warning',
    title: 'Vorsicht',
    shortExplanation: 'Überprüfen Sie diese Information',
    detailedExplanation: 'Der Score liegt bei 30-69%. Die Information ist teilweise korrekt, aber möglicherweise unvollständig oder kontextlos. Es gibt widersprüchliche Quellen.',
    icon: '⚠️'
  }],
  ['score_false', {
    key: 'score_false',
    title: 'Falsch',
    shortExplanation: 'Diese Information ist nicht korrekt',
    detailedExplanation: 'Der Score liegt bei 0-29%. Mehrere vertrauenswürdige Quellen widerlegen diese Information. Es handelt sich möglicherweise um Desinformation oder Falschmeldungen.',
    icon: '🚫'
  }],
  ['account_flagged', {
    key: 'account_flagged',
    title: 'Markierter Account',
    shortExplanation: 'Dieser Account verbreitet häufig Falschinformationen',
    detailedExplanation: 'Dieser Account wurde automatisch markiert, weil mehr als 50% seiner geprüften Posts als falsch oder irreführend eingestuft wurden. Seien Sie besonders kritisch.',
    icon: '🚩'
  }],
  ['account_trusted', {
    key: 'account_trusted',
    title: 'Vertrauenswürdiger Account',
    shortExplanation: 'Dieser Account hat eine gute Reputation',
    detailedExplanation: 'Mehr als 70% der geprüften Posts dieses Accounts wurden als verifiziert eingestuft. Die Quelle ist zuverlässig.',
    icon: '⭐'
  }],
  ['platform_badge', {
    key: 'platform_badge',
    title: 'Plattform-Info',
    shortExplanation: 'Herkunft des geprüften Posts',
    detailedExplanation: 'Zeigt an, von welcher Social-Media-Plattform der Post stammt (z.B. Twitter, Facebook, Instagram). Jede Plattform hat eigene Richtlinien zur Content-Moderation.',
    icon: '🌐'
  }],
  ['source_reliability', {
    key: 'source_reliability',
    title: 'Quellen-Vertrauen',
    shortExplanation: 'Wie vertrauenswürdig sind die Quellen?',
    detailedExplanation: 'Quellen werden bewertet nach: Redaktionellen Standards, Transparenz, Fact-Checking-Verfahren, wissenschaftlicher Grundlage und Reputation.',
    icon: '📚'
  }]
]);

export class TooltipService {
  /**
   * Get tooltip by key
   */
  static getTooltip(key: string): TooltipInfo | null {
    return TOOLTIPS.get(key) || null;
  }

  /**
   * Get tooltip for score
   */
  static getScoreTooltip(score: number): TooltipInfo {
    if (score >= 70) return TOOLTIPS.get('score_verified')!;
    if (score >= 30) return TOOLTIPS.get('score_warning')!;
    return TOOLTIPS.get('score_false')!;
  }

  /**
   * Get tooltip for account
   */
  static getAccountTooltip(trustScore: number, flagged: boolean): TooltipInfo {
    if (flagged) return TOOLTIPS.get('account_flagged')!;
    if (trustScore >= 70) return TOOLTIPS.get('account_trusted')!;
    return TOOLTIPS.get('account_flagged')!;
  }

  /**
   * Get all tooltips for a check result
   */
  static getTooltipsForResult(score: number, platform?: string, accountTrustScore?: number, flagged?: boolean): TooltipInfo[] {
    const tooltips: TooltipInfo[] = [];
    
    // Score tooltip
    tooltips.push(this.getScoreTooltip(score));
    
    // Platform tooltip
    if (platform) {
      tooltips.push(TOOLTIPS.get('platform_badge')!);
    }
    
    // Account tooltip
    if (accountTrustScore !== undefined) {
      tooltips.push(this.getAccountTooltip(accountTrustScore, flagged || false));
    }
    
    // Sources tooltip
    tooltips.push(TOOLTIPS.get('source_reliability')!);
    
    return tooltips;
  }
}
