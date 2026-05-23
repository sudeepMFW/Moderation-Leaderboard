import { useState, useEffect, useRef } from 'react';
import { getDownloadUrl } from '../api';
import { exportTableToCSV } from '../utils';
import type { LeaderboardRow } from '../types';

interface Props {
  rows: LeaderboardRow[];
  onAlert: (msg: string, type: 'success' | 'error') => void;
  start?: string;
  end?: string;
}

export default function DownloadDropdown({ rows, onAlert, start, end }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('click', handler);
    return () => document.removeEventListener('click', handler);
  }, []);

  return (
    <div className="dropdown" ref={ref}>
      <button className="btn btn--ghost" onClick={() => setOpen(o => !o)}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
        </svg>
        Download
        <svg
          viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
          className={`dropdown__chevron${open ? ' dropdown__chevron--open' : ''}`}
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {open && (
        <div className="dropdown__menu">
          <button
            className="dropdown__item"
            onClick={() => {
              window.location.href = getDownloadUrl('pos_pos', start, end);
              setOpen(false);
              onAlert('Downloading Positive→Positive CSV…', 'success');
            }}
          >
            <span className="dropdown__item-icon">🟢</span>
            <div className="dropdown__item-text">
              <span className="dropdown__item-title">Positive → Positive CSV</span>
              <span className="dropdown__item-desc">Selected time range verified matches</span>
            </div>
          </button>

          <button
            className="dropdown__item"
            onClick={() => {
              window.location.href = getDownloadUrl('pos_neg', start, end);
              setOpen(false);
              onAlert('Downloading Positive→Negative CSV…', 'success');
            }}
          >
            <span className="dropdown__item-icon">🔴</span>
            <div className="dropdown__item-text">
              <span className="dropdown__item-title">Positive → Negative CSV</span>
              <span className="dropdown__item-desc">Selected time range mismatch adjustments</span>
            </div>
          </button>

          <div className="dropdown__divider" />

          <button
            className="dropdown__item"
            onClick={() => {
              if (!rows.length) {
                onAlert('No data loaded to export.', 'error');
              } else {
                exportTableToCSV(rows);
                onAlert('Exported leaderboard table to CSV!', 'success');
              }
              setOpen(false);
            }}
          >
            <span className="dropdown__item-icon">🏆</span>
            <div className="dropdown__item-text">
              <span className="dropdown__item-title">Export Leaderboard Table</span>
              <span className="dropdown__item-desc">Current queried grid as CSV</span>
            </div>
          </button>
        </div>
      )}
    </div>
  );
}
