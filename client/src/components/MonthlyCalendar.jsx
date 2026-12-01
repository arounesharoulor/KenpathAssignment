import { CalendarDays } from 'lucide-react';
import { getTodayDateString } from '../utils/validation.js';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const SLOT_SHORT = {
  'Morning (fasting)': 'AM',
  'After breakfast': 'B',
  'After lunch': 'L',
  'After dinner': 'D',
};

export function MonthlyCalendar({ selectedDate, onSelectDate, readings }) {
  const today = getTodayDateString();
  const [year, month] = selectedDate.split('-').map(Number);
  const firstDayOfWeek = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();

  const monthLabel = new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString(
    'en-GB',
    { month: 'long', year: 'numeric', timeZone: 'UTC' }
  );

  const byDate = new Map();
  for (const r of readings || []) {
    if (!byDate.has(r.date)) byDate.set(r.date, []);
    byDate.get(r.date).push(r);
  }

  const cells = [];
  for (let i = 0; i < firstDayOfWeek; i++) {
    cells.push({ empty: true, key: `empty-${i}` });
  }
  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    cells.push({
      empty: false,
      day,
      dateStr,
      items: byDate.get(dateStr) || [],
      isFuture: dateStr > today,
      isSelected: dateStr === selectedDate,
    });
  }

  return (
    <section className="card animate-in delay-2">
      <div className="report-card-header" style={{ marginBottom: '0.75rem' }}>
        <h3 className="report-card-title">
          <CalendarDays size={17} style={{ color: 'var(--primary)' }} />
          <span>Daily Overview</span>
        </h3>
        <span className="count-pill">{monthLabel}</span>
      </div>

      <div className="calendar-grid">
        {WEEKDAYS.map((w) => (
          <div key={w} className="calendar-weekday">
            {w}
          </div>
        ))}

        {cells.map((cell) => {
          if (cell.empty) {
            return <div key={cell.key} className="calendar-cell calendar-cell-muted" />;
          }

          const hasReadings = cell.items.length > 0;
          const maxVal = hasReadings
            ? Math.max(...cell.items.map((x) => x.value))
            : 0;
          const toneClass = !hasReadings
            ? ''
            : maxVal > 180
              ? 'cal-tone-high'
              : maxVal > 140
                ? 'cal-tone-warn'
                : 'cal-tone-ok';

          return (
            <button
              key={cell.dateStr}
              type="button"
              disabled={cell.isFuture}
              onClick={() => onSelectDate(cell.dateStr)}
              className={`calendar-cell ${toneClass} ${
                cell.isSelected ? 'calendar-cell-selected' : ''
              }`}
              title={
                cell.isFuture
                  ? 'Future date'
                  : `View report for ${cell.dateStr}`
              }
            >
              <div className="calendar-day-num">{cell.day}</div>
              <div className="calendar-readings">
                {cell.items.slice(0, 4).map((item) => (
                  <span key={item.id} className="calendar-mini-item">
                    <span>{SLOT_SHORT[item.slot] || ''}</span>
                    <strong>{item.value}</strong>
                  </span>
                ))}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
