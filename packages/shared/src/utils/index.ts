// Utility functions for Astacut

/**
 * Generate a hash from text for deduplication
 */
export function hashText(text: string): string {
  let hash = 0;
  const normalized = text.toLowerCase().trim().replace(/\s+/g, ' ');
  for (let i = 0; i < normalized.length; i++) {
    const char = normalized.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash).toString(16).padStart(12, '0');
}

/**
 * Calculate a simple embedding similarity (cosine)
 * In production this would use proper vector embeddings
 */
export function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length) return 0;
  
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  
  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  
  if (normA === 0 || normB === 0) return 0;
  
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

/**
 * Extract domain from URL
 */
export function extractDomain(url: string): string | null {
  try {
    const urlObj = new URL(url.startsWith('http') ? url : `https://${url}`);
    return urlObj.hostname.replace(/^www\./, '');
  } catch {
    return null;
  }
}

/**
 * Format score for display
 */
export function formatScore(score: number): string {
  return `${Math.round(score)}%`;
}

/**
 * Get color for trust score
 */
export function getScoreColor(score: number): string {
  if (score >= 70) return '#10B981'; // success
  if (score >= 30) return '#F59E0B'; // warning
  return '#EF4444'; // danger
}

/**
 * Truncate text with ellipsis
 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - 3) + '...';
}

/**
 * Sanitize text input
 */
export function sanitizeText(text: string): string {
  return text
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, 5000); // Max 5000 chars
}

/**
 * Simple delay function
 */
export function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Generate a deterministic embedding vector (mock for now)
 * In production: use sentence-transformers
 */
export function generateEmbedding(text: string): number[] {
  const normalized = text.toLowerCase().trim();
  const vector = new Array(384).fill(0);
  
  // Simple hash-based embedding for demo
  for (let i = 0; i < normalized.length; i++) {
    const char = normalized.charCodeAt(i) % 384;
    vector[char] += normalized.charCodeAt(i) / 1000;
  }
  
  // Normalize
  const magnitude = Math.sqrt(vector.reduce((sum, v) => sum + v * v, 0));
  if (magnitude > 0) {
    return vector.map(v => v / magnitude);
  }
  
  return vector;
}
