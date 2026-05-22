interface Props {
  topModerator: string;
  totalBatches: number;
  fastestSpeed: string;
}

export default function StatChips({ topModerator, totalBatches, fastestSpeed }: Props) {
  return (
    <div className="stat-chips">
      <div className="stat-chip">
        <div className="stat-chip__icon stat-chip__icon--gold">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="8" r="7" />
            <polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88" />
          </svg>
        </div>
        <div>
          <div className="stat-chip__label">Top Moderator</div>
          <div className="stat-chip__value">{topModerator}</div>
        </div>
      </div>

      <div className="stat-chip">
        <div className="stat-chip__icon stat-chip__icon--cyan">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
          </svg>
        </div>
        <div>
          <div className="stat-chip__label">Total Batches</div>
          <div className="stat-chip__value">{totalBatches.toLocaleString()}</div>
        </div>
      </div>

      <div className="stat-chip">
        <div className="stat-chip__icon stat-chip__icon--violet">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
        </div>
        <div>
          <div className="stat-chip__label">Fastest Speed</div>
          <div className="stat-chip__value">{fastestSpeed}</div>
        </div>
      </div>
    </div>
  );
}
