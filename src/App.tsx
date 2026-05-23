import { useState, useCallback, useEffect, useMemo } from 'react';
import type { LeaderboardRow, Alert } from './types';
import { fetchLeaderboard } from './api';
import { getDropdownDates, getRangeForDay, getRangeForDays, localToISO, parseNameFromEmail, fmt } from './utils';

import StatChips from './components/StatChips';
import Toolbar from './components/Toolbar';
import AlertBanner from './components/AlertBanner';
import LeaderboardTable from './components/LeaderboardTable';
import AccuracyModal from './components/AccuracyModal';

export default function App() {
  const [rows, setRows] = useState<LeaderboardRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState('—');
  const [alert, setAlert] = useState<Alert | null>(null);
  const [isAccuracyModalOpen, setIsAccuracyModalOpen] = useState(false);
  const [sortBy, setSortBy] = useState<'speed' | 'accuracy'>('speed');

  // Generate dropdown dates list starting from May 23, 2026 to today (max 7 days)
  const dropdownDates = useMemo(() => getDropdownDates(), []);
  
  // Set default selected days to include the most recent day (today)
  const initialDay = dropdownDates.length > 0 ? dropdownDates[dropdownDates.length - 1].value : '2026-05-23';
  
  const [selectedDays, setSelectedDays] = useState<string[]>([initialDay]);
  
  const initialRange = getRangeForDay(initialDay);
  const [startVal, setStartVal] = useState(initialRange.start);
  const [endVal, setEndVal] = useState(initialRange.end);

  const activeTargetDay = useMemo(() => {
    return selectedDays.length > 0 ? selectedDays[selectedDays.length - 1] : initialDay;
  }, [selectedDays, initialDay]);

  const selectedDayLabel = useMemo(() => {
    const found = dropdownDates.find(d => d.value === activeTargetDay);
    return found ? found.label : activeTargetDay.split('-').reverse().join(' ');
  }, [dropdownDates, activeTargetDay]);

  // Derived stats
  const topModerator = rows.length > 0 ? parseNameFromEmail(rows[0].moderator) : '—';
  const totalBatches = rows.reduce((s, r) => s + r.batches, 0);
  const fastest = rows.length > 0
    ? `${fmt(Math.min(...rows.map(r => r.avg)))}s`
    : '—';

  const showAlert = useCallback((message: string, type: 'success' | 'error' | 'info') => {
    const id = Date.now();
    setAlert({ message, type, id });
    setTimeout(() => setAlert(prev => (prev?.id === id ? null : prev)), 8000);
  }, []);

  const doQuery = useCallback(async () => {
    const startISO = localToISO(startVal);
    const endISO = localToISO(endVal);
    if (!startISO || !endISO) {
      showAlert('Please select both start and end times.', 'error');
      return;
    }
    if (new Date(startISO) > new Date(endISO)) {
      showAlert('Start must be before end.', 'error');
      return;
    }
    setLoading(true);
    try {
      const data = await fetchLeaderboard(startISO, endISO, selectedDays);
      setRows(data);
      setLastUpdated(new Date().toLocaleString());
    } catch {
      showAlert('Failed to load data. Is the backend running?', 'error');
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [startVal, endVal, selectedDays, showAlert]);

  const handleDaysChange = useCallback((days: string[]) => {
    setSelectedDays(days);
    const range = getRangeForDays(days);
    setStartVal(range.start);
    setEndVal(range.end);
  }, []);

  // Auto-query on days selection change
  useEffect(() => {
    doQuery();
  }, [selectedDays, doQuery]);

  // Memoized Sorted rows based on sorting criteria
  const sortedRows = useMemo(() => {
    const cloned = [...rows];
    if (sortBy === 'accuracy') {
      return cloned.sort((a, b) => {
        const aAcc = a.moderationAccuracy ?? -1;
        const bAcc = b.moderationAccuracy ?? -1;
        if (bAcc !== aAcc) {
          return bAcc - aAcc; // Descending accuracy
        }
        return b.points - a.points; // fallback to points
      });
    } else {
      return cloned.sort((a, b) => b.points - a.points); // default: Speed/Points descending
    }
  }, [rows, sortBy]);

  // Extract unique moderator emails to pass to dropdown list
  const moderatorEmails = Array.from(new Set(rows.map(r => r.moderator)));

  return (
    <>
      {/* Ambient background orbs */}
      <div className="ambient-bg">
        <div className="ambient-orb ambient-orb--violet" />
        <div className="ambient-orb ambient-orb--cyan" />
      </div>

      <div className="app-shell">
        {/* Header */}
        <header className="header">
          <div className="header__brand">
            <div className="header__logo">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
              </svg>
            </div>
            <div>
              <h1 className="header__title">Moderation Command Center</h1>
              <p className="header__subtitle">Real-time Performance & Operations Dashboard</p>
            </div>
          </div>
          <StatChips
            topModerator={topModerator}
            totalBatches={totalBatches}
            fastestSpeed={fastest}
          />
        </header>

        {/* Toolbar */}
        <Toolbar
          startValue={startVal}
          endValue={endVal}
          selectedDays={selectedDays}
          dropdownDates={dropdownDates}
          onStartChange={setStartVal}
          onEndChange={setEndVal}
          onDaysChange={handleDaysChange}
          onQuery={doQuery}
          rows={rows}
          onAlert={showAlert}
          onOpenAccuracyModal={() => setIsAccuracyModalOpen(true)}
        />

        {/* Alert */}
        {alert && (
          <AlertBanner alert={alert} onClose={() => setAlert(null)} />
        )}

        {/* Leaderboard */}
        <LeaderboardTable
          rows={sortedRows}
          loading={loading}
          lastUpdated={lastUpdated}
          sortBy={sortBy}
          onSortChange={setSortBy}
        />

        {/* Footer Info */}
        <div className="info-bar">
          <div className="info-bar__title">📊 SCORING METHODOLOGY</div>
          <p className="info-bar__text">
            Final Points (max 100) — <em>With accuracy:</em> 30% Speed + 30% Volume + 40% Accuracy − 0.01 × <strong>Retry Count</strong>.&nbsp;
            <em>Without accuracy:</em> 50% Speed + 50% Volume − 0.01 × <strong>Retry Count</strong>.&nbsp;
            Only documents for user <strong>935</strong> are included.
          </p>
        </div>
      </div>

      {/* Accuracy Update Modal */}
      <AccuracyModal
        isOpen={isAccuracyModalOpen}
        onClose={() => setIsAccuracyModalOpen(false)}
        moderators={moderatorEmails}
        selectedDay={activeTargetDay}
        selectedDayLabel={selectedDayLabel}
        onSuccess={(msg) => {
          showAlert(msg, 'success');
          doQuery();
        }}
        onError={(msg) => showAlert(msg, 'error')}
      />
    </>
  );
}
