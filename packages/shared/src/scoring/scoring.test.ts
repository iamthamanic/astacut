import { describe, it, expect } from 'vitest';
import {
  calculateTextScore,
  calculateDomainScore,
  calculateImageScore,
  getScoreExplanation,
  getScoreEmoji,
  getTrustLevelLabel
} from './index';
import type { Claim } from '../types';

describe('Scoring', () => {
  describe('calculateTextScore', () => {
    it('returns unknown for empty claims', () => {
      const result = calculateTextScore('test text', []);
      expect(result.score).toBe(50);
      expect(result.confidence).toBe(0.2);
    });

    it('adjusts score for false claims', () => {
      const claim: Claim = {
        id: 'test',
        textContent: 'Test',
        category: 'health',
        verifiedStatus: 'false',
        confidenceScore: 50,
        firstSeenAt: '2024-01-01',
        updatedAt: '2024-01-01',
        sources: []
      };
      const result = calculateTextScore('test', [claim]);
      expect(result.score).toBeLessThan(50);
    });

    it('keeps high score for verified claims', () => {
      const claim: Claim = {
        id: 'test',
        textContent: 'Test',
        category: 'science',
        verifiedStatus: 'true',
        confidenceScore: 90,
        firstSeenAt: '2024-01-01',
        updatedAt: '2024-01-01',
        sources: [{ id: 'src1', name: 'Wiki', url: null, reliabilityScore: 95, publishedAt: null }]
      };
      const result = calculateTextScore('test', [claim]);
      expect(result.score).toBeGreaterThan(70);
    });
  });

  describe('calculateDomainScore', () => {
    it('returns low score for unknown domain', () => {
      const domains = new Map();
      const result = calculateDomainScore('unknown.com', domains);
      expect(result.score).toBe(40);
    });

    it('returns high score for trusted domain', () => {
      const domains = new Map([['trusted.com', { trustScore: 90, reportCount: 0 }]]);
      const result = calculateDomainScore('trusted.com', domains);
      expect(result.score).toBe(90);
    });

    it('reduces score for reported domain', () => {
      const domains = new Map([['reported.com', { trustScore: 50, reportCount: 15 }]]);
      const result = calculateDomainScore('reported.com', domains);
      expect(result.score).toBeLessThan(50);
    });
  });

  describe('getScoreExplanation', () => {
    it('returns positive message for high scores', () => {
      expect(getScoreExplanation(80)).toContain('vertrauenswürdig');
    });

    it('returns warning message for low scores', () => {
      expect(getScoreExplanation(20)).toContain('falsch');
    });
  });

  describe('getScoreEmoji', () => {
    it('returns checkmark for high scores', () => {
      expect(getScoreEmoji(80)).toBe('✅');
    });

    it('returns warning for medium scores', () => {
      expect(getScoreEmoji(50)).toBe('⚠️');
    });

    it('returns ban for low scores', () => {
      expect(getScoreEmoji(20)).toBe('🚫');
    });
  });
});
