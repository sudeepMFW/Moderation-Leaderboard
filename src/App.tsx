import { useState, useCallback, useEffect } from 'react';
import type { LeaderboardRow, Alert, RangePreset } from './types';
import { fetchLeaderboard } from './api';
import { getRangeFromPreset, localToISO, parseNameFromEmail, fmt } from './utils';

import StatChips from './components/StatChips';
import Toolbar from './components/Toolbar';
import AlertBanner from './components/AlertBanner';
import LeaderboardTable from './components/LeaderboardTable';

export default function App() {
  const [rows, setRows] = useState<LeaderboardRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState('—');
  const [alert, setAlert] = useState<Alert | null>(null);

  const [activePreset, setActivePreset] = useState<RangePreset>('24h');
  const initial = getRangeFromPreset('24h');
  const [startVal, setStartVal] = useState(initial.start);
  const [endVal, setEndVal] = useState(initial.end);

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
      const data = await fetchLeaderboard(startISO, endISO);
      setRows(data);
      setLastUpdated(new Date().toLocaleString());
    } catch {
      showAlert('Failed to load data. Is the backend running?', 'error');
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [startVal, endVal, showAlert]);

  const handlePreset = useCallback((p: RangePreset) => {
    setActivePreset(p);
    const range = getRangeFromPreset(p);
    setStartVal(range.start);
    setEndVal(range.end);
  }, []);

  // Auto-query on preset change
  useEffect(() => {
    doQuery();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activePreset]);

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
          activePreset={activePreset}
          onStartChange={setStartVal}
          onEndChange={setEndVal}
          onPreset={handlePreset}
          onQuery={doQuery}
          rows={rows}
          onAlert={showAlert}
        />

        {/* Alert */}
        {alert && (
          <AlertBanner alert={alert} onClose={() => setAlert(null)} />
        )}

        {/* Leaderboard */}
        <LeaderboardTable
          rows={rows}
          loading={loading}
          lastUpdated={lastUpdated}
        />

        {/* Footer Info */}
        <div className="info-bar">
          <div className="info-bar__title">📊 SCORING METHODOLOGY</div>
          <p className="info-bar__text">
            Final Points = <strong>40% Volume</strong> (batch count share)
            + <strong>40% Speed</strong> (inverse avg duration)
            + <strong>20% Accuracy</strong> (inverse retry rate).
            Only documents for user <strong>935</strong> are included.
          </p>
        </div>
      </div>
    </>
  );
}
