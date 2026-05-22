export interface LeaderboardRow {
  rank: number;
  moderator: string;
  name: string;
  batches: number;
  avg: number;
  realRetries: number;
  batchesScore: number;
  avgScore: number;
  retryScore: number;
  points: number;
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

export type RangePreset = '1h' | '2h' | '24h' | '7d';
