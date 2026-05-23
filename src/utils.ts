import type { LeaderboardRow } from './types';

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



export interface DropdownDate {
  value: string; // YYYY-MM-DD
  label: string; // DD MM YYYY
}

export function getDropdownDates(): DropdownDate[] {
  // Start on 23 05 2026 (Month is 0-indexed, so 4 is May)
  const start = new Date(2026, 4, 23);
  const today = new Date();
  
  const startNormalized = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  const todayNormalized = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  
  const dates: DropdownDate[] = [];
  const current = new Date(startNormalized);
  
  while (current <= todayNormalized) {
    const year = current.getFullYear();
    const month = String(current.getMonth() + 1).padStart(2, '0');
    const date = String(current.getDate()).padStart(2, '0');
    
    dates.push({
      value: `${year}-${month}-${date}`,
      label: `${date} ${month} ${year}`,
    });
    
    current.setDate(current.getDate() + 1);
  }
  
  if (dates.length > 7) {
    return dates.slice(dates.length - 7);
  }
  return dates;
}

export function getRangeForDay(dayStr: string): { start: string; end: string } {
  return {
    start: `${dayStr}T00:00:00`,
    end: `${dayStr}T23:59:59`,
  };
}

export function getRangeForDays(dayStrs: string[]): { start: string; end: string } {
  if (dayStrs.length === 0) {
    const today = new Date().toISOString().slice(0, 10);
    return {
      start: `${today}T00:00:00`,
      end: `${today}T23:59:59`,
    };
  }
  const sorted = [...dayStrs].sort();
  const earliest = sorted[0];
  const latest = sorted[sorted.length - 1];
  return {
    start: `${earliest}T00:00:00`,
    end: `${latest}T23:59:59`,
  };
}

export function localToISO(val: string): string | null {
  if (!val) return null;
  const d = new Date(val);
  if (isNaN(d.getTime())) return null;
  return d.toISOString();
}

export function exportTableToCSV(rows: LeaderboardRow[]): void {
  const headers = ['Rank', 'Moderator', 'Name', 'Batches', 'Volume Score', 'Avg Duration (s)', 'Retry Count', 'Speed Score', 'Moderation Accuracy', 'Final Points'];
  const csvRows = [headers.join(',')];

  rows.forEach(r => {
    csvRows.push([
      r.rank,
      `"${r.moderator}"`,
      `"${parseNameFromEmail(r.moderator)}"`,
      r.batches,
      fmt(r.batchesScore),
      fmt(r.avg),
      r.retryCount,
      fmt(r.avgScore),
      r.moderationAccuracy !== null ? `${fmt(r.moderationAccuracy)}%` : '—',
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
