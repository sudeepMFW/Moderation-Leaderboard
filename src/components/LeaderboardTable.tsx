import type { LeaderboardRow } from '../types';
import { fmt, parseNameFromEmail, getInitials } from '../utils';

interface Props {
  rows: LeaderboardRow[];
  loading: boolean;
  lastUpdated: string;
}

function RankBadge({ rank }: { rank: number }) {
  if (rank === 1) return <span className="medal medal--gold">1</span>;
  if (rank === 2) return <span className="medal medal--silver">2</span>;
  if (rank === 3) return <span className="medal medal--bronze">3</span>;
  return <span className="medal medal--plain">{rank}</span>;
}

function Gauge({ value, color }: { value: number; color: string }) {
  return (
    <div className="gauge">
      <div className="gauge__row">
        <span className="gauge__val">{fmt(value)}%</span>
      </div>
      <div className="gauge__track">
        <div
          className={`gauge__fill gauge__fill--${color}`}
          style={{ width: `${Math.min(value, 100)}%` }}
        />
      </div>
    </div>
  );
}

export default function LeaderboardTable({ rows, loading, lastUpdated }: Props) {
  return (
    <div className="card lb-card">
      <div className="lb-card__header">
        <div className="lb-card__title-group">
          <svg className="lb-card__title-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
          </svg>
          <h2 className="lb-card__title">Performance Rankings</h2>
        </div>
        <div className="lb-card__sync">
          <div className="pulse-dot" />
          <span className="lb-card__sync-text">
            Last synced: <span>{lastUpdated}</span>
          </span>
        </div>
      </div>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th className="rank-cell">Rank</th>
              <th>Moderator</th>
              <th>Batches</th>
              <th>Avg Duration (s)</th>
              <th>Real Retries</th>
              <th>Volume Score</th>
              <th>Speed Score</th>
              <th>Accuracy Score</th>
              <th>Final Points</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={9} className="table-placeholder">
                  <div className="spinner" />
                  <p style={{ color: 'var(--text-muted)' }}>
                    Analyzing performance metrics…
                  </p>
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={9} className="table-placeholder">
                  <div className="empty-icon">📂</div>
                  <p style={{ fontWeight: 600 }}>No records found</p>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.78rem', marginTop: 4 }}>
                    Try expanding the time window.
                  </p>
                </td>
              </tr>
            ) : (
              rows.map(r => {
                const name = parseNameFromEmail(r.moderator);
                return (
                  <tr key={r.moderator}>
                    <td className="rank-cell">
                      <RankBadge rank={r.rank} />
                    </td>
                    <td>
                      <div className="profile">
                        <div className="profile__avatar">{getInitials(name)}</div>
                        <div>
                          <div className="profile__name">{name}</div>
                          <div className="profile__email">{r.moderator}</div>
                        </div>
                      </div>
                    </td>
                    <td><span className="tag">{r.batches}</span></td>
                    <td><span className="tag">{fmt(r.avg)}s</span></td>
                    <td><span className="tag">{r.realRetries}</span></td>
                    <td><Gauge value={r.batchesScore} color="cyan" /></td>
                    <td><Gauge value={r.avgScore} color="violet" /></td>
                    <td><Gauge value={r.retryScore} color="green" /></td>
                    <td><span className="score">{fmt(r.points)}</span></td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
