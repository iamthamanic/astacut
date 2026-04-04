import type {
  CheckImageResponse,
  CheckLinkResponse,
  CheckTextRequest,
  CheckTextResponse,
  InspectedLinkResult,
} from '@astacut/shared';
import { ApiClient, inspectLinkWithClient } from '@astacut/api';

// Use local worker for development
const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3333';
const mobileApiClient = new ApiClient({ baseUrl: API_URL });

export async function checkText(text: string): Promise<CheckTextResponse> {
  return mobileApiClient.checkText({ text } as CheckTextRequest);
}

export async function checkImage(imageBase64: string): Promise<CheckImageResponse> {
  return mobileApiClient.checkImage({ imageBase64 });
}

export async function checkLink(url: string): Promise<CheckLinkResponse> {
  return mobileApiClient.checkLink({ url });
}

export async function inspectLink(url: string): Promise<InspectedLinkResult> {
  return inspectLinkWithClient(mobileApiClient, { url });
}
