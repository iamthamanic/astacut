import { hashText } from '@astacut/shared';
import { CACHE_MAX_ITEMS, CACHE_TTL_HOURS } from '@astacut/shared';

interface CacheEntry<T> {
  value: T;
  timestamp: number;
}

class LocalCache<T> {
  private cache: Map<string, CacheEntry<T>>;
  private maxItems: number;
  private ttlMs: number;

  constructor(maxItems = CACHE_MAX_ITEMS, ttlHours = CACHE_TTL_HOURS) {
    this.cache = new Map();
    this.maxItems = maxItems;
    this.ttlMs = ttlHours * 60 * 60 * 1000;
  }

  private generateKey(input: string): string {
    return hashText(input);
  }

  get(key: string): T | null {
    const entry = this.cache.get(key);
    
    if (!entry) {
      return null;
    }

    // Check if expired
    if (Date.now() - entry.timestamp > this.ttlMs) {
      this.cache.delete(key);
      return null;
    }

    return entry.value;
  }

  getByText(text: string): T | null {
    const key = this.generateKey(text);
    return this.get(key);
  }

  set(key: string, value: T): void {
    // Remove oldest entry if at capacity
    if (this.cache.size >= this.maxItems && !this.cache.has(key)) {
      const firstKey = this.cache.keys().next().value;
      if (firstKey !== undefined) {
        this.cache.delete(firstKey);
      }
    }

    this.cache.set(key, {
      value,
      timestamp: Date.now()
    });
  }

  setByText(text: string, value: T): void {
    const key = this.generateKey(text);
    this.set(key, value);
  }

  has(key: string): boolean {
    const entry = this.cache.get(key);
    if (!entry) return false;
    
    // Check expiration
    if (Date.now() - entry.timestamp > this.ttlMs) {
      this.cache.delete(key);
      return false;
    }
    
    return true;
  }

  hasText(text: string): boolean {
    const key = this.generateKey(text);
    return this.has(key);
  }

  clear(): void {
    this.cache.clear();
  }

  size(): number {
    return this.cache.size;
  }

  // Clean up expired entries
  cleanup(): number {
    const now = Date.now();
    let removed = 0;
    
    for (const [key, entry] of this.cache.entries()) {
      if (now - entry.timestamp > this.ttlMs) {
        this.cache.delete(key);
        removed++;
      }
    }
    
    return removed;
  }
}

export { LocalCache };
