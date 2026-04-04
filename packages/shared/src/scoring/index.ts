// Scoring logic for claims

import { cosineSimilarity, generateEmbedding, extractDomain } from '../utils';
import type { Claim, Source, TrustLevel } from '../types';

export interface ScoringResult {
  score: number;
  confidence: number;
  reasons: string[];
}

/**
 * Calculate trust score for a text claim
 */
export function calculateTextScore(
  inputText: string,
  similarClaims: Claim[]
): ScoringResult {
  const reasons: string[] = [];
  
  if (similarClaims.length === 0) {
    return {
      score: 50,
      confidence: 0.2,
      reasons: ['Keine ähnlichen Behauptungen in der Datenbank gefunden']
    };
  }
  
  // Get the most similar claim
  const topMatch = similarClaims[0];
  let score = topMatch.confidenceScore;
  
  // Adjust based on verified status
  switch (topMatch.verifiedStatus) {
    case 'true':
      reasons.push('Behauptung ist in unserer Datenbank als wahr verifiziert');
      break;
    case 'false':
      score = Math.max(0, score - 30);
      reasons.push('Behauptung ist als falsch/Falschmeldung eingestuft');
      break;
    case 'misleading':
      score = Math.max(0, score - 20);
      reasons.push('Behauptung ist irreführend oder verzerrt');
      break;
    default:
      reasons.push('Teilweise bekannte Behauptung, aber nicht vollständig verifiziert');
  }
  
  // Adjust based on source reliability
  const avgSourceReliability = topMatch.sources.length > 0
    ? topMatch.sources.reduce((sum, s) => sum + s.reliabilityScore, 0) / topMatch.sources.length
    : 50;
  
  score = Math.round((score * 0.7) + (avgSourceReliability * 0.3));
  
  if (topMatch.sources.length > 0) {
    reasons.push(`${topMatch.sources.length} Quelle(n) gefunden`);
  }
  
  return {
    score,
    confidence: similarClaims.length > 1 ? 0.8 : 0.5,
    reasons
  };
}

/**
 * Calculate domain trust score
 */
export function calculateDomainScore(
  domain: string,
  knownDomains: Map<string, { trustScore: number; reportCount: number }>
): ScoringResult {
  const domainData = knownDomains.get(domain);
  
  if (!domainData) {
    return {
      score: 40,
      confidence: 0.3,
      reasons: ['Unbekannte Domain', 'Keine Reputationsdaten verfügbar']
    };
  }
  
  const reasons: string[] = [];
  let score = domainData.trustScore;
  
  if (domainData.reportCount > 10) {
    score = Math.max(0, score - 20);
    reasons.push(`${domainData.reportCount} Nutzer haben diese Domain gemeldet`);
  }
  
  if (score < 30) {
    reasons.push('Domain hat schlechte Reputation');
  } else if (score > 70) {
    reasons.push('Domain ist vertrauenswürdig');
  }
  
  return {
    score,
    confidence: 0.7,
    reasons
  };
}

/**
 * Calculate image score
 */
export function calculateImageScore(
  phash: string | null,
  knownImages: Map<string, { status: string; firstSeen: string }>
): ScoringResult {
  if (!phash || !knownImages.has(phash)) {
    return {
      score: 50,
      confidence: 0.2,
      reasons: ['Bild nicht in Datenbank bekannt']
    };
  }
  
  const imageData = knownImages.get(phash)!;
  const reasons: string[] = [];
  let score = 50;
  
  switch (imageData.status) {
    case 'known_fake':
      score = 15;
      reasons.push('Bekanntes gefälschtes Bild');
      if (imageData.firstSeen) {
        reasons.push(`Erstmals gesehen: ${imageData.firstSeen}`);
      }
      break;
    case 'known_real':
      score = 85;
      reasons.push('Bekanntes authentisches Bild');
      break;
    case 'modified':
      score = 30;
      reasons.push('Bild wurde manipuliert oder verfälscht');
      break;
    default:
      reasons.push('Bild bekannt, aber Status unklar');
  }
  
  return {
    score,
    confidence: 0.8,
    reasons
  };
}

/**
 * Get human-readable explanation
 */
export function getScoreExplanation(score: number): string {
  if (score >= 80) {
    return 'Hoch vertrauenswürdig - Mehrere verifizierte Quellen bestätigen diese Information';
  }
  if (score >= 60) {
    return 'Wahrscheinlich korrekt - Einige Quellen bestätigen, aber mit Einschränkungen';
  }
  if (score >= 40) {
    return 'Unsicher - Widersprüchliche Informationen oder unzureichende Daten';
  }
  if (score >= 20) {
    return 'Wahrscheinlich falsch - Mehrere Anzeichen für Fehlinformation';
  }
  return 'Nicht vertrauenswürdig - Bekannte Falschinformation oder Desinformation';
}

/**
 * Get emoji for score
 */
export function getScoreEmoji(score: number): string {
  if (score >= 70) return '✅';
  if (score >= 30) return '⚠️';
  return '🚫';
}

/**
 * Get trust level label
 */
export function getTrustLevelLabel(score: number): string {
  if (score >= 70) return 'HOCH';
  if (score >= 30) return 'MITTEL';
  if (score >= 0) return 'NIEDRIG';
  return 'UNBEKANNT';
}
