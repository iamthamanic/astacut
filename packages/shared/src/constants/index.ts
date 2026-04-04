// Constants for Astacut

export const APP_NAME = 'Astacut';
export const APP_VERSION = '1.0.0';
export const APP_DESCRIPTION = 'Faktencheck-Tool gegen Falschinformationen';

// API Configuration
export const API_BASE_URL = process.env.ASTACUT_API_URL || 'https://api.astacut.app';
export const API_TIMEOUT = 10000; // 10 seconds

// Cache Configuration
export const CACHE_MAX_ITEMS = 100;
export const CACHE_TTL_HOURS = 24;

// Score Thresholds
export const SCORE_THRESHOLDS = {
  HIGH: 70,
  MEDIUM: 30,
  LOW: 0
} as const;

// Text Limits
export const MAX_TEXT_LENGTH = 5000;
export const MIN_TEXT_LENGTH = 10;

// Categories
export const CLAIM_CATEGORIES = [
  'politics',
  'health',
  'science',
  'social',
  'technology',
  'environment',
  'economy',
  'other'
] as const;

// Supported Languages
export const SUPPORTED_LANGUAGES = ['de', 'en', 'fr', 'es', 'it'] as const;
export const DEFAULT_LANGUAGE = 'de';

// Error Messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Netzwerkfehler. Bitte überprüfe deine Verbindung.',
  TIMEOUT_ERROR: 'Anfrage hat zu lange gedauert. Bitte versuche es erneut.',
  INVALID_INPUT: 'Ungültige Eingabe. Bitte überprüfe deine Daten.',
  SERVER_ERROR: 'Serverfehler. Bitte versuche es später erneut.',
  UNKNOWN_ERROR: 'Ein unbekannter Fehler ist aufgetreten.',
  TOO_SHORT: 'Text ist zu kurz. Mindestens 10 Zeichen erforderlich.',
  TOO_LONG: 'Text ist zu lang. Maximal 5000 Zeichen erlaubt.'
} as const;

// UI Constants
export const UI = {
  MAX_SOURCES_DISPLAYED: 5,
  ANIMATION_DURATION_MS: 300,
  DEBOUNCE_MS: 300,
  SCORE_UPDATE_INTERVAL_MS: 100
} as const;

// Feature Flags
export const FEATURES = {
  ENABLE_ANALYTICS: false,
  ENABLE_OFFLINE_MODE: true,
  ENABLE_FEEDBACK: true,
  ENABLE_DARK_MODE: false // Coming in Phase 4
} as const;

// Domain Reputation Sources
export const TRUSTED_DOMAINS = [
  'wikipedia.org',
  'bbc.com',
  'reuters.com',
  'apnews.com',
  'factcheck.org',
  'snopes.com',
  'politifact.com',
  'dpa-factchecking.com',
  'correctiv.org'
] as const;

export const UNTRUSTED_DOMAIN_PATTERNS = [
  /fake/i,
  /clickbait/i,
  /conspiracy/i,
  /hoax/i
] as const;
