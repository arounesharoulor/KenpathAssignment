import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Droplet,
  FileText,
  LayoutDashboard,
  LogOut,
  User,
} from 'lucide-react';
import { apiRequest } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatDisplayDate, getTodayDateString } from '../utils/validation.js';
import { ReportCards } from '../components/ReportCards.jsx';
import { GlucoseChart } from '../components/GlucoseChart.jsx';
import { GlucoseBarChart } from '../components/GlucoseBarChart.jsx';
import { OverviewDonuts } from '../components/OverviewDonuts.jsx';
import { MonthlyCalendar } from '../components/MonthlyCalendar.jsx';
import { ReadingForm } from '../components/ReadingForm.jsx';
import { ReadingsTable } from '../components/ReadingsTable.jsx';

const NAV_ITEMS = [
  { id: 'statistics', label: 'Statistics', icon: LayoutDashboard },
  { id: 'logbook', label: 'Logbook', icon: BookOpen },
  { id: 'reports', label: 'Reports', icon: FileText },
  { id: 'charts', label: 'Charts', icon: BarChart3 },
];

export function DashboardPage() {
  const { user, logout } = useAuth();
  const today = getTodayDateString();
  const [activeTab, setActiveTab] = useState('statistics');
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
      setBanner({
        type: 'error',
        text: err.message || 'Could not delete reading.',
      });
    }
  }

  const activeNavLabel =
    NAV_ITEMS.find((item) => item.id === activeTab)?.label || 'Statistics';

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div>
          <div className="brand">
            <span className="brand-badge">
              <Droplet size={18} />
            </span>
            <span>Sweety</span>
          </div>

          <nav className="sidebar-nav" aria-label="Dashboard navigation">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`sidebar-link ${
                  activeTab === id ? 'sidebar-link-active' : ''
                }`}
              >
                <Icon size={17} />
                <span>{label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="sidebar-footer">
          {user && (
            <div className="user-chip" style={{ justifyContent: 'center' }}>
              <User size={14} />
              <span>{user.name}</span>
            </div>
          )}
          <button
            type="button"
            className="btn btn-secondary"
            style={{ width: '100%' }}
            onClick={logout}
          >
            <LogOut size={16} />
            Log out
          </button>
        </div>
      </aside>

      <div className="main-canvas">
        <header className="topbar-gradient">
          <h1 className="topbar-title">{activeNavLabel}</h1>

          <div className="topbar-actions">
            <div className="topbar-date">
              <label htmlFor="report-date">Date</label>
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

            {user && (
              <span className="user-chip">
                <User size={14} />
                <span>{user.name}</span>
              </span>
            )}
          </div>
        </header>

        <main className="main-content">
          {banner.text && (
            <div
              className={`alert ${
                banner.type === 'error' ? 'alert-error' : 'alert-success'
              }`}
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
              <div className="empty-state">
                Loading your readings and reports...
              </div>
            </div>
          ) : (
            <>
              {activeTab === 'statistics' && (
                <>
                  <div className="bento-grid">
                    <div className="bento-col">
                      <section className="card animate-in">
                        <div
                          className="report-card-header"
                          style={{ marginBottom: '0.75rem' }}
                        >
                          <h3 className="report-card-title">
                            <User size={17} style={{ color: 'var(--primary)' }} />
                            <span>Personal</span>
                          </h3>
                          <span className="count-pill">
                            {reports?.daily?.count ?? 0}/4 today
                          </span>
                        </div>
                        <div className="personal-list">
                          <div className="personal-row">
                            <span>Patient</span>
                            <strong>{user?.name}</strong>
                          </div>
                          <div className="personal-row">
                            <span>Selected Date</span>
                            <strong>{formatDisplayDate(selectedDate)}</strong>
                          </div>
                          <div className="personal-row">
                            <span>Daily Average</span>
                            <strong style={{ color: 'var(--primary)' }}>
                              {reports?.daily?.average !== null &&
                              reports?.daily?.average !== undefined
                                ? `${reports.daily.average.toFixed(1)} mg/dl`
                                : 'No readings'}
                            </strong>
                          </div>
                          <div className="personal-row">
                            <span>MTD Average</span>
                            <strong>
                              {reports?.monthToDate?.average !== null &&
                              reports?.monthToDate?.average !== undefined
                                ? `${reports.monthToDate.average.toFixed(1)} mg/dl`
                                : 'No readings'}
                            </strong>
                          </div>
                          <div className="personal-row">
                            <span>Prev Month Avg</span>
                            <strong>
                              {reports?.monthly?.average !== null &&
                              reports?.monthly?.average !== undefined
                                ? `${reports.monthly.average.toFixed(1)} mg/dl`
                                : 'No readings'}
                            </strong>
                          </div>
                        </div>
                      </section>

                      <GlucoseBarChart reports={reports} />

                      <GlucoseChart readings={reports?.monthToDate?.readings} />
                    </div>

                    <div className="bento-col">
                      <OverviewDonuts reports={reports} />
                      <MonthlyCalendar
                        selectedDate={selectedDate}
                        onSelectDate={(d) => setSelectedDate(d)}
                        readings={reports?.monthToDate?.readings}
                      />
                    </div>
                  </div>

                  <ReportCards reports={reports} />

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

              {activeTab === 'logbook' && (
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
              )}

              {activeTab === 'reports' && <ReportCards reports={reports} />}

              {activeTab === 'charts' && (
                <div className="bento-col">
                  <OverviewDonuts reports={reports} />
                  <div className="dashboard-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
                    <GlucoseBarChart reports={reports} />
                    <GlucoseChart readings={reports?.monthToDate?.readings} />
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
