export function formatPercentage(value: number): string {
  if (Number.isNaN(value)) return '0%';
  return `${Math.round(value)}%`;
}

export function formatScore(value: number, absent?: boolean): string {
  if (absent) return 'ABS';
  if (Number.isNaN(value)) return '—';
  return String(Math.round(value));
}

export function formatFileSize(sizeKb: number): string {
  if (sizeKb < 1024) return `${sizeKb} KB`;
  return `${(sizeKb / 1024).toFixed(1)} MB`;
}

export function formatTimestamp(value: unknown): string {
  if (!value) return 'Just now';
  if (typeof value === 'string') {
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toLocaleDateString('en-ZW', { day: '2-digit', month: 'short', year: 'numeric' });
    }
    return value;
  }
  if (typeof value === 'object' && value !== null && 'toDate' in value && typeof (value as { toDate: () => Date }).toDate === 'function') {
    return (value as { toDate: () => Date }).toDate().toLocaleDateString('en-ZW', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }
  return 'Updated';
}
