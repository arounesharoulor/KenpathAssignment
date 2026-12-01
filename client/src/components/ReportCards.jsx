import { Calendar, CalendarRange, CheckCircle2, Circle, Clock } from 'lucide-react';
import { SLOTS, formatRangeLabel, getGlucoseBadgeClass } from '../utils/validation.js';

function SummaryCard({
  title,
  icon: Icon,
  report,
  emptyMessage,
  delayClass = '',
  accentClass = '',
}) {
  const rangeLabel = report
    ? formatRangeLabel(report.startDate, report.endDate)
    : '';

  return (
    <div className={`card card-interactive animate-in ${delayClass} ${accentClass}`}>
      <div className="report-card-header">
        <div>
          <h3 className="report-card-title">
            {Icon && <Icon size={17} style={{ color: 'var(--primary)' }} />}
            <span>{title}</span>
          </h3>
          <p className="report-card-range">{rangeLabel}</p>
        </div>
        <span className="count-pill">
          {report?.count ?? 0} {report?.count === 1 ? 'reading' : 'readings'}
        </span>
      </div>

      {!report || report.count === 0 ? (
        <div className="empty-state">{emptyMessage}</div>
      ) : (
        <div className="stats-row">
          <div className="stat-box">
            <div className="stat-label">Highest</div>
            <div className="stat-value">
              {report.highest} <span className="stat-unit">mg/dl</span>
            </div>
          </div>
          <div className="stat-box">
            <div className="stat-label">Lowest</div>
            <div className="stat-value">
              {report.lowest} <span className="stat-unit">mg/dl</span>
            </div>
          </div>
          <div className="stat-box">
            <div className="stat-label">Average</div>
            <div className="stat-value">
              {report.average.toFixed(1)}{' '}
              <span className="stat-unit">mg/dl</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function ReportCards({ reports }) {
  if (!reports) return null;

  const dailyCount = reports.daily?.count ?? 0;
  const progressPct = Math.min(100, (dailyCount / 4) * 100);
  const dailyBySlot = new Map(
    (reports.daily?.readings || []).map((r) => [r.slot, r.value])
  );

  return (
    <>
      <div className="slot-progress-wrap animate-in">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', gap: '1rem', flexWrap: 'wrap' }}>
          <div>
            <strong style={{ fontSize: '0.94rem' }}>
              Daily Logging Progress ({formatRangeLabel(reports.daily.startDate, reports.daily.endDate)})
            </strong>
            <p className="page-subtitle" style={{ fontSize: '0.82rem' }}>
              {dailyCount} of 4 daily meal slots recorded
            </p>
          </div>
          <div
            className="slot-progress-track"
            role="progressbar"
            aria-valuenow={dailyCount}
            aria-valuemin={0}
            aria-valuemax={4}
          >
            <div
              className="slot-progress-fill"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <div className="slot-chips-row">
          {SLOTS.map((slot) => {
            const val = dailyBySlot.get(slot);
            const isDone = val !== undefined;
            return (
              <div
                key={slot}
                className={`slot-chip ${isDone ? 'slot-chip-done' : ''}`}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                  {isDone ? <CheckCircle2 size={14} /> : <Circle size={14} />}
                  {slot}
                </span>
                <span>{isDone ? `${val} mg/dl` : 'Pending'}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="reports-grid">
        <SummaryCard
          title="Daily Report"
          icon={Clock}
          report={reports.daily}
          emptyMessage="No readings logged for this date yet."
          delayClass="delay-1"
          accentClass="report-card-daily"
        />
        <SummaryCard
          title="Month-to-Date"
          icon={CalendarRange}
          report={reports.monthToDate}
          emptyMessage="No readings recorded so far this month."
          delayClass="delay-2"
          accentClass="report-card-mtd"
        />
        <SummaryCard
          title="Previous Month"
          icon={Calendar}
          report={reports.monthly}
          emptyMessage="No readings recorded during the previous month."
          delayClass="delay-3"
          accentClass="report-card-monthly"
        />
      </div>

      <section className="card animate-in delay-4" style={{ marginBottom: '1.5rem' }}>
        <div className="report-card-header" style={{ marginBottom: '0.5rem' }}>
          <div>
            <h3 className="report-card-title">
              Daily Readings Breakdown (
              {formatRangeLabel(reports.daily.startDate, reports.daily.endDate)})
            </h3>
            <p className="report-card-range">
              Up to 4 readings per day across meal slots
            </p>
          </div>
        </div>

        {reports.daily.readings.length === 0 ? (
          <div className="empty-state">
            No readings for the selected date. Use the form below to log one!
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Time Slot</th>
                  <th>Glucose Value</th>
                </tr>
              </thead>
              <tbody>
                {reports.daily.readings.map((r) => (
                  <tr key={r.id}>
                    <td>{r.slot}</td>
                    <td>
                      <span className={getGlucoseBadgeClass(r.value)}>
                        {r.value} mg/dl
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
