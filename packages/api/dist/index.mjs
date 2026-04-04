// src/client/index.ts
import { API_BASE_URL, API_TIMEOUT } from "@astacut/shared";
var ApiClient = class {
  config;
  constructor(config = {}) {
    this.config = {
      baseUrl: config.baseUrl || API_BASE_URL,
      timeout: config.timeout || API_TIMEOUT
    };
  }
  async fetchWithTimeout(url, options) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.config.timeout);
    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal
      });
      clearTimeout(timeoutId);
      return response;
    } catch (error) {
      clearTimeout(timeoutId);
      throw error;
    }
  }
  async checkText(request) {
    const response = await this.fetchWithTimeout(
      `${this.config.baseUrl}/check-text`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(request)
      }
    );
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return response.json();
  }
  async checkImage(request) {
    const response = await this.fetchWithTimeout(
      `${this.config.baseUrl}/check-image`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(request)
      }
    );
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return response.json();
  }
  async checkLink(request) {
    const response = await this.fetchWithTimeout(
      `${this.config.baseUrl}/check-link`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(request)
      }
    );
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return response.json();
  }
  async resolveLink(request) {
    const response = await this.fetchWithTimeout(
      `${this.config.baseUrl}/resolve-link`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(request)
      }
    );
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return response.json();
  }
  async inspectLink(request) {
    const response = await this.fetchWithTimeout(
      `${this.config.baseUrl}/inspect-link`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(request)
      }
    );
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return response.json();
  }
};
async function inspectLinkWithClient(client, request) {
  return client.inspectLink(request);
}
var apiClient = new ApiClient();

// src/cache/index.ts
import { hashText } from "@astacut/shared";
import { CACHE_MAX_ITEMS, CACHE_TTL_HOURS } from "@astacut/shared";
var LocalCache = class {
  cache;
  maxItems;
  ttlMs;
  constructor(maxItems = CACHE_MAX_ITEMS, ttlHours = CACHE_TTL_HOURS) {
    this.cache = /* @__PURE__ */ new Map();
    this.maxItems = maxItems;
    this.ttlMs = ttlHours * 60 * 60 * 1e3;
  }
  generateKey(input) {
    return hashText(input);
  }
  get(key) {
    const entry = this.cache.get(key);
    if (!entry) {
      return null;
    }
    if (Date.now() - entry.timestamp > this.ttlMs) {
      this.cache.delete(key);
      return null;
    }
    return entry.value;
  }
  getByText(text) {
    const key = this.generateKey(text);
    return this.get(key);
  }
  set(key, value) {
    if (this.cache.size >= this.maxItems && !this.cache.has(key)) {
      const firstKey = this.cache.keys().next().value;
      if (firstKey !== void 0) {
        this.cache.delete(firstKey);
      }
    }
    this.cache.set(key, {
      value,
      timestamp: Date.now()
    });
  }
  setByText(text, value) {
    const key = this.generateKey(text);
    this.set(key, value);
  }
  has(key) {
    const entry = this.cache.get(key);
    if (!entry) return false;
    if (Date.now() - entry.timestamp > this.ttlMs) {
      this.cache.delete(key);
      return false;
    }
    return true;
  }
  hasText(text) {
    const key = this.generateKey(text);
    return this.has(key);
  }
  clear() {
    this.cache.clear();
  }
  size() {
    return this.cache.size;
  }
  // Clean up expired entries
  cleanup() {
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
};
export {
  ApiClient,
  LocalCache,
  apiClient,
  inspectLinkWithClient
};
