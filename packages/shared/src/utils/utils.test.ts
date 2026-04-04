import { describe, it, expect } from 'vitest';
import {
  hashText,
  extractDomain,
  formatScore,
  getScoreColor,
  truncate,
  sanitizeText
} from './index';

describe('Utils', () => {
  describe('hashText', () => {
    it('returns consistent hash for same text', () => {
      const hash1 = hashText('Hello World');
      const hash2 = hashText('Hello World');
      expect(hash1).toBe(hash2);
    });

    it('returns different hash for different text', () => {
      const hash1 = hashText('Hello');
      const hash2 = hashText('World');
      expect(hash1).not.toBe(hash2);
    });

    it('normalizes whitespace', () => {
      const hash1 = hashText('Hello  World');
      const hash2 = hashText('Hello World');
      expect(hash1).toBe(hash2);
    });
  });

  describe('extractDomain', () => {
    it('extracts domain from URL', () => {
      expect(extractDomain('https://example.com/path')).toBe('example.com');
    });

    it('removes www prefix', () => {
      expect(extractDomain('https://www.example.com')).toBe('example.com');
    });

    it('handles domain without protocol', () => {
      expect(extractDomain('example.com')).toBe('example.com');
    });

    it('returns null for invalid URL', () => {
      expect(extractDomain('not a url')).toBeNull();
    });
  });

  describe('formatScore', () => {
    it('formats score as percentage', () => {
      expect(formatScore(75.5)).toBe('76%');
    });

    it('handles zero', () => {
      expect(formatScore(0)).toBe('0%');
    });
  });

  describe('getScoreColor', () => {
    it('returns green for high scores', () => {
      expect(getScoreColor(80)).toBe('#10B981');
    });

    it('returns yellow for medium scores', () => {
      expect(getScoreColor(50)).toBe('#F59E0B');
    });

    it('returns red for low scores', () => {
      expect(getScoreColor(20)).toBe('#EF4444');
    });
  });

  describe('truncate', () => {
    it('returns original if under limit', () => {
      expect(truncate('Hello', 10)).toBe('Hello');
    });

    it('truncates with ellipsis if over limit', () => {
      expect(truncate('Hello World', 8)).toBe('Hello...');
    });
  });

  describe('sanitizeText', () => {
    it('removes HTML brackets', () => {
      expect(sanitizeText('<script>alert(1)</script>')).toBe('scriptalert(1)/script');
    });

    it('trims whitespace', () => {
      expect(sanitizeText('  hello  ')).toBe('hello');
    });

    it('limits length', () => {
      const long = 'a'.repeat(10000);
      expect(sanitizeText(long).length).toBe(5000);
    });
  });
});
