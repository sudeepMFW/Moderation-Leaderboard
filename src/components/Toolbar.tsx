import { useState } from 'react';
import type { LeaderboardRow } from '../types';
import type { DropdownDate } from '../utils';
import { sendToTeams } from '../api';
import DownloadDropdown from './DownloadDropdown';

interface Props {
  startValue: string;
  endValue: string;
  selectedDays: string[];
  dropdownDates: DropdownDate[];
  onStartChange: (v: string) => void;
  onEndChange: (v: string) => void;
  onDaysChange: (days: string[]) => void;
  onQuery: () => void;
  rows: LeaderboardRow[];
  onAlert: (msg: string, type: 'success' | 'error') => void;
  onOpenAccuracyModal: () => void;
}

export default function Toolbar({
  startValue, endValue, selectedDays, dropdownDates,
  onStartChange, onEndChange, onDaysChange, onQuery,
  rows, onAlert, onOpenAccuracyModal,
}: Props) {
  const [sending, setSending] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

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

  const toggleDay = (day: string) => {
    let next: string[];
    if (selectedDays.includes(day)) {
      if (selectedDays.length === 1) return; // Prevent empty selection
      next = selectedDays.filter(d => d !== day);
    } else {
      next = [...selectedDays, day];
    }
    onDaysChange(next);
  };

  return (
    <div className="card toolbar">
      <div className="toolbar__filters">
        <div className="field" style={{ position: 'relative' }}>
          <label className="field__label">Select Days</label>
          <div
            className="field__input select-custom"
            style={{
              width: '180px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              userSelect: 'none',
              paddingRight: '10px',
            }}
            onClick={() => setDropdownOpen(!dropdownOpen)}
          >
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {selectedDays.length === dropdownDates.length
                ? 'All Days Selected'
                : selectedDays.length === 1
                  ? dropdownDates.find(d => d.value === selectedDays[0])?.label || selectedDays[0]
                  : `${selectedDays.length} Days Selected`}
            </span>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              style={{
                width: '12px',
                height: '12px',
                transition: 'transform 0.2s',
                transform: dropdownOpen ? 'rotate(180deg)' : 'none',
                color: 'rgba(255,255,255,0.6)',
              }}
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </div>

          {dropdownOpen && (
            <>
              <div
                style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 998 }}
                onClick={() => setDropdownOpen(false)}
              />
              <div
                className="card"
                style={{
                  position: 'absolute',
                  top: '100%',
                  left: 0,
                  width: '240px',
                  zIndex: 999,
                  marginTop: '6px',
                  background: 'rgba(10, 10, 24, 0.95)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  boxShadow: '0 10px 30px rgba(0, 0, 0, 0.5)',
                  maxHeight: '250px',
                  overflowY: 'auto',
                  padding: '8px 0',
                }}
              >
                {dropdownDates.map(d => {
                  const isChecked = selectedDays.includes(d.value);
                  return (
                    <div
                      key={d.value}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        padding: '8px 16px',
                        cursor: 'pointer',
                        transition: 'background 0.2s',
                        userSelect: 'none',
                      }}
                      className="dropdown-multiselect-item"
                      onClick={() => toggleDay(d.value)}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        readOnly
                        style={{ marginRight: '10px', cursor: 'pointer', accentColor: 'var(--accent-violet)' }}
                      />
                      <span style={{ fontSize: '0.85rem', color: isChecked ? '#fff' : 'rgba(255,255,255,0.6)' }}>
                        {d.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>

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
          className="btn btn--accuracy"
          onClick={onOpenAccuracyModal}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" />
            <path d="M9 12l2 2 4-4" />
          </svg>
          Moderation Result
        </button>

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

        <DownloadDropdown
          rows={rows}
          onAlert={onAlert}
          start={startValue}
          end={endValue}
        />
      </div>
    </div>
  );
}
