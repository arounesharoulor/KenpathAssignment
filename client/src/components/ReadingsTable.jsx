import { Pencil, Trash2 } from 'lucide-react';
import { formatDisplayDate, getGlucoseBadgeClass } from '../utils/validation.js';

export function ReadingsTable({
  readings,
  pagination,
  onPageChange,
  onEdit,
  onDelete,
}) {
  return (
    <section className="card">
      <div className="report-card-header" style={{ marginBottom: '0.75rem' }}>
        <h2 className="section-title" style={{ marginBottom: 0 }}>
          All Readings
        </h2>
        <span className="count-pill">{pagination.total} total</span>
      </div>

      {readings.length === 0 ? (
        <div className="empty-state">
          No readings yet. Add your first glucose reading using the form!
        </div>
      ) : (
        <>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Time Slot</th>
                  <th>Value</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {readings.map((r) => (
                  <tr key={r.id}>
                    <td>{formatDisplayDate(r.date)}</td>
                    <td>{r.slot}</td>
                    <td>
                      <span className={getGlucoseBadgeClass(r.value)}>
                        {r.value} mg/dl
                      </span>
                    </td>
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <button
                        type="button"
                        className="btn btn-icon"
                        aria-label={`Edit ${r.slot} reading on ${r.date}`}
                        onClick={() => onEdit(r)}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger-ghost"
                        aria-label={`Delete ${r.slot} reading on ${r.date}`}
                        onClick={() => onDelete(r.id)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {pagination.totalPages > 1 && (
            <div className="pagination">
              <span>
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <div className="pagination-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  disabled={pagination.page <= 1}
                  onClick={() => onPageChange(pagination.page - 1)}
                >
                  Previous
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => onPageChange(pagination.page + 1)}
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}
