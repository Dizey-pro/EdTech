import { FIELD_LIMITS } from './constants';

export function sanitizeId(raw: string): string {
  return raw
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, FIELD_LIMITS.ID_MAX);
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) && email.trim().length <= 254;
}

export function clampScore(val: number): number {
  if (Number.isNaN(val)) return 0;
  return Math.min(100, Math.max(0, Math.round(val)));
}

export function truncateText(text: string, maxLen: number): string {
  const cleaned = text.trim();
  if (cleaned.length <= maxLen) return cleaned;
  return cleaned.slice(0, maxLen);
}

export function generateDocId(prefix: string): string {
  const cleanPrefix = sanitizeId(prefix) || 'doc';
  const rand = Math.random().toString(36).slice(2, 8);
  const ts = Date.now().toString(36);
  return `${cleanPrefix}_${ts}_${rand}`.slice(0, FIELD_LIMITS.ID_MAX);
}
