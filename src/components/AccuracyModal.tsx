import { useState, useEffect } from 'react';
import { updateModerationAccuracy } from '../api';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  moderators: string[];
  selectedDay: string; // The currently selected day, e.g. "2026-05-23"
  selectedDayLabel: string; // The formatted label, e.g. "23 05 2026"
  onSuccess: (msg: string) => void;
  onError: (msg: string) => void;
}

export default function AccuracyModal({ isOpen, onClose, moderators, selectedDay, selectedDayLabel, onSuccess, onError }: Props) {
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [selectedModerator, setSelectedModerator] = useState('');
  const [batchesModerated, setBatchesModerated] = useState('');
  const [batchesCorrect, setBatchesCorrect] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Set default selected moderator when list changes
  useEffect(() => {
    if (moderators.length > 0 && !selectedModerator) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSelectedModerator(moderators[0]);
    }
  }, [moderators, selectedModerator]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!adminEmail || !adminPassword) {
      onError('Admin email and password are required.');
      return;
    }

    if (!selectedModerator) {
      onError('Please select a moderator.');
      return;
    }

    const moderated = parseInt(batchesModerated, 10);
    const correct = parseInt(batchesCorrect, 10);

    if (isNaN(moderated) || moderated < 0) {
      onError('Batches Moderated must be a non-negative number.');
      return;
    }

    if (isNaN(correct) || correct < 0) {
      onError('Batches Correct must be a non-negative number.');
      return;
    }

    if (correct > moderated) {
      onError('Batches Correct cannot exceed Batches Moderated.');
      return;
    }

    setSubmitting(true);
    try {
      await updateModerationAccuracy({
        admin_email: adminEmail,
        admin_password: adminPassword,
        moderator_email: selectedModerator,
        batches_moderated: moderated,
        batches_correct: correct,
        day: selectedDay,
      });
      onSuccess(`Successfully added results for ${selectedModerator}!`);
      // Reset periodic entries but keep admin logged in for convenience
      setBatchesModerated('');
      setBatchesCorrect('');
      onClose();
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : 'Failed to update moderation accuracy.';
      onError(errMsg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-card card">
        <div className="modal-card__header">
          <div className="modal-card__title-group">
            <svg className="modal-card__title-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" />
              <path d="M9 12l2 2 4-4" />
            </svg>
            <h2 className="modal-card__title">Apply Moderation Results</h2>
          </div>
          <button className="modal-card__close" onClick={onClose} aria-label="Close modal">
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-card__form">
          <div className="form-section-title">🔑 Admin Authentication</div>
          
          <div className="form-row">
            <div className="field">
              <label className="field__label">Admin Email</label>
              <input
                className="field__input field__input--full"
                type="email"
                required
                placeholder="admin@mediafirewall.com"
                value={adminEmail}
                onChange={e => setAdminEmail(e.target.value)}
              />
            </div>
            <div className="field">
              <label className="field__label">Admin Password</label>
              <input
                className="field__input field__input--full"
                type="password"
                required
                placeholder="••••••••"
                value={adminPassword}
                onChange={e => setAdminPassword(e.target.value)}
              />
            </div>
          </div>

          <div className="form-section-title">📊 Periodic Session Result</div>

          <div className="field">
            <label className="field__label">Target Date</label>
            <input
              className="field__input field__input--full"
              type="text"
              readOnly
              disabled
              value={selectedDayLabel}
              style={{ opacity: 0.8, cursor: 'not-allowed', background: 'rgba(255,255,255,0.05)' }}
            />
          </div>

          <div className="field">
            <label className="field__label">Select Moderator</label>
            <select
              className="field__input field__input--full select-custom"
              value={selectedModerator}
              onChange={e => setSelectedModerator(e.target.value)}
              required
            >
              {moderators.length === 0 ? (
                <option value="" disabled>No moderators loaded in leaderboard</option>
              ) : (
                moderators.map(email => (
                  <option key={email} value={email}>
                    {email}
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="form-row">
            <div className="field">
              <label className="field__label">Batches Moderated</label>
              <input
                className="field__input field__input--full"
                type="number"
                min="0"
                required
                placeholder="e.g. 100"
                value={batchesModerated}
                onChange={e => setBatchesModerated(e.target.value)}
              />
            </div>
            <div className="field">
              <label className="field__label">Batches Correct</label>
              <input
                className="field__input field__input--full"
                type="number"
                min="0"
                required
                placeholder="e.g. 95"
                value={batchesCorrect}
                onChange={e => setBatchesCorrect(e.target.value)}
              />
            </div>
          </div>

          <div className="modal-card__actions">
            <button
              type="button"
              className="btn btn--ghost"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn--primary"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <span className="spinner spinner--sm" />
                  Applying...
                </>
              ) : (
                'Apply Scores'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
