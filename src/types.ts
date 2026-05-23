export interface LeaderboardRow {
  rank: number;
  moderator: string;
  name: string;
  batches: number;
  avg: number;
  retryCount: number;
  batchesScore: number;
  avgScore: number;
  retryScore: number;
  points: number;
  moderationAccuracy: number | null;
  batchesModerated: number;
  batchesCorrect: number;
}

export interface TeamsResponse {
  message: string;
  status_code: number;
  time_window: string;
  pos_pos_count: number;
  pos_neg_count: number;
  pos_pos_url: string;
  pos_neg_url: string;
}

export type AlertType = 'success' | 'error' | 'info';

export interface Alert {
  message: string;
  type: AlertType;
  id: number;
}

