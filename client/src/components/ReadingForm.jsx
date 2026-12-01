import { useEffect, useState } from 'react';
import { AlertCircle, Plus, Save, X } from 'lucide-react';
import {
  SLOTS,
  getTodayDateString,
  validateReadingForm,
} from '../utils/validation.js';

export function ReadingForm({
  onSubmit,
  editingReading,
  onCancelEdit,
  defaultDate,
}) {
  const today = getTodayDateString();
  const [date, setDate] = useState(defaultDate || today);
  const [slot, setSlot] = useState(SLOTS[0]);
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (editingReading) {
      setDate(editingReading.date);
      setSlot(editingReading.slot);
      setValue(String(editingReading.value));
      setError('');
    } else {
      setDate(defaultDate || today);
      setSlot(SLOTS[0]);
      setValue('');
      setError('');
    }
  }, [editingReading, defaultDate, today]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const validationError = validateReadingForm({ date, slot, value }, today);
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        date,
        slot,
        value: Number(value),
      });
      if (!editingReading) {
        setValue('');
      }
    } catch (err) {
      setError(err.message || 'Could not save reading.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="card">
      <h2 className="section-title">
        {editingReading ? 'Edit Reading' : 'Add Glucose Reading'}
      </h2>

      {error && (
        <div className="alert alert-error" role="alert">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="reading-date">Date</label>
          <input
            id="reading-date"
            type="date"
            className="form-control"
            value={date}
            max={today}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label htmlFor="reading-slot">Time Slot</label>
          <select
            id="reading-slot"
            className="form-control"
            value={slot}
            onChange={(e) => setSlot(e.target.value)}
          >
            {SLOTS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="reading-value">Glucose Value (mg/dl)</label>
          <input
            id="reading-value"
            type="number"
            className="form-control"
            placeholder="e.g. 115"
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            type="submit"
            className="btn btn-primary"
            style={{ flex: 1 }}
            disabled={submitting}
          >
            {editingReading ? <Save size={16} /> : <Plus size={16} />}
            {submitting
              ? 'Saving...'
              : editingReading
                ? 'Update Reading'
                : 'Add Reading'}
          </button>

          {editingReading && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onCancelEdit}
            >
              <X size={16} />
              Cancel
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
