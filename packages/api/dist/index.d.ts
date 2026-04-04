import { CheckTextRequest, CheckTextResponse, CheckImageRequest, CheckImageResponse, CheckLinkRequest, CheckLinkResponse } from '@astacut/shared';

interface ApiConfig {
    baseUrl: string;
    timeout: number;
}
declare class ApiClient {
    private config;
    constructor(config?: Partial<ApiConfig>);
    private fetchWithTimeout;
    checkText(request: CheckTextRequest): Promise<CheckTextResponse>;
    checkImage(request: CheckImageRequest): Promise<CheckImageResponse>;
    checkLink(request: CheckLinkRequest): Promise<CheckLinkResponse>;
}
declare const apiClient: ApiClient;

declare class LocalCache<T> {
    private cache;
    private maxItems;
    private ttlMs;
    constructor(maxItems?: number, ttlHours?: number);
    private generateKey;
    get(key: string): T | null;
    getByText(text: string): T | null;
    set(key: string, value: T): void;
    setByText(text: string, value: T): void;
    has(key: string): boolean;
    hasText(text: string): boolean;
    clear(): void;
    size(): number;
    cleanup(): number;
}

export { ApiClient, LocalCache, apiClient };
