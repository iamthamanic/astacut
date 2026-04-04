"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var index_exports = {};
__export(index_exports, {
  ApiClient: () => ApiClient,
  LocalCache: () => LocalCache,
  apiClient: () => apiClient,
  inspectLinkWithClient: () => inspectLinkWithClient
});
module.exports = __toCommonJS(index_exports);

// src/client/index.ts
var import_shared = require("@astacut/shared");
var ApiClient = class {
  config;
  constructor(config = {}) {
    this.config = {
      baseUrl: config.baseUrl || import_shared.API_BASE_URL,
      timeout: config.timeout || import_shared.API_TIMEOUT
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
var import_shared2 = require("@astacut/shared");
var import_shared3 = require("@astacut/shared");
var LocalCache = class {
  cache;
  maxItems;
  ttlMs;
  constructor(maxItems = import_shared3.CACHE_MAX_ITEMS, ttlHours = import_shared3.CACHE_TTL_HOURS) {
    this.cache = /* @__PURE__ */ new Map();
    this.maxItems = maxItems;
    this.ttlMs = ttlHours * 60 * 60 * 1e3;
  }
  generateKey(input) {
    return (0, import_shared2.hashText)(input);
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
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  ApiClient,
  LocalCache,
  apiClient,
  inspectLinkWithClient
});
