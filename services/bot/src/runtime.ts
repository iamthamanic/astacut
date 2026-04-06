import { ApiClient } from '@astacut/api';

const botToken = process.env.TELEGRAM_BOT_TOKEN;

if (!botToken) {
  throw new Error('TELEGRAM_BOT_TOKEN is required to start the Astacut bot.');
}

const ASTACUT_API_URL = process.env.ASTACUT_API_URL || 'http://localhost:3333';
const WEBHOOK_URL = process.env.WEBHOOK_URL || 'https://astacut-api.your-worker.workers.dev/webhook';
const botApiClient = new ApiClient({ baseUrl: ASTACUT_API_URL });
const BOT_TOKEN: string = botToken;

export { ASTACUT_API_URL, BOT_TOKEN, WEBHOOK_URL, botApiClient };
