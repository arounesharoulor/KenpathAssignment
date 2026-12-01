import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3 } from 'lucide-react';

export function GlucoseBarChart({ reports }) {
  if (!reports) return null;

  const data = [
    {
      period: 'Daily',
      Lowest: reports.daily?.lowest ?? 0,
      Average: reports.daily?.average ? Number(reports.daily.average.toFixed(1)) : 0,
      Highest: reports.daily?.highest ?? 0,
    },
    {
      period: 'MTD',
      Lowest: reports.monthToDate?.lowest ?? 0,
      Average: reports.monthToDate?.average
        ? Number(reports.monthToDate.average.toFixed(1))
        : 0,
      Highest: reports.monthToDate?.highest ?? 0,
    },
    {
      period: 'Prev Mo',
      Lowest: reports.monthly?.lowest ?? 0,
      Average: reports.monthly?.average
        ? Number(reports.monthly.average.toFixed(1))
        : 0,
      Highest: reports.monthly?.highest ?? 0,
    },
  ];

  return (
    <section className="card animate-in delay-1">
      <div className="report-card-header" style={{ marginBottom: '0.5rem' }}>
        <h3 className="report-card-title">
          <BarChart3 size={17} style={{ color: 'var(--primary)' }} />
          <span>Glucose (mg/dl)</span>
        </h3>
        <span className="count-pill">Summary</span>
      </div>
      <div style={{ width: '100%', height: 210 }}>
        <ResponsiveContainer>
          <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
            <XAxis dataKey="period" tick={{ fontSize: 11, fill: '#64748b' }} />
            <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
            <Tooltip formatter={(val) => [`${val} mg/dl`]} />
            <Legend wrapperStyle={{ fontSize: '11px' }} />
            <Bar dataKey="Lowest" fill="#84cc16" radius={[4, 4, 0, 0]} />
            <Bar dataKey="Average" fill="#7c3aed" radius={[4, 4, 0, 0]} />
            <Bar dataKey="Highest" fill="#0d9488" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
