import type {
  CheckTextRequest,
  CheckTextResponse,
  CheckImageRequest,
  CheckImageResponse,
  CheckLinkRequest,
  CheckLinkResponse,
  InspectLinkRequest,
  InspectedLinkResult,
  ResolveLinkRequest,
  ResolveLinkResponse
} from '@astacut/shared';
import { API_BASE_URL, API_TIMEOUT } from '@astacut/shared';

interface ApiConfig {
  baseUrl: string;
  timeout: number;
}

class ApiClient {
  private config: ApiConfig;

  constructor(config: Partial<ApiConfig> = {}) {
    this.config = {
      baseUrl: config.baseUrl || API_BASE_URL,
      timeout: config.timeout || API_TIMEOUT
    };
  }

  private async fetchWithTimeout(
    url: string,
    options: RequestInit
  ): Promise<Response> {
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

  async checkText(request: CheckTextRequest): Promise<CheckTextResponse> {
    const response = await this.fetchWithTimeout(
      `${this.config.baseUrl}/check-text`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(request)
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return response.json() as Promise<CheckTextResponse>;
  }

  async checkImage(request: CheckImageRequest): Promise<CheckImageResponse> {
    const response = await this.fetchWithTimeout(
      `${this.config.baseUrl}/check-image`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(request)
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return response.json() as Promise<CheckImageResponse>;
  }

  async checkLink(request: CheckLinkRequest): Promise<CheckLinkResponse> {
    const response = await this.fetchWithTimeout(
      `${this.config.baseUrl}/check-link`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(request)
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return response.json() as Promise<CheckLinkResponse>;
  }

  async resolveLink(request: ResolveLinkRequest): Promise<ResolveLinkResponse> {
    const response = await this.fetchWithTimeout(
      `${this.config.baseUrl}/resolve-link`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(request)
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return response.json() as Promise<ResolveLinkResponse>;
  }

  async inspectLink(request: InspectLinkRequest): Promise<InspectedLinkResult> {
    const response = await this.fetchWithTimeout(
      `${this.config.baseUrl}/inspect-link`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(request)
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return response.json() as Promise<InspectedLinkResult>;
  }
}

async function inspectLinkWithClient(
  client: Pick<ApiClient, 'inspectLink'>,
  request: InspectLinkRequest
): Promise<InspectedLinkResult> {
  return client.inspectLink(request);
}

export const apiClient = new ApiClient();
export { ApiClient, inspectLinkWithClient };
