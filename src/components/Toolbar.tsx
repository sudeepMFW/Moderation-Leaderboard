import { useState } from 'react';
import type { RangePreset, LeaderboardRow } from '../types';
import { sendToTeams } from '../api';
import DownloadDropdown from './DownloadDropdown';

interface Props {
  startValue: string;
  endValue: string;
  activePreset: RangePreset;
  onStartChange: (v: string) => void;
  onEndChange: (v: string) => void;
  onPreset: (p: RangePreset) => void;
  onQuery: () => void;
  rows: LeaderboardRow[];
  onAlert: (msg: string, type: 'success' | 'error') => void;
}

const presets: { key: RangePreset; label: string }[] = [
  { key: '1h', label: '1 HR' },
  { key: '2h', label: '2 HR' },
  { key: '24h', label: '24 HR' },
  { key: '7d', label: '7 DAY' },
];

export default function Toolbar({
  startValue, endValue, activePreset,
  onStartChange, onEndChange, onPreset, onQuery,
  rows, onAlert,
}: Props) {
  const [sending, setSending] = useState(false);

  const handleTeams = async () => {
    setSending(true);
    try {
      const data = await sendToTeams();
      onAlert(
        `Sent to Teams! Window: ${data.time_window}. Pos→Pos: ${data.pos_pos_count}, Pos→Neg: ${data.pos_neg_count}.`,
        'success',
      );
    } catch {
      onAlert('Failed to send to Teams. Check backend logs.', 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="card toolbar">
      <div className="toolbar__filters">
        <div className="field">
          <label className="field__label">Start</label>
          <input
            className="field__input"
            type="datetime-local"
            step="1"
            value={startValue}
            onChange={e => onStartChange(e.target.value)}
          />
        </div>

        <div className="field">
          <label className="field__label">End</label>
          <input
            className="field__input"
            type="datetime-local"
            step="1"
            value={endValue}
            onChange={e => onEndChange(e.target.value)}
          />
        </div>

        <div className="presets">
          {presets.map(p => (
            <button
              key={p.key}
              className={`preset-chip${activePreset === p.key ? ' preset-chip--active' : ''}`}
              onClick={() => onPreset(p.key)}
            >
              {p.label}
            </button>
          ))}
        </div>

        <button className="btn btn--primary" onClick={onQuery}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          Query
        </button>
      </div>

      <div className="toolbar__actions">
        <button
          className="btn btn--teams"
          disabled={sending}
          onClick={handleTeams}
        >
          {sending ? (
            <>
              <span className="spinner spinner--sm" />
              Sending…
            </>
          ) : (
            <>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
              Send to Teams
            </>
          )}
        </button>

        <DownloadDropdown rows={rows} onAlert={onAlert} />
      </div>
    </div>
  );
}
