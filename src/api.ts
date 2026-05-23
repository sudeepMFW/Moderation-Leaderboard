import type { LeaderboardRow, TeamsResponse } from './types';

const API_BASE = 'https://enterprise-mediafirewall-ai.millionvisions.ai/leaderboard';

export async function fetchLeaderboard(start: string, end: string, days?: string[]): Promise<LeaderboardRow[]> {
  let url = `${API_BASE}/data?start=${encodeURIComponent(start)}&end=${encodeURIComponent(end)}&limit=5000`;
  if (days && days.length > 0) {
    days.forEach(d => {
      url += `&day=${encodeURIComponent(d)}`;
    });
  }
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export async function sendToTeams(): Promise<TeamsResponse> {
  const res = await fetch(`${API_BASE}/send-to-teams`, { method: 'POST' });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export function getDownloadUrl(type: 'pos_pos' | 'pos_neg', start?: string, end?: string): string {
  let url = `${API_BASE}/download-csv?type=${type}`;
  if (start && end) {
    url += `&start=${encodeURIComponent(start)}&end=${encodeURIComponent(end)}`;
  }
  return url;
}

export async function updateModerationAccuracy(data: Record<string, unknown>): Promise<unknown> {
  const res = await fetch(`${API_BASE}/accuracy`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const errorBody = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(errorBody.error || `HTTP ${res.status}`);
  }
  return res.json();
}
