import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { apiRequest } from '../api/client.js';
import { getTodayDateString } from '../utils/validation.js';
import { Navbar } from '../components/Navbar.jsx';
import { ReportCards } from '../components/ReportCards.jsx';
import { GlucoseChart } from '../components/GlucoseChart.jsx';
import { ReadingForm } from '../components/ReadingForm.jsx';
import { ReadingsTable } from '../components/ReadingsTable.jsx';

export function DashboardPage() {
  const today = getTodayDateString();
  const [selectedDate, setSelectedDate] = useState(today);
  const [reports, setReports] = useState(null);
  const [readings, setReadings] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 1,
  });
  const [editingReading, setEditingReading] = useState(null);
  const [banner, setBanner] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async (date, page) => {
    try {
      const [reportsData, readingsData] = await Promise.all([
        apiRequest(`/reports?date=${encodeURIComponent(date)}`),
        apiRequest(`/readings?page=${page}&limit=20`),
      ]);
      setReports(reportsData);
      setReadings(readingsData.readings);
      setPagination(readingsData.pagination);
    } catch (err) {
      setBanner({
        type: 'error',
        text: err.message || 'Failed to load dashboard data.',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData(selectedDate, pagination.page);
  }, [selectedDate, pagination.page, loadData]);

  async function handleSaveReading(payload) {
    setBanner({ type: '', text: '' });
    if (editingReading) {
      await apiRequest(`/readings/${editingReading.id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      setEditingReading(null);
      setBanner({ type: 'success', text: 'Reading updated successfully.' });
    } else {
      await apiRequest('/readings', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setBanner({ type: 'success', text: 'Reading added successfully.' });
    }
    await loadData(selectedDate, 1);
    setPagination((prev) => ({ ...prev, page: 1 }));
  }

  async function handleDeleteReading(id) {
    setBanner({ type: '', text: '' });
    try {
      await apiRequest(`/readings/${id}`, { method: 'DELETE' });
      if (editingReading?.id === id) {
        setEditingReading(null);
      }
      setBanner({ type: 'success', text: 'Reading deleted.' });
      await loadData(selectedDate, pagination.page);
    } catch (err) {
      setBanner({ type: 'error', text: err.message || 'Could not delete reading.' });
    }
  }

  return (
    <>
      <Navbar />
      <main className="container" style={{ paddingBottom: '3rem' }}>
        <div className="dashboard-hero animate-in">
          <div>
            <h1 className="page-title">Glucose Dashboard</h1>
            <p className="page-subtitle">
              Track up to 4 readings per day and monitor daily &amp; monthly trends
            </p>
          </div>

          <div className="date-picker-group">
            <label htmlFor="report-date">Report Date</label>
            <input
              id="report-date"
              type="date"
              value={selectedDate}
              max={today}
              onChange={(e) => {
                if (e.target.value) setSelectedDate(e.target.value);
              }}
            />
          </div>
        </div>

        <div className="legend-bar" aria-label="Glucose range legend">
          <span className="legend-item">
            <span className="legend-dot" style={{ background: 'var(--info)' }} />
            &lt; 70 Low
          </span>
          <span className="legend-item">
            <span className="legend-dot" style={{ background: 'var(--primary)' }} />
            70–140 Normal
          </span>
          <span className="legend-item">
            <span className="legend-dot" style={{ background: 'var(--warning)' }} />
            141–180 Elevated
          </span>
          <span className="legend-item">
            <span className="legend-dot" style={{ background: 'var(--danger)' }} />
            &gt; 180 High
          </span>
        </div>

        {banner.text && (
          <div
            className={`alert ${banner.type === 'error' ? 'alert-error' : 'alert-success'}`}
            role="status"
          >
            {banner.type === 'error' ? (
              <AlertCircle size={16} />
            ) : (
              <CheckCircle2 size={16} />
            )}
            <span>{banner.text}</span>
          </div>
        )}

        {loading ? (
          <div className="card">
            <div className="empty-state">Loading your readings and reports...</div>
          </div>
        ) : (
          <>
            <ReportCards reports={reports} />
            <GlucoseChart readings={reports?.monthToDate?.readings} />
            <div className="dashboard-grid">
              <ReadingForm
                onSubmit={handleSaveReading}
                editingReading={editingReading}
                onCancelEdit={() => setEditingReading(null)}
                defaultDate={selectedDate}
              />
              <ReadingsTable
                readings={readings}
                pagination={pagination}
                onPageChange={(nextPage) =>
                  setPagination((prev) => ({ ...prev, page: nextPage }))
                }
                onEdit={(reading) => {
                  setEditingReading(reading);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onDelete={handleDeleteReading}
              />
            </div>
          </>
        )}
      </main>
    </>
  );
}
