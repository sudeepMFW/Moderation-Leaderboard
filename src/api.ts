import type { LeaderboardRow, TeamsResponse } from './types';

const API_BASE = 'https://enterprise-mediafirewall-ai.millionvisions.ai:8000/leaderboard';

export async function fetchLeaderboard(start: string, end: string): Promise<LeaderboardRow[]> {
  const res = await fetch(
    `${API_BASE}/data?start=${encodeURIComponent(start)}&end=${encodeURIComponent(end)}&limit=5000`,
    { cache: 'no-store' }
  );
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export async function sendToTeams(): Promise<TeamsResponse> {
  const res = await fetch(`${API_BASE}/send-to-teams`, { method: 'POST' });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export function getDownloadUrl(type: 'pos_pos' | 'pos_neg'): string {
  return `${API_BASE}/download-csv?type=${type}`;
}
