import type { CheckTextRequest, CheckTextResponse } from '@astacut/shared';
import { API_BASE_URL } from '@astacut/shared';

// Use local worker for development
const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8787';

export async function checkText(text: string): Promise<CheckTextResponse> {
  const response = await fetch(`${API_URL}/check-text`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ text } as CheckTextRequest),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`API error: ${error}`);
  }

  return response.json();
}

export async function checkImage(imageBase64: string): Promise<unknown> {
  const response = await fetch(`${API_URL}/check-image`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ imageBase64 }),
  });

  if (!response.ok) {
    throw new Error('API error');
  }

  return response.json();
}

export async function checkLink(url: string): Promise<unknown> {
  const response = await fetch(`${API_URL}/check-link`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ url }),
  });

  if (!response.ok) {
    throw new Error('API error');
  }

  return response.json();
}
