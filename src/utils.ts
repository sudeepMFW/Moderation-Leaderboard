import type { RangePreset } from './types';

export function fmt(n: number | null | undefined): string {
  if (n == null || Number.isNaN(n)) return '—';
  return (Math.round(n * 100) / 100).toFixed(2);
}

export function parseNameFromEmail(email: string): string {
  if (!email) return '—';
  const lower = email.toLowerCase();
  const dotMedia = lower.indexOf('.media');
  const dot = lower.indexOf('.');
  let parsed = email;

  if (dotMedia > 0) parsed = email.slice(0, dotMedia);
  else if (dot > 0) parsed = email.slice(0, dot);

  const upper = parsed.toUpperCase();
  return upper === 'MANO' ? 'MANO' : upper;
}

export function getInitials(name: string): string {
  return name.slice(0, 2).toUpperCase();
}

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

function toLocalInput(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export function getRangeFromPreset(preset: RangePreset): { start: string; end: string } {
  const end = new Date();
  const start = new Date(end);

  switch (preset) {
    case '1h': start.setHours(end.getHours() - 1); break;
    case '2h': start.setHours(end.getHours() - 2); break;
    case '24h': start.setHours(end.getHours() - 24); break;
    case '7d': start.setDate(end.getDate() - 7); break;
  }

  return { start: toLocalInput(start), end: toLocalInput(end) };
}

export function localToISO(val: string): string | null {
  if (!val) return null;
  const d = new Date(val);
  if (isNaN(d.getTime())) return null;
  return d.toISOString();
}

export function exportTableToCSV(rows: { rank: number; moderator: string; batches: number; avg: number; realRetries: number; batchesScore: number; avgScore: number; retryScore: number; points: number }[]): void {
  const headers = ['Rank', 'Moderator', 'Name', 'Batches', 'Avg Duration (s)', 'Real Retries', 'Volume Score', 'Speed Score', 'Accuracy Score', 'Final Points'];
  const csvRows = [headers.join(',')];

  rows.forEach(r => {
    csvRows.push([
      r.rank,
      `"${r.moderator}"`,
      `"${parseNameFromEmail(r.moderator)}"`,
      r.batches,
      fmt(r.avg),
      r.realRetries,
      fmt(r.batchesScore),
      fmt(r.avgScore),
      fmt(r.retryScore),
      fmt(r.points),
    ].join(','));
  });

  const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `leaderboard_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
